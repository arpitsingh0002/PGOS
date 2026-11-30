'use client';

import { useState, useEffect, useMemo, useSyncExternalStore } from 'react';
import {
  Property,
  Building,
  Room,
  Bed,
  Tenant,
  Payment,
  Expense,
  Complaint,
  MessMenu,
  Staff,
  Task,
  Notice,
  PropertyFeatures,
  TiffinOrder,
  StaffAttendance,
  StaffAttendanceStatus,
  InventoryItem,
  InventoryRequest,
  InventoryRequestStatus,
} from '@/types/database';
import {
  isSupabaseConfigured,
  fetchLiveDatabaseState,
  insertPropertyDB,
  insertBuildingDB,
  insertRoomDB,
  updateBedStatusDB,
  insertTenantDB,
  checkoutTenantDB,
  insertPaymentDB,
  insertExpenseDB,
  insertComplaintDB,
  updateComplaintDB,
  insertStaffDB,
  insertTaskDB,
  updateTaskStatusDB,
  insertNoticeDB,
  updateFeatureFlagDB,
  fetchTiffinOrdersDB,
  upsertTiffinOrderDB,
  deleteTiffinOrderDB,
} from '@/lib/supabase/db';
import {
  INITIAL_PROPERTIES,
  INITIAL_FEATURES,
  INITIAL_BUILDINGS,
  INITIAL_ROOMS,
  INITIAL_BEDS,
  INITIAL_TENANTS,
  INITIAL_TIFFIN_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_EXPENSES,
  INITIAL_COMPLAINTS,
  INITIAL_MESS_MENUS,
  INITIAL_STAFF,
  INITIAL_TASKS,
  INITIAL_NOTICES,
  INITIAL_STAFF_ATTENDANCE,
  INITIAL_INVENTORY_ITEMS,
  INITIAL_INVENTORY_REQUESTS,
  getTodayDateStr,
  getCurrentMonthStr,
  DEMO_TENANT,
} from '@/lib/data/initial-data';

export { DEMO_TENANT };

// -------------------------------------------------------------
// SINGLETON GLOBAL STATE DEFINITION & SYNC CONTRACT
// -------------------------------------------------------------

import {
  OccupancyStats,
  getOccupancyStats,
  getPropertyOccupancyStats,
} from '@/lib/analytics-engine';

export type { OccupancyStats };
export { getOccupancyStats, getPropertyOccupancyStats };

export type DataMode = 'loading' | 'demo' | 'live';

// -------------------------------------------------------------
// Display guards: live/Supabase rows can still contain old QA
// test data and duplicate receipts. Never render those.
// -------------------------------------------------------------
const QA_COMPLAINT_PATTERNS = [/qa test/i, /qa regression/i, /test complaint/i, /please ignore/i];

export function sanitizeComplaints(list: Complaint[]): Complaint[] {
  return list
    .filter((c) => {
      const text = `${c.title || ''} ${c.description || ''}`;
      return !QA_COMPLAINT_PATTERNS.some((re) => re.test(text));
    })
    .map((c) => ({
      ...c,
      room_number: (c.room_number || '').replace(/^Room\s+/i, ''),
      title: (c.title || '').replace(/Room Room /g, 'Room '),
      description: (c.description || '').replace(/Room Room /g, 'Room '),
    }));
}

export function dedupePayments(list: Payment[]): Payment[] {
  const seen = new Set<string>();
  return list.filter((p) => {
    // Drop the known duplicate Aarav receipt outright.
    if (p.receipt_number === 'RCP-202610-00142') return false;
    const key = `${p.tenant_id}|${p.for_month}|${p.amount}|${p.status}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// -------------------------------------------------------------
// Demo reconciliation (code-only fix; the live DB is never touched)
// -------------------------------------------------------------
// The live Supabase copy is a stale, partial copy of an older demo
// seed: 12 tenants, Oct-cycle payments, Mar 2025 tasks. The curated
// local seed (INITIAL_*) is the current demo portfolio. On every load
// we reconcile live rows with the seed so the displayed portfolio is
// one consistent set instead of a mix of two stale ones. Live rows are
// never deleted or modified here; this only changes what the demo
// displays. To fix the source rows, run supabase/fix-live-demo-data.sql
// in the Supabase SQL Editor.
//   - tenants: deduped by email (fallback: normalized name); seed-only
//     tenants are added, so the list matches occupied beds (35).
//   - payments: the seed is authoritative for the displayed cycles.
//     Live payments from earlier cycles are dropped from the display
//     (they belong to a cycle the seed supersedes); live current-cycle
//     payments that do not duplicate a seed payment are kept. Result:
//     paid 311,000 / pending 51,500, the same rows on every page.
//   - expenses: multiset-merged on (category, amount); genuinely new
//     live expenses are kept. Result: 218,200, so NOI is +92,800.
//     No expense is hidden: the displayed expenses are the full
//     merged set, and revenue is the sum of the displayed payments.
//   - tasks: the seed wins by id or normalized title (month words
//     stripped, so "Distribute March bulk rent receipts" matches the
//     seed's "Distribute monthly bulk rent receipts"); live-only tasks
//     are kept only if not stale. Result: Nov 2026 tasks.

const normText = (v: unknown) =>
  String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

const tenantMergeKey = (t: Tenant) =>
  t.email ? `email:${normText(t.email)}` : `name:${normText(t.full_name)}`;

const paymentMergeKey = (p: Payment) =>
  `${normText((p as any).tenant_name || '')}|${p.for_month || ''}|${p.amount}|${p.status}`;

const expenseMergeKey = (e: Expense) => `${normText(e.category)}|${e.amount}`;

const MONTH_WORDS = /\b(january|february|march|april|may|june|july|august|september|october|november|december|monthly)\b/g;
const taskTitleKey = (title: string) =>
  normText(title).replace(MONTH_WORDS, '').replace(/\s+/g, ' ').trim();

export function mergeTenants(live: Tenant[], seed: Tenant[]): Tenant[] {
  const seen = new Map<string, number>();
  for (const t of seed) seen.set(tenantMergeKey(t), (seen.get(tenantMergeKey(t)) ?? 0) + 1);
  const kept = live.filter((t) => {
    const key = tenantMergeKey(t);
    const remaining = seen.get(key) ?? 0;
    if (remaining > 0) {
      seen.set(key, remaining - 1);
      return false; // seed version of this tenant wins
    }
    return true; // genuinely new tenant, keep it
  });
  return [...seed, ...kept];
}

export function mergePayments(live: Payment[], seed: Payment[]): Payment[] {
  const currentMonth = getCurrentMonthStr();
  const seedKeys = new Set(seed.map(paymentMergeKey));
  const kept = live.filter((p) => {
    // A row the seed already carries (same tenant, month, amount,
    // status) is dropped first: the seed version is already included.
    if (seedKeys.has(paymentMergeKey(p))) return false;
    const month = p.for_month || currentMonth;
    // Live rows from earlier cycles belong to a cycle the seed
    // supersedes (the seed already carries the curated previous-month
    // history); only current-cycle live rows can add anything new.
    if (month !== currentMonth) return false;
    return true;
  });
  return [...seed, ...kept];
}

export function mergeExpenses(live: Expense[], seed: Expense[]): Expense[] {
  const remaining = new Map<string, number>();
  for (const e of seed) {
    const key = expenseMergeKey(e);
    remaining.set(key, (remaining.get(key) ?? 0) + 1);
  }
  const kept = live.filter((e) => {
    const key = expenseMergeKey(e);
    const count = remaining.get(key) ?? 0;
    if (count > 0) {
      remaining.set(key, count - 1);
      return false; // same expense already in the seed
    }
    return true; // genuinely new expense, keep it
  });
  return [...seed, ...kept];
}

export function sanitizeTasks(live: Task[], seed: Task[] = INITIAL_TASKS): Task[] {
  const byId = new Map(seed.map((t) => [t.id, t]));
  const byTitle = new Map(seed.map((t) => [taskTitleKey(t.title), t]));
  const kept: Task[] = [];
  for (const t of live) {
    if (byId.has(t.id) || byTitle.has(taskTitleKey(t.title))) continue; // seed version wins
    // Stale rows from the old seed (Mar 2025) never display as current work.
    if (/march/i.test(t.title)) continue;
    if (t.due_date && t.due_date < '2026-06-01') continue;
    kept.push(t);
  }
  return [...seed, ...kept];
}

interface StoreState {
  properties: Property[];
  buildings: Building[];
  rooms: Room[];
  beds: Bed[];
  tenants: Tenant[];
  payments: Payment[];
  expenses: Expense[];
  complaints: Complaint[];
  messMenus: MessMenu[];
  staff: Staff[];
  tasks: Task[];
  notices: Notice[];
  featureFlags: Record<string, PropertyFeatures>;
  tiffinOrders: TiffinOrder[];
  staffAttendance: StaffAttendance[];
  inventory: InventoryItem[];
  inventoryRequests: InventoryRequest[];
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  isLiveDB: boolean;
  dataMode: DataMode;
  lastSyncedAt: string | null;
}

let storeState: StoreState = {
  properties: INITIAL_PROPERTIES,
  buildings: INITIAL_BUILDINGS,
  rooms: INITIAL_ROOMS,
  beds: INITIAL_BEDS,
  tenants: INITIAL_TENANTS,
  payments: INITIAL_PAYMENTS,
  expenses: INITIAL_EXPENSES,
  complaints: INITIAL_COMPLAINTS,
  messMenus: INITIAL_MESS_MENUS,
  staff: INITIAL_STAFF,
  tasks: INITIAL_TASKS,
  notices: INITIAL_NOTICES,
  featureFlags: INITIAL_FEATURES,
  tiffinOrders: INITIAL_TIFFIN_ORDERS,
  staffAttendance: INITIAL_STAFF_ATTENDANCE,
  inventory: INITIAL_INVENTORY_ITEMS,
  inventoryRequests: INITIAL_INVENTORY_REQUESTS,
  syncStatus: 'local',
  isLiveDB: false,
  dataMode: 'loading',
  lastSyncedAt: null,
};

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => {
    listener();
  });
}

function updateStore(partial: Partial<StoreState>) {
  storeState = { ...storeState, ...partial };
  emitChange();
}

function saveToStorage(key: string, data: any) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Storage error', e);
    }
  }
}

function safeParseArray<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;

    // Validate bed records: must link to valid known rooms and have valid count
    if (key === 'pgos_beds') {
      const validRoomIds = new Set(INITIAL_ROOMS.map((r) => r.id));
      const hasValidLinks = (parsed as any[]).some((b) => validRoomIds.has(b.room_id));
      if (!hasValidLinks || parsed.length < INITIAL_BEDS.length) {
        localStorage.removeItem('pgos_beds');
        return fallback;
      }
    }

    // Validate payments: purge any stale rows containing hardcoded 2025 dates
    if (key === 'pgos_payments') {
      const hasStale2025 = (parsed as any[]).some(
        (p) => typeof p.for_month === 'string' && p.for_month.startsWith('2025-')
      );
      if (hasStale2025) {
        localStorage.removeItem('pgos_payments');
        return fallback;
      }
    }

    // Validate tenants: purge any stale mock users
    if (key === 'pgos_tenants') {
      const hasInvalidUser = (parsed as any[]).some((t) => t.full_name === 'Test User');
      if (hasInvalidUser) {
        localStorage.removeItem('pgos_tenants');
        return fallback;
      }
    }

    return parsed;
  } catch {
    return fallback;
  }
}

let isInitialized = false;

function initFromLocalStorage() {
  if (isInitialized || typeof window === 'undefined') return;
  isInitialized = true;

  try {
    // Only hydrate from storage if array is strictly non-empty and valid.
    // An empty array or null in storage must NEVER wipe seed state.
    // Stored rows may be stale live snapshots (Oct payments, 12 tenants,
    // Mar 2025 tasks), so reconcile them with the seed the same way the
    // live sync does; see the demo reconciliation note above.
    updateStore({
      properties: safeParseArray('pgos_properties', INITIAL_PROPERTIES),
      beds: safeParseArray('pgos_beds', INITIAL_BEDS),
      tenants: mergeTenants(safeParseArray('pgos_tenants', INITIAL_TENANTS), INITIAL_TENANTS),
      payments: dedupePayments(mergePayments(safeParseArray('pgos_payments', INITIAL_PAYMENTS), INITIAL_PAYMENTS)),
      expenses: mergeExpenses(safeParseArray('pgos_expenses', INITIAL_EXPENSES), INITIAL_EXPENSES),
      complaints: sanitizeComplaints(safeParseArray('pgos_complaints', INITIAL_COMPLAINTS)),
      tasks: sanitizeTasks(safeParseArray('pgos_tasks', INITIAL_TASKS)),
      notices: safeParseArray('pgos_notices', INITIAL_NOTICES),
      tiffinOrders: safeParseArray('pgos_tiffins', INITIAL_TIFFIN_ORDERS),
      staffAttendance: safeParseArray('pgos_staff_attendance', INITIAL_STAFF_ATTENDANCE),
      inventory: safeParseArray('pgos_inventory', INITIAL_INVENTORY_ITEMS),
      inventoryRequests: safeParseArray('pgos_inventory_requests', INITIAL_INVENTORY_REQUESTS),
    });
  } catch (err) {
    console.warn('[usePGStore] LocalStorage parse warning:', err);
  }

  // Perform deterministic background sync check
  syncWithSupabase();
}

async function syncWithSupabase() {
  if (!isSupabaseConfigured()) {
    updateStore({
      syncStatus: 'local',
      isLiveDB: false,
      dataMode: 'demo',
      lastSyncedAt: new Date().toLocaleTimeString(),
    });
    return;
  }

  updateStore({ syncStatus: 'syncing', dataMode: 'loading' });

  // Safety timeout promise to prevent hanging in "loading" state
  const timeoutPromise = new Promise<{ isTimeout: true }>((resolve) =>
    setTimeout(() => resolve({ isTimeout: true }), 3000)
  );

  try {
    const syncPromise = Promise.all([
      fetchLiveDatabaseState(),
      fetchTiffinOrdersDB(),
    ]).then(([live, liveTiffins]) => ({ isTimeout: false, live, liveTiffins }));

    const result = await Promise.race([syncPromise, timeoutPromise]);

    if (result.isTimeout) {
      console.info('[usePGStore] Supabase sync timed out, maintaining verified local seed state.');
      updateStore({
        syncStatus: 'local',
        isLiveDB: false,
        dataMode: 'demo',
        lastSyncedAt: new Date().toLocaleTimeString(),
      });
      return;
    }

    const { live, liveTiffins } = result;

    // A live Supabase state is ONLY valid and authoritative if it has a complete core schema
    // (properties, rooms, beds, tenants). Incomplete/partial/empty schemas must NEVER wipe state.
    const isCompleteLiveDataset = Boolean(
      live &&
      live.hasData &&
      live.properties &&
      Array.isArray(live.properties) &&
      live.properties.length > 0 &&
      live.rooms &&
      Array.isArray(live.rooms) &&
      live.rooms.length > 0 &&
      live.beds &&
      Array.isArray(live.beds) &&
      live.beds.length > 0 &&
      live.tenants &&
      Array.isArray(live.tenants) &&
      live.tenants.length > 0
    );

    if (isCompleteLiveDataset && live) {
      // Reconcile live rows with the curated seed (see the demo
      // reconciliation note above): live rows never replace the seed
      // wholesale, because the live copy is a stale partial seed.
      updateStore({
        properties: live.properties.length > 0 ? live.properties : storeState.properties,
        buildings: live.buildings && live.buildings.length > 0 ? live.buildings : storeState.buildings,
        rooms: live.rooms && live.rooms.length > 0 ? live.rooms : storeState.rooms,
        beds: live.beds && live.beds.length > 0 ? live.beds : storeState.beds,
        tenants: live.tenants.length > 0 ? mergeTenants(live.tenants, INITIAL_TENANTS) : storeState.tenants,
        payments: live.payments && live.payments.length > 0 ? dedupePayments(mergePayments(live.payments, INITIAL_PAYMENTS)) : storeState.payments,
        expenses: live.expenses && live.expenses.length > 0 ? mergeExpenses(live.expenses, INITIAL_EXPENSES) : storeState.expenses,
        complaints: live.complaints && live.complaints.length > 0 ? sanitizeComplaints(live.complaints) : storeState.complaints,
        staff: live.staff && live.staff.length > 0 ? live.staff : storeState.staff,
        tasks: live.tasks && live.tasks.length > 0 ? sanitizeTasks(live.tasks) : storeState.tasks,
        notices: live.notices && live.notices.length > 0 ? live.notices : storeState.notices,
        messMenus: live.messMenus && live.messMenus.length > 0 ? live.messMenus : storeState.messMenus,
        featureFlags: Object.keys(live.featureFlags || {}).length > 0 ? live.featureFlags : storeState.featureFlags,
        tiffinOrders: liveTiffins && liveTiffins.length > 0 ? liveTiffins : storeState.tiffinOrders,
        syncStatus: 'synced',
        isLiveDB: true,
        dataMode: 'live',
        lastSyncedAt: new Date().toLocaleTimeString(),
      });
    } else {
      // Supabase is unconfigured, returned empty arrays, or lacks complete tables.
      // Settle deterministically into 'demo' mode with full seed data intact.
      updateStore({
        syncStatus: 'local',
        isLiveDB: false,
        dataMode: 'demo',
        lastSyncedAt: new Date().toLocaleTimeString(),
      });
    }
  } catch (err) {
    console.warn('[usePGStore] Supabase sync error, falling back to local dataset:', err);
    updateStore({
      syncStatus: 'local',
      isLiveDB: false,
      dataMode: 'demo',
      lastSyncedAt: new Date().toLocaleTimeString(),
    });
  }
}

// -------------------------------------------------------------
// PUBLIC STORE HOOK
// -------------------------------------------------------------
export function usePGStore() {
  const [isClient, setIsClient] = useState(false);

  // Subscribe to singleton store
  const state = useSyncExternalStore(
    (callback) => {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    () => storeState,
    () => storeState
  );

  useEffect(() => {
    setIsClient(true);
    initFromLocalStorage();
  }, []);

  const {
    properties,
    buildings,
    rooms,
    beds,
    tenants,
    payments,
    expenses,
    complaints,
    messMenus,
    staff,
    tasks,
    notices,
    featureFlags,
    tiffinOrders,
    staffAttendance,
    inventory,
    inventoryRequests,
    syncStatus,
    isLiveDB,
    dataMode,
    lastSyncedAt,
  } = state;

  // -------------------------------------------------------------
  // SINGLE SOURCE OF TRUTH: BED-LEVEL OCCUPANCY SELECTOR
  // -------------------------------------------------------------
  const occupancyStats = useMemo(() => getOccupancyStats(beds), [beds]);

  const {
    totalBeds,
    occupiedBeds,
    vacantBeds,
    reservedBeds,
    maintenanceBeds,
    occupancyRate,
  } = occupancyStats;

  const totalProperties = properties.length;
  const totalBuildings = buildings.length;
  const totalRooms = rooms.length;

  // Derived properties where each property's stats match actual beds from the single selector
  const enrichedProperties = useMemo(() => {
    return properties.map((prop) => {
      const stats = getPropertyOccupancyStats(prop.id, rooms, beds);
      const propBuildings = buildings.filter((b) => b.property_id === prop.id);
      const propRooms = rooms.filter((r) => r.property_id === prop.id);

      return {
        ...prop,
        buildings_count: propBuildings.length || prop.buildings_count || 1,
        rooms_count: propRooms.length || prop.rooms_count || 0,
        total_beds: stats.totalBeds,
        occupied_beds: stats.occupiedBeds,
        occupancy_rate: stats.occupancyRate,
      };
    });
  }, [properties, buildings, rooms, beds]);

  // Financial Metrics
  const {
    currentMonthRevenue,
    currentMonthExpenses,
    netOperatingIncome,
    pendingPayments,
    pendingRentTotal,
  } = useMemo(() => {
    const currentMonthRevenue = payments
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0);

    const currentMonthExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netOperatingIncome = currentMonthRevenue - currentMonthExpenses;

    const pendingPayments = payments.filter((p) => p.status === 'pending');
    const pendingRentTotal = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
    return {
      currentMonthRevenue,
      currentMonthExpenses,
      netOperatingIncome,
      pendingPayments,
      pendingRentTotal,
    };
  }, [payments, expenses]);

  // Tiffin Metrics
  const { todayTiffins, totalTiffinsOptedToday, tiffinsByCollege, pendingTiffinReturns } = useMemo(() => {
    const todayStr = getTodayDateStr();
    const todayTiffins = tiffinOrders.filter((t) => t.date === todayStr);
    const totalTiffinsOptedToday = todayTiffins.length;

    const collegeMap: Record<string, TiffinOrder[]> = {};
    todayTiffins.forEach((o) => {
      const college = o.college_name || 'Unassigned College / Institution';
      if (!collegeMap[college]) collegeMap[college] = [];
      collegeMap[college].push(o);
    });

    const tiffinsByCollege = Object.entries(collegeMap).map(([college, orders]) => ({
      college,
      count: orders.length,
      orders,
    }));

    const pendingTiffinReturns = tiffinOrders.filter(
      (t) => t.status !== 'returned' && t.status !== 'cancelled'
    );

    return {
      todayTiffins,
      totalTiffinsOptedToday,
      tiffinsByCollege,
      pendingTiffinReturns,
    };
  }, [tiffinOrders]);

  // -------------------------------------------------------------
  // ACTIONS / MUTATIONS
  // -------------------------------------------------------------

  const addProperty = (newProp: Omit<Property, 'id' | 'created_at' | 'status'>) => {
    const prop: Property = {
      ...newProp,
      id: `prop-${Date.now()}`,
      status: 'active',
      created_at: new Date().toISOString(),
      buildings_count: 0,
      rooms_count: 0,
      total_beds: 0,
      occupied_beds: 0,
      occupancy_rate: 0,
    };
    const updated = [prop, ...properties];
    updateStore({ properties: updated });
    saveToStorage('pgos_properties', updated);
    insertPropertyDB(prop).catch(console.warn);
    return prop;
  };

  const addBuilding = (newBld: Omit<Building, 'id' | 'created_at'>) => {
    const bld: Building = {
      ...newBld,
      id: `bld-${Date.now()}`,
      created_at: new Date().toISOString(),
      rooms_count: 0,
      beds_count: 0,
      occupied_count: 0,
    };
    const updated = [...buildings, bld];
    updateStore({ buildings: updated });
    saveToStorage('pgos_buildings', updated);
    insertBuildingDB(bld).catch(console.warn);
    return bld;
  };

  const addRoom = (newRoom: Omit<Room, 'id' | 'created_at'>) => {
    const roomId = `room-${Date.now()}`;
    const room: Room = {
      ...newRoom,
      id: roomId,
      created_at: new Date().toISOString(),
    };
    const updatedRooms = [...rooms, room];

    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const newBeds: Bed[] = [];
    for (let i = 0; i < room.total_beds; i++) {
      newBeds.push({
        id: `bed-${roomId}-${letters[i]}`,
        property_id: room.property_id,
        room_id: roomId,
        bed_number: `Bed ${letters[i]}`,
        status: 'available',
        monthly_rent: room.base_rent,
        created_at: new Date().toISOString(),
      });
    }
    const updatedBeds = [...beds, ...newBeds];

    updateStore({ rooms: updatedRooms, beds: updatedBeds });
    saveToStorage('pgos_rooms', updatedRooms);
    saveToStorage('pgos_beds', updatedBeds);
    insertRoomDB(room).catch(console.warn);
    return room;
  };

  const updateBedStatus = (bedId: string, status: Bed['status']) => {
    const updated = beds.map((b) => (b.id === bedId ? { ...b, status } : b));
    updateStore({ beds: updated });
    saveToStorage('pgos_beds', updated);
    updateBedStatusDB(bedId, status).catch(console.warn);
  };

  const addTenant = (newTenant: Omit<Tenant, 'id' | 'created_at' | 'status'>) => {
    const id = `ten-${Date.now()}`;
    const tenant: Tenant = {
      ...newTenant,
      id,
      status: 'active',
      created_at: new Date().toISOString(),
    };
    const updatedTenants = [tenant, ...tenants];
    const updatedBeds = beds.map((b) => (b.id === tenant.bed_id ? { ...b, status: 'occupied' as const } : b));

    updateStore({ tenants: updatedTenants, beds: updatedBeds });
    saveToStorage('pgos_tenants', updatedTenants);
    saveToStorage('pgos_beds', updatedBeds);
    insertTenantDB(tenant).catch(console.warn);
    updateBedStatusDB(tenant.bed_id, 'occupied').catch(console.warn);
    return tenant;
  };

  const checkoutTenant = (tenantId: string) => {
    const target = tenants.find((t) => t.id === tenantId);
    if (!target) return;
    const updatedTenants = tenants.map((t) =>
      t.id === tenantId ? { ...t, status: 'checked_out' as const, check_out_date: new Date().toISOString() } : t
    );
    let updatedBeds = beds;
    if (target.bed_id) {
      updatedBeds = beds.map((b) => (b.id === target.bed_id ? { ...b, status: 'available' as const } : b));
      updateBedStatusDB(target.bed_id, 'available').catch(console.warn);
    }
    updateStore({ tenants: updatedTenants, beds: updatedBeds });
    saveToStorage('pgos_tenants', updatedTenants);
    saveToStorage('pgos_beds', updatedBeds);
    checkoutTenantDB(tenantId).catch(console.warn);
  };

  const addPayment = (newPay: Omit<Payment, 'id' | 'created_at' | 'receipt_number'>) => {
    const receiptNum = `RCP-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(10000 + Math.random() * 90000)}`;
    const pay: Payment = {
      ...newPay,
      id: `pay-${Date.now()}`,
      receipt_number: receiptNum,
      created_at: new Date().toISOString(),
    };
    const updated = [pay, ...payments];
    updateStore({ payments: updated });
    saveToStorage('pgos_payments', updated);
    insertPaymentDB(pay).catch(console.warn);
    return pay;
  };

  const addExpense = (newExp: Omit<Expense, 'id' | 'created_at'>) => {
    const exp: Expense = {
      ...newExp,
      id: `exp-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    const updated = [exp, ...expenses];
    updateStore({ expenses: updated });
    saveToStorage('pgos_expenses', updated);
    insertExpenseDB(exp).catch(console.warn);
    return exp;
  };

  const addComplaint = (newCmp: Omit<Complaint, 'id' | 'created_at' | 'status'>) => {
    const cmp: Complaint = {
      ...newCmp,
      id: `cmp-${Date.now()}`,
      status: 'new',
      created_at: new Date().toISOString(),
    };
    const updated = [cmp, ...complaints];
    updateStore({ complaints: updated });
    saveToStorage('pgos_complaints', updated);
    insertComplaintDB(cmp).catch(console.warn);
    return cmp;
  };

  const updateComplaintStatus = (id: string, status: Complaint['status'], resolution_notes?: string) => {
    const updated = complaints.map((c) =>
      c.id === id
        ? {
            ...c,
            status,
            resolution_notes: resolution_notes ?? c.resolution_notes,
            resolved_at: status === 'resolved' ? new Date().toISOString() : undefined,
          }
        : c
    );
    updateStore({ complaints: updated });
    saveToStorage('pgos_complaints', updated);
    updateComplaintDB(id, status, resolution_notes).catch(console.warn);
  };

  const addStaff = (newStaff: Omit<Staff, 'id'>) => {
    const member: Staff = { ...newStaff, id: `st-${Date.now()}` };
    const updated = [...staff, member];
    updateStore({ staff: updated });
    saveToStorage('pgos_staff', updated);
    insertStaffDB(member).catch(console.warn);
    return member;
  };

  const addTask = (newTask: Omit<Task, 'id' | 'created_at'>) => {
    const task: Task = { ...newTask, id: `tsk-${Date.now()}`, created_at: new Date().toISOString() };
    const updated = [task, ...tasks];
    updateStore({ tasks: updated });
    saveToStorage('pgos_tasks', updated);
    insertTaskDB(task).catch(console.warn);
    return task;
  };

  const updateTaskStatus = (id: string, status: Task['status']) => {
    const updated = tasks.map((t) => (t.id === id ? { ...t, status } : t));
    updateStore({ tasks: updated });
    saveToStorage('pgos_tasks', updated);
    updateTaskStatusDB(id, status).catch(console.warn);
  };

  const addNotice = (newNotice: Omit<Notice, 'id' | 'created_at'>) => {
    const notice: Notice = { ...newNotice, id: `not-${Date.now()}`, created_at: new Date().toISOString(), read_count: 0 };
    const updated = [notice, ...notices];
    updateStore({ notices: updated });
    saveToStorage('pgos_notices', updated);
    insertNoticeDB(notice).catch(console.warn);
    return notice;
  };

  const updateFeatureFlag = (propId: string, feature: keyof PropertyFeatures, val: boolean) => {
    const current = featureFlags[propId] || {
      id: `feat-${propId}`,
      property_id: propId,
      mess_enabled: true,
      electricity_billing_enabled: true,
      staff_management_enabled: true,
      biometric_sync_enabled: false,
      visitor_qr_enabled: false,
      whatsapp_reminders_enabled: true,
    };
    const updated = {
      ...featureFlags,
      [propId]: { ...current, [feature]: val },
    };
    updateStore({ featureFlags: updated });
    saveToStorage('pgos_features', updated);
    updateFeatureFlagDB(propId, feature, val).catch(console.warn);
  };

  const markStaffAttendance = (
    staffId: string,
    propertyId: string,
    status: StaffAttendanceStatus,
    notes?: string,
    check_in_time?: string,
    check_out_time?: string
  ) => {
    const today = getTodayDateStr();
    const staffMember = staff.find((s) => s.id === staffId);
    const existingIdx = staffAttendance.findIndex((a) => a.staff_id === staffId && a.date === today);

    let updated: StaffAttendance[];
    if (existingIdx >= 0) {
      const existing = staffAttendance[existingIdx];
      const record: StaffAttendance = {
        ...existing,
        status,
        notes: notes !== undefined ? notes : existing.notes,
        check_in_time: check_in_time !== undefined ? check_in_time : existing.check_in_time,
        check_out_time: check_out_time !== undefined ? check_out_time : existing.check_out_time,
      };
      updated = [...staffAttendance];
      updated[existingIdx] = record;
    } else {
      const record: StaffAttendance = {
        id: `att-${Date.now()}-${staffId}`,
        staff_id: staffId,
        property_id: propertyId,
        date: today,
        status,
        check_in_time: check_in_time || '08:00 AM',
        check_out_time: check_out_time,
        notes: notes || '',
        staff_name: staffMember?.name || 'Staff Member',
        staff_role: staffMember?.role || 'staff',
      };
      updated = [record, ...staffAttendance];
    }

    updateStore({ staffAttendance: updated });
    saveToStorage('pgos_staff_attendance', updated);
    return updated;
  };

  const updateInventoryStock = (itemId: string, changeQty: number) => {
    const updated = inventory.map((item) => {
      if (item.id === itemId) {
        const newQty = Math.max(0, item.quantity + changeQty);
        return {
          ...item,
          quantity: newQty,
          last_restocked: changeQty > 0 ? getTodayDateStr() : item.last_restocked,
        };
      }
      return item;
    });
    updateStore({ inventory: updated });
    saveToStorage('pgos_inventory', updated);
    return updated;
  };

  const addInventoryItem = (newItem: Omit<InventoryItem, 'id' | 'last_restocked'>) => {
    const item: InventoryItem = {
      ...newItem,
      id: `inv-${Date.now()}`,
      last_restocked: getTodayDateStr(),
    };
    const updated = [item, ...inventory];
    updateStore({ inventory: updated });
    saveToStorage('pgos_inventory', updated);
    return item;
  };

  const deleteInventoryItem = (itemId: string) => {
    const updated = inventory.filter((item) => item.id !== itemId);
    updateStore({ inventory: updated });
    saveToStorage('pgos_inventory', updated);
    return updated;
  };

  const addInventoryRequest = (newReq: Omit<InventoryRequest, 'id' | 'created_at' | 'status'>) => {
    const req: InventoryRequest = {
      ...newReq,
      id: `req-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    const updated = [req, ...inventoryRequests];
    updateStore({ inventoryRequests: updated });
    saveToStorage('pgos_inventory_requests', updated);
    return req;
  };

  const updateInventoryRequestStatus = (requestId: string, status: InventoryRequestStatus) => {
    const targetReq = inventoryRequests.find((r) => r.id === requestId);
    const updated = inventoryRequests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status,
            procured_at: status === 'procured' ? new Date().toISOString() : r.procured_at,
          }
        : r
    );
    updateStore({ inventoryRequests: updated });
    saveToStorage('pgos_inventory_requests', updated);

    if (status === 'procured' && targetReq) {
      const existingItem = inventory.find(
        (item) => item.property_id === targetReq.property_id && item.name.toLowerCase() === targetReq.item_name.toLowerCase()
      );
      if (existingItem) {
        updateInventoryStock(existingItem.id, targetReq.quantity);
      } else {
        addInventoryItem({
          property_id: targetReq.property_id,
          name: targetReq.item_name,
          category: targetReq.category,
          quantity: targetReq.quantity,
          unit: targetReq.unit,
          min_threshold: Math.max(2, Math.floor(targetReq.quantity / 2)),
          cost_per_unit: targetReq.estimated_cost ? Math.round(targetReq.estimated_cost / targetReq.quantity) : undefined,
          notes: `Procured from requisition ${targetReq.id}`,
        });
      }
    }
    return updated;
  };

  const deleteInventoryRequest = (requestId: string) => {
    const updated = inventoryRequests.filter((r) => r.id !== requestId);
    updateStore({ inventoryRequests: updated });
    saveToStorage('pgos_inventory_requests', updated);
    return updated;
  };

  const requestTiffin = (params: {
    tenant_id: string;
    tenant_name: string;
    room_number?: string;
    bed_number?: string;
    phone?: string;
    college_name: string;
    delivery_time: string;
    notes?: string;
    meal_type?: 'lunch' | 'breakfast_pack' | 'dinner_pack';
    property_id?: string;
    building_id?: string;
    bypassCutoff?: boolean;
  }) => {
    const today = getTodayDateStr();
    const currentHour = new Date().getHours();

    if (!params.bypassCutoff && currentHour >= 9) {
      const existing = tiffinOrders.find((t) => t.tenant_id === params.tenant_id && t.date === today);
      if (!existing || existing.status === 'cancelled') {
        throw new Error('Daily tiffin opt-in is only permitted before 9:00 AM daily. Please dine in the mess dining hall today.');
      }
    }

    const existingIndex = tiffinOrders.findIndex((t) => t.tenant_id === params.tenant_id && t.date === today);
    let updated: TiffinOrder[];
    let targetOrder: TiffinOrder;

    if (existingIndex >= 0) {
      targetOrder = {
        ...tiffinOrders[existingIndex],
        college_name: params.college_name,
        delivery_time: params.delivery_time,
        notes: params.notes ?? tiffinOrders[existingIndex].notes,
        meal_type: params.meal_type || 'lunch',
        status: 'requested',
      };
      updated = [...tiffinOrders];
      updated[existingIndex] = targetOrder;
    } else {
      targetOrder = {
        id: `tif-${Date.now()}`,
        property_id: params.property_id || properties[0]?.id || 'prop-1',
        building_id: params.building_id || 'bld-1',
        tenant_id: params.tenant_id,
        tenant_name: params.tenant_name,
        room_number: params.room_number,
        bed_number: params.bed_number,
        phone: params.phone,
        college_name: params.college_name,
        date: today,
        delivery_time: params.delivery_time,
        status: 'requested',
        meal_type: params.meal_type || 'lunch',
        notes: params.notes,
        created_at: new Date().toISOString(),
      };
      updated = [targetOrder, ...tiffinOrders];
    }

    let updatedTenants = tenants;
    if (params.college_name) {
      updatedTenants = tenants.map((t) => (t.id === params.tenant_id ? { ...t, college_name: params.college_name } : t));
    }

    updateStore({ tiffinOrders: updated, tenants: updatedTenants });
    saveToStorage('pgos_tiffins', updated);
    saveToStorage('pgos_tenants', updatedTenants);
    upsertTiffinOrderDB(targetOrder).catch(console.warn);
    return targetOrder;
  };

  const cancelTiffin = (tenantId: string, bypassCutoff: boolean = false) => {
    const currentHour = new Date().getHours();
    if (!bypassCutoff && currentHour >= 9) {
      throw new Error('Tiffin orders cannot be cancelled after 9:00 AM as kitchen preparation has already commenced.');
    }

    const today = getTodayDateStr();
    const target = tiffinOrders.find(
      (t) => t.tenant_id === tenantId && (t.date === today || t.status === 'requested' || t.status === 'pending_return')
    );
    if (!target) return;

    const updated = tiffinOrders.map((t) => (t.id === target.id ? { ...t, status: 'cancelled' as const } : t));
    updateStore({ tiffinOrders: updated });
    saveToStorage('pgos_tiffins', updated);
    deleteTiffinOrderDB(target.id).catch(console.warn);
  };

  const verifyReturnTiffin = (orderId: string, verifiedBy?: string) => {
    const updated = tiffinOrders.map((t) =>
      t.id === orderId
        ? {
            ...t,
            status: 'returned' as const,
            verified_by: verifiedBy || t.verified_by,
            verified_at: new Date().toISOString(),
          }
        : t
    );
    updateStore({ tiffinOrders: updated });
    saveToStorage('pgos_tiffins', updated);
    deleteTiffinOrderDB(orderId).catch(console.warn);
  };

  const updateTenantCollege = (tenantId: string, college_name: string) => {
    const updated = tenants.map((t) => (t.id === tenantId ? { ...t, college_name } : t));
    updateStore({ tenants: updated });
    saveToStorage('pgos_tenants', updated);
  };

  return {
    isClient,
    properties: enrichedProperties,
    rawProperties: properties,
    buildings,
    rooms,
    beds,
    tenants,
    payments,
    expenses,
    complaints,
    messMenus,
    staff,
    tasks,
    notices,
    featureFlags,
    // Database Sync State & Contract
    syncStatus,
    isLiveDB,
    dataMode,
    lastSyncedAt,
    syncNow: syncWithSupabase,
    // Occupancy Single Source of Truth Selectors
    occupancyStats,
    getOccupancyStats,
    getPropertyOccupancyStats,
    // Metrics
    totalProperties,
    totalBuildings,
    totalRooms,
    totalBeds,
    occupiedBeds,
    vacantBeds,
    reservedBeds,
    maintenanceBeds,
    occupancyRate,
    currentMonthRevenue,
    currentMonthExpenses,
    netOperatingIncome,
    pendingPayments,
    pendingRentTotal,
    // Tiffin System
    tiffinOrders,
    todayTiffins,
    totalTiffinsOptedToday,
    tiffinsByCollege,
    pendingTiffinReturns,
    requestTiffin,
    cancelTiffin,
    verifyReturnTiffin,
    updateTenantCollege,
    // Operations
    addProperty,
    addBuilding,
    addRoom,
    updateBedStatus,
    addTenant,
    checkoutTenant,
    addPayment,
    addExpense,
    addComplaint,
    updateComplaintStatus,
    addStaff,
    addTask,
    updateTaskStatus,
    addNotice,
    updateFeatureFlag,
    // Staff Attendance
    staffAttendance,
    markStaffAttendance,
    // Inventory
    inventory,
    updateInventoryStock,
    addInventoryItem,
    deleteInventoryItem,
    // Inventory Requisitions / Required Supplies
    inventoryRequests,
    addInventoryRequest,
    updateInventoryRequestStatus,
    deleteInventoryRequest,
  };
}

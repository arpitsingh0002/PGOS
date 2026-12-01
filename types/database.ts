export type BedStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';
export type PaymentStatus = 'paid' | 'pending' | 'overdue' | 'partially_paid';
export type PaymentType = 'rent' | 'electricity' | 'mess' | 'deposit' | 'maintenance' | 'other';
export type ComplaintStatus = 'new' | 'assigned' | 'in_progress' | 'resolved';
export type ComplaintPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type NoticeTarget = 'all' | 'building' | 'room';
export type UserRole = 'owner' | 'manager' | 'caretaker' | 'cook' | 'security' | 'cleaner' | 'maintenance' | 'tenant';

export interface Owner {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  business_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Property {
  id: string;
  owner_id: string;
  name: string;
  address: string;
  city: string;
  state?: string;
  pincode?: string;
  contact_phone?: string;
  contact_email?: string;
  cover_image?: string;
  status: 'active' | 'archived';
  created_at: string;
  // Computed / Relations
  buildings_count?: number;
  rooms_count?: number;
  total_beds?: number;
  occupied_beds?: number;
  occupancy_rate?: number;
}

export interface PropertyFeatures {
  id: string;
  property_id: string;
  mess_enabled: boolean;
  electricity_billing_enabled: boolean;
  staff_management_enabled: boolean;
  biometric_sync_enabled: boolean;
  visitor_qr_enabled: boolean;
  whatsapp_reminders_enabled: boolean;
}

export interface Building {
  id: string;
  property_id: string;
  name: string;
  floors_count: number;
  has_mess: boolean;
  description?: string;
  created_at: string;
  // Computed
  rooms_count?: number;
  beds_count?: number;
  occupied_count?: number;
}

export interface Room {
  id: string;
  property_id: string;
  building_id: string;
  room_number: string;
  floor: number;
  sharing_type: string; // single, double, triple, four
  total_beds: number;
  base_rent: number;
  has_attached_bathroom: boolean;
  has_balcony: boolean;
  has_ac: boolean;
  created_at: string;
  // Relations
  beds?: Bed[];
  building_name?: string;
}

export interface Bed {
  id: string;
  property_id: string;
  room_id: string;
  bed_number: string;
  status: BedStatus;
  monthly_rent: number;
  created_at: string;
  // Relations
  tenant?: Tenant | null;
  room_number?: string;
}

export interface Tenant {
  id: string;
  user_id?: string;
  property_id: string;
  building_id: string;
  room_id: string;
  bed_id: string;
  full_name: string;
  phone: string;
  email?: string;
  college_name?: string;
  course?: string;
  id_proof_type?: string;
  id_proof_number?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  joining_date: string;
  check_out_date?: string;
  monthly_rent: number;
  security_deposit: number;
  agreement_status: 'pending' | 'signed' | 'expired';
  status: 'active' | 'checked_out' | 'notice_period';
  created_at: string;
  // Relations
  property_name?: string;
  building_name?: string;
  room_number?: string;
  bed_number?: string;
}

export interface TenantLedger {
  id: string;
  tenant_id: string;
  property_id: string;
  entry_type: 'debit' | 'credit';
  category: 'rent' | 'electricity' | 'mess' | 'late_fee' | 'discount' | 'payment' | 'advance';
  amount: number;
  balance?: number;
  notes?: string;
  created_at: string;
}

export interface Deposit {
  id: string;
  tenant_id: string;
  property_id: string;
  amount: number;
  status: 'held' | 'refunded' | 'partially_refunded';
  deduction: number;
  refund_amount: number;
  notes?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  property_id: string;
  tenant_id: string;
  amount: number;
  payment_type: PaymentType;
  for_month: string; // YYYY-MM
  payment_date: string;
  status: PaymentStatus;
  payment_mode: string;
  transaction_ref?: string;
  receipt_number: string;
  notes?: string;
  created_at: string;
  // Relations
  tenant_name?: string;
  room_number?: string;
}

export interface Expense {
  id: string;
  property_id: string;
  building_id?: string;
  category: string;
  amount: number;
  expense_date: string;
  description: string;
  vendor_name?: string;
  receipt_url?: string;
  created_at: string;
  building_name?: string;
}

export interface Complaint {
  id: string;
  property_id: string;
  tenant_id: string;
  assigned_to?: string;
  title: string;
  description: string;
  category: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  cost?: number;
  resolution_notes?: string;
  resolved_at?: string;
  created_at: string;
  // Relations
  tenant_name?: string;
  room_number?: string;
  assigned_staff_name?: string;
}

export interface MessMenu {
  id: string;
  building_id: string;
  day_of_week: string;
  breakfast: string;
  lunch: string;
  snacks?: string;
  dinner: string;
  special_notes?: string;
}

export interface MessAttendance {
  id: string;
  property_id: string;
  building_id: string;
  tenant_id: string;
  date: string;
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
}

export interface MessExpense {
  id: string;
  property_id: string;
  building_id: string;
  vendor_id?: string;
  category: string;
  amount: number;
  date: string;
  notes?: string;
}

export interface Staff {
  id: string;
  property_id: string;
  user_id?: string;
  name: string;
  role: UserRole;
  phone: string;
  salary: number;
  joining_date: string;
  status: 'active' | 'inactive';
}

export interface Task {
  id: string;
  property_id: string;
  assigned_to?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: ComplaintPriority;
  due_date?: string;
  created_at: string;
  // Photo proof of completion (file name only; no upload backend)
  proof_note?: string;
  proof_file_name?: string;
  proof_attached_at?: string;
  // Relations
  assigned_staff_name?: string;
}

export interface Notice {
  id: string;
  property_id: string;
  building_id?: string;
  title: string;
  content: string;
  target: NoticeTarget;
  is_urgent: boolean;
  created_at: string;
  read_count?: number;
}

export interface Vendor {
  id: string;
  property_id: string;
  name: string;
  phone?: string;
  service_type: string;
  notes?: string;
}

export interface ElectricityReading {
  id: string;
  room_id: string;
  property_id: string;
  reading_date: string;
  previous_reading: number;
  current_reading: number;
  units_consumed: number;
  rate_per_unit: number;
  total_amount: number;
  is_billed: boolean;
  room_number?: string;
}

export interface VacancyLead {
  id: string;
  property_id: string;
  name: string;
  phone: string;
  source: string;
  visit_date: string;
  sharing_preference: string;
  status: 'inquiry' | 'visited' | 'converted' | 'lost';
  notes?: string;
}

export type TiffinStatus = 'requested' | 'prepared' | 'dispatched' | 'returned' | 'pending_return' | 'cancelled';

export interface TiffinOrder {
  id: string;
  property_id: string;
  building_id?: string;
  tenant_id: string;
  tenant_name: string;
  room_number?: string;
  bed_number?: string;
  phone?: string;
  college_name: string;
  date: string; // YYYY-MM-DD
  delivery_time: string; // e.g. "07:30 AM", "08:15 AM", "12:30 PM"
  status: TiffinStatus;
  meal_type?: 'lunch' | 'breakfast_pack' | 'dinner_pack';
  notes?: string;
  verified_by?: string;
  verified_at?: string;
  created_at: string;
}

export type StaffAttendanceStatus = 'present' | 'absent' | 'half_day' | 'leave';

export interface StaffAttendance {
  id: string;
  staff_id: string;
  property_id: string;
  date: string; // YYYY-MM-DD
  status: StaffAttendanceStatus;
  check_in_time?: string;
  check_out_time?: string;
  notes?: string;
  // Computed / Relations
  staff_name?: string;
  staff_role?: string;
}

export type InventoryCategory = 'cleaning' | 'linen' | 'electrical' | 'plumbing' | 'kitchen' | 'safety' | 'other';

export interface InventoryItem {
  id: string;
  property_id: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string; // 'liters', 'pcs', 'kg', 'cylinders', 'boxes', 'rolls'
  min_threshold: number;
  cost_per_unit?: number;
  last_restocked: string;
  notes?: string;
}

export type InventoryNeedPriority = 'urgent' | 'normal';
export type InventoryRequestStatus = 'pending' | 'approved' | 'procured' | 'rejected';

export interface InventoryRequest {
  id: string;
  property_id: string;
  item_name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  priority: InventoryNeedPriority;
  status: InventoryRequestStatus;
  requested_by: string; // e.g. "Suresh Gowda (Manager)"
  reason?: string;
  estimated_cost?: number;
  created_at: string;
  procured_at?: string;
  // Computed / Relations
  property_name?: string;
}


// -------------------------------------------------------------
// Phase A: new data-layer types (no UI changes)
// -------------------------------------------------------------

export interface SopChecklistItem {
  id: string;
  title: string;
  detail?: string;
  done: boolean;
  date: string; // YYYY-MM-DD
}

export type StaffLeaveStatus = 'pending' | 'approved' | 'rejected';

export interface StaffLeave {
  id: string;
  staff_id: string;
  staff_name: string;
  from_date: string; // YYYY-MM-DD
  to_date: string; // YYYY-MM-DD
  reason: string;
  status: StaffLeaveStatus;
  created_at: string;
}

export type VacateNoticeStatus = 'submitted' | 'acknowledged' | 'completed' | 'withdrawn';

export interface VacateNotice {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_id: string;
  room_number?: string;
  notice_date: string; // YYYY-MM-DD
  vacate_date: string; // YYYY-MM-DD
  reason: string;
  status: VacateNoticeStatus;
  created_at: string;
}

export type RoomChangeStatus = 'pending' | 'approved' | 'rejected';

export interface RoomChangeRequest {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_id: string;
  current_room: string;
  current_bed: string;
  requested_room?: string;
  preference: string;
  reason: string;
  status: RoomChangeStatus;
  created_at: string;
}

export type MessMeal = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export interface MessFeedback {
  id: string;
  tenant_id: string;
  tenant_name: string;
  date: string; // YYYY-MM-DD
  meal: MessMeal;
  rating: number; // 1-5
  comment?: string;
  created_at: string;
}

export type BookingStatus = 'new' | 'contacted' | 'confirmed' | 'declined';

export interface BookingRequest {
  id: string;
  property_id: string;
  property_name: string;
  name: string;
  phone: string;
  move_in_date: string; // YYYY-MM-DD
  message?: string;
  status: BookingStatus;
  created_at: string;
}

export type VisitStatus = 'scheduled' | 'completed' | 'cancelled';

export interface VisitSchedule {
  id: string;
  property_id: string;
  property_name: string;
  name: string;
  phone: string;
  visit_date: string; // YYYY-MM-DD
  visit_time: string; // e.g. "11:00 AM"
  status: VisitStatus;
  created_at: string;
}

// -------------------------------------------------------------
// Phase F: audit log (owner-visible, localStorage-backed).
// App-side record of who did what; the DB mirror is supabase/audit_log
// (see supabase/rls-policies.sql). Keep detail free of passwords,
// card numbers, UPI IDs, or any other secret.
// -------------------------------------------------------------

export interface AuditLogEntry {
  id: string;
  actor: string; // e.g. "Owner (demo)"
  actor_role: 'owner' | 'manager' | 'staff' | 'tenant' | 'system';
  action: string; // e.g. "payment_added", "task_status", "login"
  detail?: string;
  created_at: string; // ISO timestamp
}

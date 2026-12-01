'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  CreditCard,
  UtensilsCrossed,
  AlertCircle,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  QrCode,
  Receipt,
  FileText,
  DoorOpen,
  Printer,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { usePGStore } from '@/lib/store';
import { DEMO_TENANT } from '@/lib/data/initial-data';
import { formatINR, formatDate, getInitials, getPaymentStatusBadge, getComplaintStatusBadge, formatMonthYear } from '@/lib/utils/format';
import { toast } from 'sonner';
import { TiffinHubCard } from '@/components/tenant/tiffin-hub-card';
import { Payment } from '@/types/database';

const VACATE_STATUS_STYLES: Record<string, string> = {
  submitted: 'bg-blue-100 text-blue-900 border-blue-300',
  acknowledged: 'bg-amber-100 text-amber-900 border-amber-300',
  completed: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  withdrawn: 'bg-slate-100 text-slate-900 border-slate-300',
};

const ROOM_CHANGE_STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900 border-amber-300',
  approved: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  rejected: 'bg-rose-100 text-rose-900 border-rose-300',
};

export default function TenantDashboardPage() {
  const { tenants, messMenus, notices, complaints, payments, vacateNotices, roomChangeRequests, submitVacateNotice, submitRoomChangeRequest } = usePGStore();
  const currentTenant = tenants.find((t) => t.id === DEMO_TENANT.id) || tenants[0] || DEMO_TENANT;

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const todayDay = days[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
  const todaysMenu = messMenus.find((m) => m.day_of_week === todayDay) || messMenus[0];

  const myComplaints = complaints.filter((c) => c.tenant_id === currentTenant.id);
  const latestNotice = notices[0];
  const myPayments = payments.filter((p) => p.tenant_id === currentTenant.id);
  const myVacateNotices = vacateNotices.filter((n) => n.tenant_id === currentTenant.id);
  const myRoomChangeRequests = roomChangeRequests.filter((r) => r.tenant_id === currentTenant.id);

  const [showPayModal, setShowPayModal] = React.useState(false);

  // Receipt print view
  const [receiptToPrint, setReceiptToPrint] = React.useState<Payment | null>(null);

  // Notice to vacate form (30-day notice; vacate date defaults to 30 days out)
  const [vacateDate, setVacateDate] = React.useState('');
  const [vacateReason, setVacateReason] = React.useState('');
  React.useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    setVacateDate(d.toISOString().slice(0, 10));
  }, []);

  const handleVacateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vacateDate) {
      toast.error('Pick a vacate date.');
      return;
    }
    if (!vacateReason.trim()) {
      toast.error('Add a short reason for vacating.');
      return;
    }
    submitVacateNotice({
      tenant_id: currentTenant.id,
      tenant_name: currentTenant.full_name,
      property_id: currentTenant.property_id,
      room_number: currentTenant.room_number,
      notice_date: new Date().toISOString().slice(0, 10),
      vacate_date: vacateDate,
      reason: vacateReason.trim(),
    });
    toast.success('30-day notice to vacate submitted. The manager has been notified.');
    setVacateReason('');
  };

  // Room change request form
  const [rcRoom, setRcRoom] = React.useState('');
  const [rcPreference, setRcPreference] = React.useState('');
  const [rcReason, setRcReason] = React.useState('');

  const handleRoomChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rcPreference.trim() && !rcRoom.trim()) {
      toast.error('Tell us which room you want, or describe your preference.');
      return;
    }
    if (!rcReason.trim()) {
      toast.error('Add a short reason for the room change.');
      return;
    }
    submitRoomChangeRequest({
      tenant_id: currentTenant.id,
      tenant_name: currentTenant.full_name,
      property_id: currentTenant.property_id,
      current_room: currentTenant.room_number || '101',
      current_bed: currentTenant.bed_number || 'Bed A',
      requested_room: rcRoom.trim() || undefined,
      preference: rcPreference.trim(),
      reason: rcReason.trim(),
    });
    toast.success('Room change request submitted. The manager will review it.');
    setRcRoom('');
    setRcPreference('');
    setRcReason('');
  };

  const handleSimulatePayment = () => {
    toast.success('UPI Payment Received! Digital Receipt Generated.');
    setShowPayModal(false);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300 pb-12">
      {/* Resident Greeting Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-orange-100 via-white to-white border border-orange-500/25 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between relative z-10">
          <div>
            <span className="text-[11px] font-semibold text-orange-600 tracking-wide uppercase">
              Welcome Home
            </span>
            <h1 className="text-xl font-black text-slate-950 tracking-tight mt-0.5">
              {currentTenant.full_name}
            </h1>
            <p className="text-xs font-bold text-slate-700 mt-1 flex items-center gap-1.5">
              <span>Room {currentTenant.room_number || '101'}</span>
              <span>&bull;</span>
              <span className="text-emerald-800 font-extrabold">{currentTenant.bed_number || 'Bed A'}</span>
              <span>&bull;</span>
              <span>Tower A</span>
            </p>
          </div>

          <div className="h-10 w-10 rounded-2xl bg-orange-600/30 text-orange-600 flex items-center justify-center font-bold text-sm border border-orange-500/30">
            {getInitials(currentTenant.full_name)}
          </div>
        </div>

        {/* Rent Action Due Card */}
        <div className="mt-5 p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] text-slate-600 uppercase font-bold">Monthly Rent</span>
            <p className="text-lg font-black text-slate-950">{formatINR(currentTenant.monthly_rent)}</p>
            <span className="text-[10px] text-emerald-800 font-bold">Due on 5th of every month</span>
          </div>

          <Button
            size="sm"
            onClick={() => setShowPayModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold gap-1.5 shadow-lg shadow-emerald-600/25"
          >
            <CreditCard className="h-3.5 w-3.5" /> Pay via UPI (Demo)
          </Button>
        </div>
      </div>

      {/* Daily Student Tiffin Box Hub (College Route & Delivery Selector) */}
      <TiffinHubCard />

      {/* Today's Mess Menu Card */}
      <Card className="bg-white border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="h-4 w-4 text-emerald-700" />
            <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">Today&apos;s Menu ({todayDay})</h3>
          </div>
          <Link href="/tenant/mess" className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900">
            Full Week &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-amber-900 font-bold block mb-0.5">Breakfast</span>
            <p className="text-[11px] text-slate-800 font-semibold line-clamp-1">{todaysMenu?.breakfast}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-emerald-900 font-bold block mb-0.5">Lunch</span>
            <p className="text-[11px] text-slate-800 font-semibold line-clamp-1">{todaysMenu?.lunch}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-indigo-900 font-bold block mb-0.5">Evening Snacks</span>
            <p className="text-[11px] text-slate-800 font-semibold line-clamp-1">{todaysMenu?.snacks || 'Tea & Samosa'}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-cyan-900 font-bold block mb-0.5">Dinner</span>
            <p className="text-[11px] text-slate-800 font-semibold line-clamp-1">{todaysMenu?.dinner}</p>
          </div>
        </div>
      </Card>

      {/* Quick App Navigation Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/tenant/complaints" className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 block transition-all shadow-xs">
          <AlertCircle className="h-5 w-5 text-amber-600 mb-2" />
          <h4 className="text-xs font-bold text-slate-950">Raise Issue</h4>
          <p className="text-[10px] text-slate-600 font-semibold mt-0.5">AC, Wi-Fi or Plumbing</p>
        </Link>

        <Link href="/tenant/payments" className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 block transition-all shadow-xs">
          <Download className="h-5 w-5 text-indigo-700 mb-2" />
          <h4 className="text-xs font-bold text-slate-950">Rent Receipts</h4>
          <p className="text-[10px] text-slate-600 font-semibold mt-0.5">Download past PDFs</p>
        </Link>
      </div>

      {/* My receipts — Aarav Sharma */}
      <Card className="bg-white border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-indigo-700" />
            <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">My receipts — {currentTenant.full_name}</h3>
          </div>
          <Link href="/tenant/payments" className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900">
            All receipts &rarr;
          </Link>
        </div>
        <div className="space-y-2.5 pt-3">
          {myPayments.length === 0 && (
            <p className="text-xs text-slate-500 font-bold py-4 text-center">No receipts yet.</p>
          )}
          {myPayments.map((p) => {
            const badge = getPaymentStatusBadge(p.status);
            return (
              <div key={p.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-black text-slate-950">{formatINR(p.amount)}</span>
                    <p className="text-[11px] font-semibold text-slate-700 mt-0.5">
                      {formatMonthYear(p.for_month)} &bull; {p.payment_type} &bull; {p.payment_mode}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                    {badge.label}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-700 font-mono font-bold text-[11px]">{p.receipt_number}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setReceiptToPrint(p)}
                    className="h-7 text-[11px] font-bold text-indigo-700 border-slate-300 gap-1 hover:bg-indigo-50"
                  >
                    <Printer className="h-3 w-3" /> Download / Print
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* My complaints — status tracking */}
      <Card className="bg-white border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">My complaints</h3>
          </div>
          <Link href="/tenant/complaints" className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900">
            Raise a new issue &rarr;
          </Link>
        </div>
        <div className="space-y-2.5 pt-3">
          {myComplaints.length === 0 && (
            <p className="text-xs text-slate-500 font-bold py-4 text-center">No complaints filed yet.</p>
          )}
          {myComplaints.map((c) => {
            const badge = getComplaintStatusBadge(c.status);
            return (
              <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-950">{c.title}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${badge.color}`}>
                    {badge.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 font-medium leading-relaxed">{c.description}</p>
                {c.resolution_notes && (
                  <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                    Resolution: {c.resolution_notes}
                  </p>
                )}
                <p className="text-[10px] text-slate-500 font-bold">
                  {c.category} &bull; Reported {formatDate(c.created_at)}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Notice to vacate — 30-day notice */}
      <Card className="bg-white border-slate-200 p-4 shadow-sm">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
          <DoorOpen className="h-4 w-4 text-rose-600" />
          <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">Notice to vacate</h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300">
            30-day notice
          </span>
        </div>
        <form onSubmit={handleVacateSubmit} className="space-y-3 pt-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800">Vacate date</label>
            <input
              type="date"
              value={vacateDate}
              onChange={(e) => setVacateDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 focus:outline-none focus:border-indigo-600"
            />
            <p className="text-[10px] font-semibold text-slate-500">
              Defaults to 30 days from today. The manager will confirm deposit settlement.
            </p>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800">Reason</label>
            <textarea
              rows={2}
              value={vacateReason}
              onChange={(e) => setVacateReason(e.target.value)}
              placeholder="e.g. Shifting to a PG closer to office"
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <Button type="submit" size="sm" className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs">
            Submit vacate notice
          </Button>
        </form>
        {myVacateNotices.length > 0 && (
          <div className="space-y-2 pt-3 mt-3 border-t border-slate-200">
            {myVacateNotices.map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-950">
                    Vacating {formatDate(n.vacate_date)}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${VACATE_STATUS_STYLES[n.status]}`}>
                    {n.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 font-medium">{n.reason}</p>
                <p className="text-[10px] text-slate-500 font-bold">Notice given {formatDate(n.notice_date)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Request room change */}
      <Card className="bg-white border-slate-200 p-4 shadow-sm">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
          <FileText className="h-4 w-4 text-indigo-700" />
          <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">Request room change</h3>
        </div>
        <p className="text-[11px] font-bold text-slate-700 pt-3">
          Current room: <span className="text-slate-950">Room {currentTenant.room_number || '101'} &bull; {currentTenant.bed_number || 'Bed A'}</span>
        </p>
        <form onSubmit={handleRoomChangeSubmit} className="space-y-3 pt-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800">Requested room (optional)</label>
            <input
              type="text"
              value={rcRoom}
              onChange={(e) => setRcRoom(e.target.value)}
              placeholder="e.g. Room 201"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-indigo-600"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800">Preference</label>
            <input
              type="text"
              value={rcPreference}
              onChange={(e) => setRcPreference(e.target.value)}
              placeholder="e.g. Quieter room on a lower floor, single sharing if available"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-indigo-600"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800">Reason</label>
            <textarea
              rows={2}
              value={rcReason}
              onChange={(e) => setRcReason(e.target.value)}
              placeholder="e.g. Night-shift work, need a quieter room for daytime sleep"
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <Button type="submit" size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
            Submit room change request
          </Button>
        </form>
        {myRoomChangeRequests.length > 0 && (
          <div className="space-y-2 pt-3 mt-3 border-t border-slate-200">
            {myRoomChangeRequests.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-950">
                    Room {r.current_room} {r.current_bed} &rarr; {r.requested_room || 'Any room'}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${ROOM_CHANGE_STATUS_STYLES[r.status]}`}>
                    {r.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 font-medium">{r.preference}</p>
                <p className="text-[11px] text-slate-700 font-medium">{r.reason}</p>
                <p className="text-[10px] text-slate-500 font-bold">Requested {formatDate(r.created_at)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Latest Notice Alert */}
      {latestNotice && (
        <Card className="p-4 border-indigo-200 bg-indigo-50/70 shadow-xs">
          <div className="flex items-center gap-2 mb-1.5">
            <Bell className="h-4 w-4 text-indigo-700 animate-pulse" />
            <h4 className="text-xs font-bold text-slate-950">{latestNotice.title}</h4>
          </div>
          <p className="text-[11px] text-slate-800 font-medium line-clamp-2 leading-relaxed">{latestNotice.content}</p>
          <Link href="/tenant/notices" className="text-[11px] font-bold text-indigo-700 hover:underline block mt-2">
            View Notice Board &rarr;
          </Link>
        </Card>
      )}

      {/* Receipt print view */}
      {receiptToPrint && (
        <Modal
          isOpen={!!receiptToPrint}
          onClose={() => setReceiptToPrint(null)}
          title={`Receipt ${receiptToPrint.receipt_number}`}
          description="Print-friendly receipt — use your browser print to save as PDF."
        >
          <div className="space-y-3 text-slate-900">
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-500">Tenant</span>
                <span className="font-bold">{currentTenant.full_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-500">Room</span>
                <span className="font-bold">
                  Room {currentTenant.room_number || '101'} &bull; {currentTenant.bed_number || 'Bed A'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-500">Property</span>
                <span className="font-bold">{currentTenant.property_name || 'Royal Palms Luxury Living'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-500">Month</span>
                <span className="font-bold">{formatMonthYear(receiptToPrint.for_month)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-500">Type / Mode</span>
                <span className="font-bold capitalize">
                  {receiptToPrint.payment_type} &bull; {receiptToPrint.payment_mode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-500">Paid on</span>
                <span className="font-bold">{formatDate(receiptToPrint.payment_date)}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-500">Amount</span>
                <span className="text-base font-black">{formatINR(receiptToPrint.amount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-500">Status</span>
                <span className="font-bold capitalize">{receiptToPrint.status}</span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setReceiptToPrint(null)} className="text-xs">
                Close
              </Button>
              <Button size="sm" onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-xs gap-1.5">
                <Printer className="h-3.5 w-3.5" /> Print receipt
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Pay Modal with UPI QR */}
      {showPayModal && (
        <Modal
          isOpen={showPayModal}
          onClose={() => setShowPayModal(false)}
          title="Instant Rent Payment via UPI (Demo)"
          description={`Amount Due: ${formatINR(currentTenant.monthly_rent)} for ${new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })} — demo only, no real money moves.`}
        >
          <div className="space-y-4 text-center">
            <div className="p-4 rounded-2xl bg-white text-slate-900 inline-block mx-auto shadow-md">
              <QrCode className="h-36 w-36 mx-auto text-slate-900" />
              <span className="text-[10px] font-mono font-bold block mt-1">UPI ID: royalpalms@okhdfcbank</span>
            </div>

            <p className="text-xs text-slate-500">
              Scan with any UPI app (Google Pay, PhonePe, Paytm) to pay instantly.
            </p>

            <div className="flex items-center justify-center gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={() => setShowPayModal(false)} className="text-xs">
                Cancel
              </Button>
              <Button size="sm" onClick={handleSimulatePayment} className="bg-emerald-600 hover:bg-emerald-500 text-xs">
                Simulate Payment Done &check;
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

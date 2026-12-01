'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  Printer,
  Calendar,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePGStore } from '@/lib/store';
import { formatINR, formatDate, getPaymentStatusBadge } from '@/lib/utils/format';
import { toast } from 'sonner';

export default function PaymentsPage() {
  const router = useRouter();
  const { payments, properties, tenants, rentReminders, recordCashRent } = usePGStore();

  const [search, setSearch] = React.useState('');
  const [filterMonth, setFilterMonth] = React.useState('all');
  const [filterStatus, setFilterStatus] = React.useState('all');

  // Record cash rent (front-desk) form state
  const todayStr = new Date().toISOString().slice(0, 10);
  const [cashTenantId, setCashTenantId] = React.useState('');
  const [cashAmount, setCashAmount] = React.useState('');
  const [cashDate, setCashDate] = React.useState(todayStr);
  const [cashReceipt, setCashReceipt] = React.useState<string | null>(null);

  // Late fees are display only: never added to revenue or NOI.
  const totalLateFee = rentReminders.reduce((sum, r) => sum + r.lateFee, 0);
  const lateFeeByKey = new Map(
    rentReminders.map((r) => [`${r.tenant_id}|${r.for_month}`, r.lateFee])
  );

  const handleRecordCashRent = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(cashAmount);
    if (!cashTenantId) {
      toast.error('Please select a tenant');
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    const recorded = recordCashRent(cashTenantId, amount, cashDate);
    if (!recorded) {
      toast.error('Tenant not found');
      return;
    }
    setCashReceipt(recorded.receipt_number);
    toast.success(`Cash rent of ${formatINR(amount)} recorded`);
    setCashAmount('');
  };

  const filtered = payments.filter((p) => {
    const matchesSearch =
      (p.tenant_name && p.tenant_name.toLowerCase().includes(search.toLowerCase())) ||
      p.receipt_number.toLowerCase().includes(search.toLowerCase());
    const matchesMonth = filterMonth === 'all' || p.for_month === filterMonth;
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesMonth && matchesStatus;
  });

  const totalCollected = filtered
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = filtered
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-300">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950 flex items-center gap-2">
            Rent & Payments Register
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
              {payments.length} Records
            </span>
          </h1>
          <p className="text-xs font-bold text-slate-700 mt-1">
            Automate rent collection, verify UPI receipts, and dispatch digital invoices
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/payments/bulk-invoice">
            <Button size="sm" variant="secondary" className="gap-1.5 text-xs font-bold text-slate-900 border border-slate-300 bg-slate-100 hover:bg-slate-200">
              <FileSpreadsheet className="h-4 w-4 text-indigo-700 stroke-[2.5]" /> Bulk Invoicing
            </Button>
          </Link>
          <Link href="/payments/new">
            <Button size="sm" className="bg-slate-950 hover:bg-slate-900 text-white font-bold gap-1.5 text-xs shadow-sm">
              <Plus className="h-4 w-4 stroke-[2.5]" /> Record Payment
            </Button>
          </Link>
        </div>
      </div>

      {/* Financial Quick Glance */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="glass-card border-slate-300 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">Total Collected (Filtered)</span>
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-700 stroke-[2.5]" />
          </div>
          <p className="text-3xl font-black text-emerald-800 mt-2">{formatINR(totalCollected)}</p>
        </Card>

        <Card className="glass-card border-slate-300 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">Total Outstanding / Pending</span>
            <Clock className="h-4.5 w-4.5 text-amber-700 stroke-[2.5]" />
          </div>
          <p className="text-3xl font-black text-amber-800 mt-2">{formatINR(totalPending)}</p>
        </Card>

        <Card className="glass-card border-slate-300 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">Late Fee Total (Display Only)</span>
            <Clock className="h-4.5 w-4.5 text-rose-700 stroke-[2.5]" />
          </div>
          <p className="text-3xl font-black text-rose-800 mt-2">{formatINR(totalLateFee)}</p>
          <p className="text-[11px] font-semibold text-slate-600 mt-1">
            Rs 100/day, capped at Rs 1,000. Not added to revenue or NOI.
          </p>
        </Card>
      </div>

      {/* Record cash rent */}
      <Card className="glass-card border-slate-300 shadow-sm p-4">
        <h2 className="text-sm font-black text-slate-950 flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-orange-600" /> Record cash rent
        </h2>
        <p className="text-xs font-semibold text-slate-600 mt-0.5">
          Front-desk cash collection (demo). The payment is added to the register below with mode Cash.
        </p>
        <form onSubmit={handleRecordCashRent} className="mt-3 flex flex-col sm:flex-row sm:items-end gap-3 text-xs">
          <div className="flex-1 min-w-[180px]">
            <label className="text-slate-800 font-bold block mb-1">Tenant</label>
            <select
              value={cashTenantId}
              onChange={(e) => setCashTenantId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-950 focus:outline-none cursor-pointer"
            >
              <option value="">Select tenant</option>
              {tenants
                .filter((t) => t.status === 'active')
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name} ({t.room_number || t.property_name || ''})
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="text-slate-800 font-bold block mb-1">Amount (Rs)</label>
            <input
              type="number"
              min="1"
              placeholder="8500"
              value={cashAmount}
              onChange={(e) => setCashAmount(e.target.value)}
              className="w-32 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-950 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-slate-800 font-bold block mb-1">Date</label>
            <input
              type="date"
              value={cashDate}
              onChange={(e) => setCashDate(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-950 focus:outline-none"
            />
          </div>
          <Button type="submit" size="sm" className="bg-orange-600 hover:bg-orange-500 text-white font-bold gap-1.5 text-xs">
            <Plus className="h-4 w-4 stroke-[2.5]" /> Record cash rent
          </Button>
        </form>
        {cashReceipt && (
          <p className="mt-3 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2">
            Cash rent recorded. Receipt number: <span className="font-mono">{cashReceipt}</span>
          </p>
        )}
      </Card>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-700 stroke-[2.5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tenant name or receipt #..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-950 placeholder:text-slate-600 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-950 focus:outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <Card className="glass-card overflow-hidden p-0 border border-slate-300 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="border-b border-slate-200 bg-slate-100 text-slate-900">
              <tr>
                <th className="p-4 font-black">Receipt #</th>
                <th className="p-4 font-black">Tenant & Room</th>
                <th className="p-4 font-black">Billing Cycle</th>
                <th className="p-4 font-black">Amount</th>
                <th className="p-4 font-black">Late Fee</th>
                <th className="p-4 font-black">Payment Date</th>
                <th className="p-4 font-black">Mode & Ref</th>
                <th className="p-4 font-black">Status</th>
                <th className="p-4 font-black text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-900 font-medium">
              {filtered.map((pay) => {
                const badge = getPaymentStatusBadge(pay.status);
                return (
                  <tr key={pay.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-indigo-700">{pay.receipt_number}</td>
                    <td className="p-4">
                      <p className="font-bold text-slate-950">{pay.tenant_name || 'Resident'}</p>
                      <p className="text-[11px] font-semibold text-slate-700 mt-0.5">{pay.room_number || 'Room 101'}</p>
                    </td>
                    <td className="p-4 font-bold text-slate-800 capitalize">{pay.for_month} &bull; {pay.payment_type}</td>
                    <td className="p-4 font-black text-slate-950 text-sm">{formatINR(pay.amount)}</td>
                    <td className="p-4 font-bold text-slate-800">
                      {(lateFeeByKey.get(`${pay.tenant_id}|${pay.for_month}`) || 0) > 0 ? (
                        <span className="text-rose-700">
                          {formatINR(lateFeeByKey.get(`${pay.tenant_id}|${pay.for_month}`) || 0)}
                        </span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="p-4 font-bold text-slate-800">{formatDate(pay.payment_date)}</td>
                    <td className="p-4">
                      <p className="text-slate-950 font-bold">{pay.payment_mode}</p>
                      {pay.transaction_ref && (
                        <span className="text-[10px] text-slate-700 font-semibold block truncate max-w-[120px]">
                          {pay.transaction_ref}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${badge.color}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link href={`/payments/${pay.id}`}>
                        <Button size="sm" variant="ghost" className="h-8 text-xs font-bold text-indigo-700 hover:text-indigo-900 hover:bg-slate-100 gap-1">
                          <Printer className="h-3.5 w-3.5 stroke-[2.2]" /> View Receipt
                        </Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}


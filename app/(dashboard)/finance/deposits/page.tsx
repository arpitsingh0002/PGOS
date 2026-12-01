'use client';

import * as React from 'react';
import { ShieldCheck, Undo2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePGStore } from '@/lib/store';
import { formatINR, formatDate } from '@/lib/utils/format';
import { toast } from 'sonner';

const STATUS_LABEL: Record<string, string> = {
  held: 'Held',
  refunded: 'Refunded',
  partially_refunded: 'Partially refunded',
};

const STATUS_STYLE: Record<string, string> = {
  held: 'bg-amber-100 text-amber-900 border-amber-300',
  refunded: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  partially_refunded: 'bg-blue-100 text-blue-900 border-blue-300',
};

export default function DepositLedgerPage() {
  const { depositLedger, deposits, updateDepositStatus } = usePGStore();

  const [editingTenantId, setEditingTenantId] = React.useState<string | null>(null);
  const [deduction, setDeduction] = React.useState('0');
  const [refundAmount, setRefundAmount] = React.useState('');
  const [notes, setNotes] = React.useState('');

  const totalHeld = depositLedger
    .filter((d) => d.status === 'held')
    .reduce((sum, d) => sum + d.amount, 0);
  const totalRefunded = deposits.reduce((sum, d) => sum + (d.refund_amount || 0), 0);

  const openPartialForm = (tenantId: string, amount: number) => {
    setEditingTenantId(tenantId);
    setDeduction('0');
    setRefundAmount(String(amount));
    setNotes('');
  };

  const handleMarkRefunded = (tenantId: string, name: string) => {
    updateDepositStatus(tenantId, 'refunded', 0);
    toast.success(`Security deposit marked as refunded for ${name}.`);
  };

  const handleConfirmPartial = (e: React.FormEvent, tenantId: string, name: string, amount: number) => {
    e.preventDefault();
    const ded = parseFloat(deduction) || 0;
    const refund = refundAmount === '' ? Math.max(0, amount - ded) : parseFloat(refundAmount) || 0;
    if (ded < 0 || refund < 0 || ded + refund > amount) {
      toast.error('Deduction + refund cannot be more than the deposit amount.');
      return;
    }
    updateDepositStatus(tenantId, 'partially_refunded', ded, refund, notes || undefined);
    toast.success(`Partial refund of ${formatINR(refund)} recorded for ${name}.`);
    setEditingTenantId(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-300">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950 flex items-center gap-2">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700 border border-orange-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            Security Deposit Ledger
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
              {depositLedger.length} Deposits
            </span>
          </h1>
          <p className="text-xs font-bold text-slate-700 mt-1">
            Every tenant deposit held, refunded in full, or refunded after deductions.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white p-4 border-slate-300 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Deposits currently held</span>
          <p className="text-2xl font-black text-slate-950 mt-1">{formatINR(totalHeld)}</p>
        </Card>
        <Card className="bg-white p-4 border-slate-300 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Total refunded so far</span>
          <p className="text-2xl font-black text-emerald-800 mt-1">{formatINR(totalRefunded)}</p>
        </Card>
        <Card className="bg-white p-4 border-slate-300 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Tenants with a deposit</span>
          <p className="text-2xl font-black text-slate-950 mt-1">{depositLedger.length}</p>
        </Card>
      </div>

      {/* Ledger table */}
      <Card className="bg-white overflow-hidden p-0 border border-slate-300 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="border-b border-slate-200 bg-slate-100 text-slate-900">
              <tr>
                <th className="p-4 font-black">Tenant</th>
                <th className="p-4 font-black">Property</th>
                <th className="p-4 font-black">Amount</th>
                <th className="p-4 font-black">Paid date</th>
                <th className="p-4 font-black">Status</th>
                <th className="p-4 font-black">Deduction / Refund</th>
                <th className="p-4 font-black text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-900 font-medium">
              {depositLedger.map((entry) => {
                const record = deposits.find((d) => d.tenant_id === entry.tenant_id);
                const isEditing = editingTenantId === entry.tenant_id;
                return (
                  <React.Fragment key={entry.tenant_id}>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-slate-950">{entry.name}</td>
                      <td className="p-4 font-bold text-slate-800">{entry.property}</td>
                      <td className="p-4 font-black text-slate-950 text-sm">{formatINR(entry.amount)}</td>
                      <td className="p-4 font-bold text-slate-800">{formatDate(entry.paid_date)}</td>
                      <td className="p-4">
                        <span
                          className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${STATUS_STYLE[entry.status] || STATUS_STYLE.held}`}
                        >
                          {STATUS_LABEL[entry.status] || entry.status}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-slate-800">
                        {record && (record.status === 'refunded' || record.status === 'partially_refunded') ? (
                          <span>
                            Deducted {formatINR(record.deduction || 0)} &bull; Refunded{' '}
                            {formatINR(record.refund_amount || 0)}
                            {record.notes ? (
                              <span className="block text-[11px] font-semibold text-slate-600 mt-0.5">
                                {record.notes}
                              </span>
                            ) : null}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {entry.status !== 'refunded' && (
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              onClick={() => handleMarkRefunded(entry.tenant_id, entry.name)}
                              className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              Mark refunded
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                isEditing ? setEditingTenantId(null) : openPartialForm(entry.tenant_id, entry.amount)
                              }
                              className="h-8 text-xs font-bold border border-slate-300 text-slate-900 hover:bg-slate-100 gap-1"
                            >
                              <Undo2 className="h-3.5 w-3.5" />
                              {isEditing ? 'Cancel' : 'Partial refund'}
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {isEditing && (
                      <tr className="bg-orange-50/60">
                        <td colSpan={7} className="p-4">
                          <form
                            onSubmit={(e) => handleConfirmPartial(e, entry.tenant_id, entry.name, entry.amount)}
                            className="flex flex-col sm:flex-row sm:items-end gap-3 text-xs"
                          >
                            <div>
                              <label className="text-slate-800 font-bold block mb-1">Deduction (Rs)</label>
                              <Input
                                type="number"
                                min="0"
                                max={entry.amount}
                                value={deduction}
                                onChange={(e) => {
                                  setDeduction(e.target.value);
                                  const ded = parseFloat(e.target.value) || 0;
                                  setRefundAmount(String(Math.max(0, entry.amount - ded)));
                                }}
                                className="bg-white border-slate-300 text-slate-950 font-semibold w-32"
                              />
                            </div>
                            <div>
                              <label className="text-slate-800 font-bold block mb-1">Refund amount (Rs)</label>
                              <Input
                                type="number"
                                min="0"
                                max={entry.amount}
                                value={refundAmount}
                                onChange={(e) => setRefundAmount(e.target.value)}
                                className="bg-white border-slate-300 text-slate-950 font-semibold w-32"
                              />
                            </div>
                            <div className="flex-1 min-w-[180px]">
                              <label className="text-slate-800 font-bold block mb-1">Notes (optional)</label>
                              <Input
                                placeholder="e.g. Damaged mattress, repainting"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="bg-white border-slate-300 text-slate-950 font-semibold"
                              />
                            </div>
                            <Button
                              type="submit"
                              size="sm"
                              className="bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs"
                            >
                              Confirm partial refund
                            </Button>
                          </form>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

'use client';

import * as React from 'react';
import { Bell, Copy, Check, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePGStore } from '@/lib/store';
import { formatINR } from '@/lib/utils/format';
import { toast } from 'sonner';

export default function RentRemindersPage() {
  const { rentReminders } = usePGStore();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const totalDue = rentReminders.reduce((sum, r) => sum + r.amount, 0);
  const totalLateFee = rentReminders.reduce((sum, r) => sum + r.lateFee, 0);

  const handleCopy = async (reminder: (typeof rentReminders)[number]) => {
    try {
      await navigator.clipboard.writeText(reminder.message);
      setCopiedId(`${reminder.tenant_id}-${reminder.for_month}`);
      toast.success(`Reminder copied for ${reminder.tenant_name}`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Could not copy the message. Select the text and copy it manually.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-300">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950 flex items-center gap-2">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700 border border-orange-300">
              <Bell className="h-5 w-5" />
            </span>
            Rent Due Reminders
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              {rentReminders.length} Overdue
            </span>
          </h1>
          <p className="text-xs font-bold text-slate-700 mt-1">
            Ready-to-send reminder text for every tenant past the rent due date (5th of the month).
          </p>
        </div>
      </div>

      {/* Demo notice */}
      <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-900 shadow-xs flex items-start gap-2.5">
        <MessageSquare className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
        <p className="font-semibold leading-relaxed">
          Demo - no real WhatsApp message is sent. Copy the text below and paste it into
          WhatsApp yourself. Late fees shown here are display only and are never added to
          revenue or NOI.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white p-4 border-slate-300 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Tenants overdue</span>
          <p className="text-2xl font-black text-slate-950 mt-1">{rentReminders.length}</p>
        </Card>
        <Card className="bg-white p-4 border-slate-300 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Total rent due</span>
          <p className="text-2xl font-black text-amber-800 mt-1">{formatINR(totalDue)}</p>
        </Card>
        <Card className="bg-white p-4 border-slate-300 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Total late fee (display only)</span>
          <p className="text-2xl font-black text-rose-800 mt-1">{formatINR(totalLateFee)}</p>
          <p className="text-[11px] font-semibold text-slate-600 mt-1">Rs 100/day, capped at Rs 1,000</p>
        </Card>
      </div>

      {/* Reminders list */}
      {rentReminders.length === 0 ? (
        <Card className="bg-white p-6 border-slate-300 shadow-sm text-center">
          <p className="text-sm font-bold text-slate-950">No overdue rent right now.</p>
          <p className="text-xs font-semibold text-slate-600 mt-1">
            Every tenant is paid up for the current cycle.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {rentReminders.map((reminder) => {
            const key = `${reminder.tenant_id}-${reminder.for_month}`;
            const copied = copiedId === key;
            return (
              <Card key={key} className="bg-white p-4 border-slate-300 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-black text-slate-950">{reminder.tenant_name}</p>
                      <Badge className="bg-slate-100 text-slate-900 border border-slate-300 text-[10px] font-bold">
                        {reminder.property_name}
                      </Badge>
                      <Badge className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold">
                        {reminder.month_label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs font-bold text-slate-800 flex-wrap">
                      <span>
                        Amount due: <span className="text-slate-950">{formatINR(reminder.amount)}</span>
                      </span>
                      <span>
                        Overdue: <span className="text-rose-700">{reminder.daysOverdue} days</span>
                      </span>
                      <span>
                        Late fee: <span className="text-rose-700">{formatINR(reminder.lateFee)}</span>
                      </span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleCopy(reminder)}
                    className="bg-orange-600 hover:bg-orange-500 text-white font-bold gap-1.5 text-xs flex-shrink-0"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy message'}
                  </Button>
                </div>
                <p className="mt-3 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
                  {reminder.message}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

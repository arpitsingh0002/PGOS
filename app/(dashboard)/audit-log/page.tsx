'use client';

// Phase F — Audit Log (owner-visible).
// Simple newest-first list from the store's auditLog collection
// (localStorage-backed, capped at 200 entries). CSV export reuses the
// store's existing toCsv helper — no PDF library, no new dependency.
// Entries are written by lib/store.ts: addPayment, updateTaskStatus,
// updateComplaintStatus, closeTaskWithProof. Details never carry
// passwords, card numbers, or UPI IDs.

import * as React from 'react';
import { ShieldCheck, Download } from 'lucide-react';
import { usePGStore } from '@/lib/store';
import { formatDate } from '@/lib/utils/format';

const ACTION_LABELS: Record<string, string> = {
  login: 'Signed in',
  payment_added: 'Payment added',
  task_status: 'Task status changed',
  task_closed: 'Task closed',
  complaint_status: 'Complaint status changed',
};

export default function AuditLogPage() {
  const { auditLog, toCsv } = usePGStore();

  const exportCsv = () => {
    const csv = toCsv(
      auditLog.map((e) => ({
        time: new Date(e.created_at).toLocaleString('en-IN'),
        actor: e.actor,
        role: e.actor_role,
        action: e.action,
        detail: e.detail ?? '',
      }))
    );
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pgos-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-950 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-orange-600" /> Audit Log
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Owner only — who did what, newest first. Stored on this device; the
            database mirror is Supabase audit_log (see supabase/rls-policies.sql).
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={auditLog.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 hover:bg-slate-50 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      {auditLog.length === 0 ? (
        <p className="text-sm text-slate-600 border border-slate-200 rounded-xl bg-white p-4">
          No audit entries yet. Payments, task updates, and complaint changes
          will appear here.
        </p>
      ) : (
        <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
          {auditLog.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 px-4 py-3 border-b border-slate-100 last:border-b-0"
            >
              <span className="text-xs font-bold text-slate-950 sm:w-40 shrink-0">
                {ACTION_LABELS[entry.action] ?? entry.action}
              </span>
              <span className="text-xs text-slate-700 flex-1">
                {entry.detail ?? '—'}
              </span>
              <span className="text-xs font-semibold text-slate-600 shrink-0">
                {entry.actor} · {entry.actor_role}
              </span>
              <span className="text-xs text-slate-500 shrink-0">
                {formatDate(entry.created_at)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

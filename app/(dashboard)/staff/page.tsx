'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  Plus,
  Phone,
  Shield,
  Search,
  CheckSquare,
  DollarSign,
  ChevronRight,
  CalendarDays,
  Check,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePGStore } from '@/lib/store';
import { useSessionRole } from '@/lib/auth';
import { MoneyGuard } from '@/components/MoneyGuard';
import { formatINR, formatPhone, formatDate, getInitials } from '@/lib/utils/format';
import { toast } from 'sonner';

const LEAVE_STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900 border-amber-300',
  approved: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  rejected: 'bg-rose-100 text-rose-900 border-rose-300',
};

export default function StaffPage() {
  const router = useRouter();
  const { staff, tasks, staffLeaves, requestStaffLeave, updateLeaveStatus } = usePGStore();
  const sessionRole = useSessionRole();
  const [search, setSearch] = React.useState('');

  // Leave request form state
  const [leaveStaffId, setLeaveStaffId] = React.useState('');
  const [leaveFrom, setLeaveFrom] = React.useState('');
  const [leaveTo, setLeaveTo] = React.useState('');
  const [leaveReason, setLeaveReason] = React.useState('');

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const member = staff.find((s) => s.id === leaveStaffId);
    if (!member) {
      toast.error('Pick a staff member first.');
      return;
    }
    if (!leaveFrom || !leaveTo) {
      toast.error('Pick from and to dates.');
      return;
    }
    if (leaveTo < leaveFrom) {
      toast.error('To date cannot be before from date.');
      return;
    }
    if (!leaveReason.trim()) {
      toast.error('Add a short reason for the leave.');
      return;
    }
    requestStaffLeave({
      staff_id: member.id,
      staff_name: member.name,
      from_date: leaveFrom,
      to_date: leaveTo,
      reason: leaveReason.trim(),
    });
    toast.success(`Leave request filed for ${member.name}`);
    setLeaveFrom('');
    setLeaveTo('');
    setLeaveReason('');
  };

  const filtered = staff.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.role.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-300">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 flex items-center gap-2">
            Staff & Workforce Directory
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-950 border border-indigo-300">
              {staff.length} Team Members
            </span>
          </h1>
          <p className="text-xs font-semibold text-slate-700 mt-1">
            Managers, cooks, caretakers, security guards, cleaners and maintenance technicians
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/tasks">
            <Button size="sm" variant="secondary" className="gap-1.5 text-xs font-bold border border-slate-300 text-slate-900 hover:bg-slate-100">
              <CheckSquare className="h-4 w-4 text-indigo-700" /> Task Board
            </Button>
          </Link>
          <Link href="/staff/new">
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5 text-xs shadow-md shadow-indigo-600/20">
              <Plus className="h-4 w-4" /> Add Staff Member
            </Button>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-600" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, role or phone..."
          className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-950 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none shadow-sm"
        />
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((member) => {
          const assignedTasksCount = tasks.filter((t) => t.assigned_to === member.id && t.status !== 'done').length;

          const roleColors: Record<string, string> = {
            manager: 'bg-purple-100 text-purple-950 border-purple-300',
            caretaker: 'bg-indigo-100 text-indigo-950 border-indigo-300',
            cook: 'bg-amber-100 text-amber-950 border-amber-300',
            security: 'bg-blue-100 text-blue-950 border-blue-300',
            cleaner: 'bg-cyan-100 text-cyan-950 border-cyan-300',
            maintenance: 'bg-emerald-100 text-emerald-950 border-emerald-300',
          };

          return (
            <Card key={member.id} className="bg-white border-slate-300 shadow-sm hover:border-indigo-500 hover:shadow-md transition-all p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center font-bold text-slate-950 text-sm shadow-xs">
                    {getInitials(member.name)}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${roleColors[member.role] || 'bg-slate-100 text-slate-950 border-slate-300'}`}>
                    {member.role}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-950">{member.name}</h3>
                <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mt-1">
                  <Phone className="h-3 w-3 text-slate-500" /> {formatPhone(member.phone)}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-200 space-y-1.5 text-xs text-slate-700">
                  <MoneyGuard role={sessionRole}>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-700">Monthly Salary:</span>
                      <span className="font-bold text-slate-950">{formatINR(member.salary)}</span>
                    </div>
                  </MoneyGuard>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">Open Tasks:</span>
                    <span className="font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">{assignedTasksCount} Pending</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-2">
                <Link href={`/staff/${member.id}`}>
                  <Button size="sm" variant="secondary" className="w-full text-xs font-bold border border-slate-300 text-slate-900 hover:bg-slate-100">
                    View Profile &rarr;
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Leave Requests */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-300">
          <CalendarDays className="h-4 w-4 text-indigo-700" />
          <h2 className="text-base font-bold text-slate-950">Leave requests</h2>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
            {staffLeaves.filter((l) => l.status === 'pending').length} Pending
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* New leave request form */}
          <Card className="bg-white border-slate-300 shadow-sm p-5 lg:col-span-2">
            <h3 className="text-sm font-bold text-slate-950 mb-3">Request leave</h3>
            <form onSubmit={handleLeaveSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Staff member</label>
                <select
                  value={leaveStaffId}
                  onChange={(e) => setLeaveStaffId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 focus:outline-none focus:border-indigo-600"
                >
                  <option value="">Select staff...</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800">From date</label>
                  <input
                    type="date"
                    value={leaveFrom}
                    onChange={(e) => setLeaveFrom(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800">To date</label>
                  <input
                    type="date"
                    value={leaveTo}
                    onChange={(e) => setLeaveTo(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Reason</label>
                <textarea
                  rows={2}
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="e.g. Family function in hometown"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <Button type="submit" size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
                Submit leave request
              </Button>
            </form>
          </Card>

          {/* Leave request list */}
          <div className="space-y-3 lg:col-span-3">
            {staffLeaves.length === 0 && (
              <p className="text-xs font-bold text-slate-500 py-8 text-center bg-white border border-slate-300 rounded-2xl">
                No leave requests yet.
              </p>
            )}
            {staffLeaves.map((leave) => (
              <Card key={leave.id} className="bg-white border-slate-300 shadow-sm p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-950">{leave.staff_name}</h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${LEAVE_STATUS_STYLES[leave.status]}`}>
                    {leave.status}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  {formatDate(leave.from_date)} &rarr; {formatDate(leave.to_date)}
                </p>
                <p className="text-xs font-medium text-slate-700">{leave.reason}</p>
                {leave.status === 'pending' && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                    <Button
                      size="sm"
                      onClick={() => {
                        updateLeaveStatus(leave.id, 'approved');
                        toast.success(`Leave approved for ${leave.staff_name}`);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs gap-1"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateLeaveStatus(leave.id, 'rejected');
                        toast.success(`Leave rejected for ${leave.staff_name}`);
                      }}
                      className="border-rose-300 text-rose-800 font-bold text-xs gap-1 hover:bg-rose-50"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

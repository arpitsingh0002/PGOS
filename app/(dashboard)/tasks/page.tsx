'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckSquare,
  Plus,
  Clock,
  CheckCircle2,
  Calendar,
  User,
  ArrowRight,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePGStore } from '@/lib/store';
import { Task } from '@/types/database';
import { formatDate } from '@/lib/utils/format';
import { toast } from 'sonner';

export default function TasksPage() {
  const router = useRouter();
  const { tasks, staff, updateTaskStatus, closeTaskWithProof } = usePGStore();

  // Photo-proof close form state (file name only; no upload backend)
  const [proofTaskId, setProofTaskId] = React.useState<string | null>(null);
  const [proofNote, setProofNote] = React.useState('');
  const [proofFileName, setProofFileName] = React.useState('');

  const columns: { id: Task['status']; label: string; color: string }[] = [
    { id: 'todo', label: 'To Do', color: 'border-slate-300 bg-slate-100/90' },
    { id: 'in_progress', label: 'In Progress', color: 'border-amber-300 bg-amber-50/70' },
    { id: 'done', label: 'Completed', color: 'border-emerald-300 bg-emerald-50/70' },
  ];

  const pendingCount = React.useMemo(() => tasks.filter((t) => t.status !== 'done').length, [tasks]);

  const handleMove = (taskId: string, newStatus: Task['status']) => {
    updateTaskStatus(taskId, newStatus);
    toast.success(`Task marked as ${newStatus.toUpperCase()}`);
  };

  const handleCloseWithProof = (taskId: string) => {
    if (!proofNote.trim()) {
      toast.error('Add a short proof note before closing the task.');
      return;
    }
    closeTaskWithProof(taskId, proofNote.trim(), proofFileName || undefined);
    toast.success('Task closed with proof');
    setProofTaskId(null);
    setProofNote('');
    setProofFileName('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-300">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 flex items-center gap-2">
            Staff Task Board
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-950 border border-indigo-300">
              {pendingCount} Pending
            </span>
          </h1>
          <p className="text-xs font-semibold text-slate-700 mt-1">
            Assign housekeeping, repairs, water tank maintenance and inventory duties
          </p>
        </div>

        <Link href="/tasks/new">
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5 text-xs shadow-md shadow-indigo-600/20">
            <Plus className="h-4 w-4" /> Create New Task
          </Button>
        </Link>
      </div>

      {/* Task Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between min-h-[500px] shadow-sm ${col.color}`}
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-300 mb-3">
                  <span className="text-xs font-bold text-slate-950 uppercase tracking-wider">
                    {col.label}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-300 text-slate-900 shadow-xs">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-4 rounded-xl bg-white border border-slate-300 hover:border-indigo-400 hover:shadow-md transition-all shadow-sm space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 tracking-wider">
                          {task.priority} Priority
                        </span>
                        {task.due_date && (
                          <span className="text-[10px] font-bold text-slate-700 flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-500" /> Due {formatDate(task.due_date)}
                          </span>
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-slate-950">{task.title}</h4>
                      {task.description && (
                        <p className="text-[11px] font-medium text-slate-700 line-clamp-2">{task.description}</p>
                      )}

                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                        <span className="text-indigo-950 font-bold">
                          {task.assigned_staff_name || 'General Task'}
                        </span>

                        {/* Status switcher */}
                        <div className="flex items-center gap-1">
                          {col.id !== 'todo' && (
                            <button
                              onClick={() => handleMove(task.id, 'todo')}
                              className="text-[10px] font-bold text-slate-800 hover:text-slate-950 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 border border-slate-300"
                            >
                              To Do
                            </button>
                          )}
                          {col.id !== 'in_progress' && (
                            <button
                              onClick={() => handleMove(task.id, 'in_progress')}
                              className="text-[10px] font-bold text-amber-900 hover:text-amber-950 px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 border border-amber-300"
                            >
                              In Progress
                            </button>
                          )}
                          {col.id !== 'done' && (
                            <button
                              onClick={() => {
                                setProofTaskId(task.id);
                                setProofNote('');
                                setProofFileName('');
                              }}
                              className="text-[10px] font-bold text-emerald-900 hover:text-emerald-950 px-2 py-0.5 rounded bg-emerald-100 hover:bg-emerald-200 border border-emerald-300"
                            >
                              Done ✓
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Closed-with-proof record */}
                      {task.status === 'done' && task.proof_note && (
                        <div className="pt-2 border-t border-emerald-200 space-y-1 rounded-lg bg-emerald-50/70 p-2.5">
                          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Closed with proof
                          </span>
                          <p className="text-[11px] font-medium text-slate-800">{task.proof_note}</p>
                          {task.proof_file_name && (
                            <p className="text-[10px] font-bold text-slate-600">
                              Photo: {task.proof_file_name}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Photo-proof close form */}
                      {proofTaskId === task.id && task.status !== 'done' && (
                        <div className="pt-3 border-t border-slate-200 space-y-2">
                          <p className="text-[11px] font-bold text-slate-950">Close with photo proof</p>
                          <textarea
                            rows={2}
                            value={proofNote}
                            onChange={(e) => setProofNote(e.target.value)}
                            placeholder="Proof note, e.g. Water tank cleaned and refilled"
                            className="w-full rounded-lg border border-slate-300 bg-white p-2 text-[11px] font-medium text-slate-950 placeholder:text-slate-500 focus:border-emerald-600 focus:outline-none"
                          />
                          <label className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2.5 py-2 cursor-pointer hover:border-emerald-500">
                            <span className="text-[11px] font-bold text-slate-700 truncate">
                              {proofFileName || 'Choose a photo...'}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300 flex-shrink-0">
                              Browse
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => setProofFileName(e.target.files?.[0]?.name || '')}
                            />
                          </label>
                          <p className="text-[10px] font-semibold text-slate-500">
                            Demo: file name only, no upload
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleCloseWithProof(task.id)}
                              className="text-[11px] font-bold text-white px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700"
                            >
                              Close task
                            </button>
                            <button
                              onClick={() => setProofTaskId(null)}
                              className="text-[11px] font-bold text-slate-800 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {colTasks.length === 0 && (
                <div className="text-center py-12 text-slate-500 font-bold text-xs">
                  No tasks in this lane
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

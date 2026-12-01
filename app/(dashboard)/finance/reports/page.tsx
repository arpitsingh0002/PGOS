'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  Building2,
  DollarSign,
  PieChart as PieIcon,
  ArrowUpRight,
  Printer,
  FileText,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePGStore } from '@/lib/store';
import { formatINR } from '@/lib/utils/format';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { toast } from 'sonner';

export default function FinancialReportsPage() {
  const { payments, expenses, properties, buildings, allPropertyPnL, rentReminders, toCsv } = usePGStore();

  const totalRevenue = payments
    .filter((p) => p.status === 'paid')
    .reduce((s, p) => s + p.amount, 0);

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netIncome = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? Math.round((netIncome / totalRevenue) * 100) : 0;

  const lateFeeByKey = new Map(
    rentReminders.map((r) => [`${r.tenant_id}|${r.for_month}`, r.lateFee])
  );

  // Monthly Chart Data
  const chartData = [
    { month: 'Oct 24', revenue: 95000, expenses: 42000, profit: 53000 },
    { month: 'Nov 24', revenue: 110000, expenses: 48000, profit: 62000 },
    { month: 'Dec 24', revenue: 125000, expenses: 54000, profit: 71000 },
    { month: 'Jan 25', revenue: 130000, expenses: 58000, profit: 72000 },
    { month: 'Feb 25', revenue: 138000, expenses: 62000, profit: 76000 },
    { month: 'Mar 25 (Live)', revenue: totalRevenue, expenses: totalExpenses, profit: netIncome },
  ];

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Type,ID,Party/Category,Amount,Date,Status\n' +
      payments.map((p) => `Revenue,${p.receipt_number},${p.tenant_name || 'Resident'},${p.amount},${p.payment_date},${p.status}`).join('\n') +
      '\n' +
      expenses.map((e) => `Expense,${e.id},${e.category} - ${e.description},${e.amount},${e.expense_date},Paid`).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PGOS_Financial_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Financial Report CSV exported successfully!');
  };

  // Monthly report: per-property P&L plus rent collection, via the store toCsv helper.
  const handleDownloadMonthlyReport = () => {
    const propertyRows = allPropertyPnL.map((row) => ({
      Section: 'Property P&L',
      Property: row.property_name,
      Tenant: '',
      Month: '',
      Revenue: row.revenue,
      Expenses: row.expenses,
      NOI: row.noi,
      Amount: '',
      Status: '',
      'Late fee': '',
    }));
    const totalsRow = {
      Section: 'Property P&L',
      Property: 'TOTAL',
      Tenant: '',
      Month: '',
      Revenue: allPropertyPnL.reduce((s, r) => s + r.revenue, 0),
      Expenses: allPropertyPnL.reduce((s, r) => s + r.expenses, 0),
      NOI: allPropertyPnL.reduce((s, r) => s + r.noi, 0),
      Amount: '',
      Status: '',
      'Late fee': '',
    };
    const rentRows = payments.map((p) => ({
      Section: 'Rent collection',
      Property: properties.find((prop) => prop.id === p.property_id)?.name || p.property_id,
      Tenant: p.tenant_name || 'Resident',
      Month: p.for_month,
      Revenue: '',
      Expenses: '',
      NOI: '',
      Amount: p.amount,
      Status: p.status,
      'Late fee': lateFeeByKey.get(`${p.tenant_id}|${p.for_month}`) || 0,
    }));
    const csv = toCsv([...propertyRows, totalsRow, ...rentRows]);
    if (!csv) {
      toast.error('Nothing to export yet.');
      return;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `PGOS_Monthly_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Monthly report CSV downloaded.');
  };

  const handlePrintSummary = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            Financial Analytics & P&L Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Revenue vs Expenses, profit margins, and branch-level cashflow analysis
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap print:hidden">
          <Button
            size="sm"
            onClick={handleDownloadMonthlyReport}
            className="bg-orange-600 hover:bg-orange-500 gap-1.5 text-xs shadow-md shadow-orange-600/20"
          >
            <FileText className="h-4 w-4" /> Download monthly report (CSV)
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={handlePrintSummary}
            className="gap-1.5 text-xs font-bold border border-slate-300 text-slate-900 hover:bg-slate-100"
          >
            <Printer className="h-4 w-4" /> Print summary
          </Button>
          <Button
            size="sm"
            onClick={handleExportCSV}
            className="bg-orange-600 hover:bg-orange-500 gap-1.5 text-xs shadow-md shadow-orange-600/20"
          >
            <Download className="h-4 w-4" /> Export CSV Statement
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <span className="text-xs text-slate-500">Total Collected Revenue</span>
          <p className="text-2xl font-bold text-emerald-600 mt-2">{formatINR(totalRevenue)}</p>
          <span className="text-[11px] text-slate-500 mt-1 block">Active billing cycles</span>
        </Card>

        <Card className="glass-card">
          <span className="text-xs text-slate-500">Total Operating Expenses</span>
          <p className="text-2xl font-bold text-rose-600 mt-2">{formatINR(totalExpenses)}</p>
          <span className="text-[11px] text-slate-500 mt-1 block">Groceries, power & salaries</span>
        </Card>

        <Card className="glass-card border-orange-500/30 bg-gradient-to-br from-orange-100 to-white">
          <span className="text-xs text-orange-600">Net Operating Income (NOI)</span>
          <p className="text-2xl font-bold text-slate-900 mt-2">{formatINR(netIncome)}</p>
          <span className="text-[11px] text-emerald-600 flex items-center gap-1 mt-1">
            <ArrowUpRight className="h-3.5 w-3.5" /> High Margin Operations
          </span>
        </Card>

        <Card className="glass-card">
          <span className="text-xs text-slate-500">Operating Profit Margin</span>
          <p className="text-2xl font-bold text-orange-600 mt-2">{profitMargin}%</p>
          <span className="text-[11px] text-slate-500 mt-1 block">Healthy PG benchmark (&gt;35%)</span>
        </Card>
      </div>

      {/* Printable monthly summary */}
      <Card className="glass-card" id="printable-summary">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Monthly Summary (printable)</CardTitle>
              <p className="text-xs text-slate-500">
                Per-property P&amp;L for {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}.
                Late fees are display only and excluded from revenue and NOI.
              </p>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">
              Generated {new Date().toLocaleDateString('en-IN')}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[520px]">
              <thead className="border-b border-slate-200 bg-slate-100 text-slate-900">
                <tr>
                  <th className="p-3 font-black">Property</th>
                  <th className="p-3 font-black">Revenue</th>
                  <th className="p-3 font-black">Expenses</th>
                  <th className="p-3 font-black text-right">NOI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900 font-medium">
                {allPropertyPnL.map((row) => (
                  <tr key={row.property_id}>
                    <td className="p-3 font-bold">{row.property_name}</td>
                    <td className="p-3">{formatINR(row.revenue)}</td>
                    <td className="p-3">{formatINR(row.expenses)}</td>
                    <td className={`p-3 text-right font-black ${row.noi >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {formatINR(row.noi)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-300 font-black text-slate-950">
                <tr>
                  <td className="p-3">Total</td>
                  <td className="p-3">{formatINR(allPropertyPnL.reduce((s, r) => s + r.revenue, 0))}</td>
                  <td className="p-3">{formatINR(allPropertyPnL.reduce((s, r) => s + r.expenses, 0))}</td>
                  <td className="p-3 text-right">{formatINR(allPropertyPnL.reduce((s, r) => s + r.noi, 0))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="text-[11px] font-semibold text-slate-500 mt-3">
            Rent collection: {payments.filter((p) => p.status === 'paid').length} paid &bull;{' '}
            {payments.filter((p) => p.status === 'pending').length} pending &bull; Total late fees (display only){' '}
            {formatINR(rentReminders.reduce((s, r) => s + r.lateFee, 0))}.
          </p>
        </CardContent>
      </Card>

      {/* Recharts Bar Chart */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">Revenue vs Expense Trend (Last 6 Months)</CardTitle>
          <p className="text-xs text-slate-500">Historical performance in INR (₹)</p>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `₹${val / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '12px' }}
                  formatter={(val: number) => [formatINR(val), '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Net Profit" fill="#ea580c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

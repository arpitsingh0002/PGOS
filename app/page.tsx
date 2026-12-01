'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Building2,
  BedDouble,
  Users,
  CreditCard,
  UtensilsCrossed,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Smartphone,
  ChevronRight,
  TrendingUp,
  LayoutDashboard,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import InstallPrompt from '@/components/InstallPrompt';
import { INITIAL_BEDS, INITIAL_MESS_MENUS } from '@/lib/data/initial-data';
import { useSessionRole, logout } from '@/lib/auth';

const BED_STATUS_STYLE: Record<string, string> = {
  occupied: 'bg-rose-500/15 text-rose-600 border-rose-500/30',
  available: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  reserved: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  maintenance: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
};

export default function LandingPage() {
  // Role from the demo session (lib/auth.ts). null = not signed in (or still
  // loading): show both portals. Owner sees owner links only, tenant sees
  // tenant links only — the middleware guard enforces the same server-side.
  const role = useSessionRole();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-orange-500/30 selection:text-orange-800">
      <InstallPrompt />
      {/* Top Navbar */}
      <nav className="h-20 border-b border-slate-200 bg-white/80 backdrop-blur-xl sticky top-0 z-50 px-6 max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform">
            <span className="text-slate-900 font-extrabold text-xl">PG</span>
          </div>
          <div>
            <span className="font-extrabold text-lg text-slate-900 tracking-tight">PGOS</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-orange-600 block -mt-1">
              Hostel & Co-living OS
            </span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
          <a href="#bed-grid" className="hover:text-slate-900 transition-colors">Visual Bed Grid</a>
          <a href="#mess" className="hover:text-slate-900 transition-colors">Mess System</a>
          <a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing</a>
          <Link href="/discover" className="hover:text-slate-900 transition-colors">PG Search</Link>
        </div>

        <div className="flex items-center gap-2.5">
          {role && (
            <span className="hidden sm:inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              Logged in as {role === 'owner' ? 'Owner' : 'Tenant'}
            </span>
          )}
          {role === 'tenant' ? (
            <>
              <Link href="/tenant/dashboard">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs shadow-lg shadow-emerald-600/25">
                  Open Resident App &rarr;
                </Button>
              </Link>
              <Button size="sm" variant="outline" onClick={() => logout()} className="text-xs bg-white text-slate-900 border-slate-500 hover:bg-slate-100">
                Logout
              </Button>
            </>
          ) : role === 'owner' ? (
            <>
              <Link href="/dashboard">
                <Button size="sm" className="bg-orange-600 hover:bg-orange-500 text-xs shadow-lg shadow-orange-600/25">
                  Open Dashboard &rarr;
                </Button>
              </Link>
              <Button size="sm" variant="outline" onClick={() => logout()} className="text-xs bg-white text-slate-900 border-slate-500 hover:bg-slate-100">
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/student-login">
                <Button variant="outline" size="sm" className="text-xs border-orange-500/30 text-orange-600 hover:bg-cyan-100 hover:text-cyan-200 gap-1.5 shadow-sm">
                  🎓 Student Login
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" variant="outline" className="text-xs bg-white text-slate-900 border-slate-500 hover:bg-slate-100 hover:text-slate-900">
                  Owner Sign In
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="sm" className="bg-orange-600 hover:bg-orange-500 text-xs shadow-lg shadow-orange-600/25">
                  Launch Live App &rarr;
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-28 px-6 max-w-6xl mx-auto text-center overflow-hidden">
        {/* Glow Spheres */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-orange-600/20 via-purple-600/15 to-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/25 text-orange-600 text-xs font-semibold mb-6 animate-pulse">
          <Sparkles className="h-3.5 w-3.5" />
          The Operating System for Modern Indian PG & Hostel Chains
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight sm:leading-tight">
          Manage 10 to 1,000+ Beds with <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">Zero Friction</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto mt-6 leading-relaxed">
          From visual bed allocations and automated WhatsApp rent receipts to per-building mess management, staff task boards, and tenant PWAs.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          {role !== 'tenant' && (
            <Link href="/dashboard">
              <Button size="lg" className="w-full sm:w-auto bg-orange-600 hover:bg-orange-500 text-sm font-bold shadow-xl shadow-orange-600/30 gap-2">
                <LayoutDashboard className="h-4 w-4" /> Open Owner Dashboard Demo
              </Button>
            </Link>
          )}
          {role !== 'owner' && (
            <Link href="/tenant/dashboard">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto text-sm font-semibold gap-2 border-slate-300">
                <Smartphone className="h-4 w-4 text-emerald-600" /> Try Mobile Tenant PWA
              </Button>
            </Link>
          )}
        </div>

        {/* Feature Badges */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Multi-Property RLS</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Visual Bed Matrix</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Submeter Electricity</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Per-Building Mess System</span>
          <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> 1-Click Render Deploy</span>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-200">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-wider text-orange-600">Architected for Scale</h2>
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Engineered Specifically for the Indian PG Ecosystem
          </h3>
          <p className="text-xs text-slate-500 mt-2">
            No generic rental templates. Built around sharing models (Single, Double, Triple), meal timings, and on-ground caretaker workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1: Bed Grid */}
          <Card className="glass-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <BedDouble className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Visual Bed Grid Matrix</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Color-coded status across every bed in every room (🟢 Available, 🔴 Occupied, 🟡 Reserved, ⚫ Maintenance). Onboard a resident into a specific bed in under 30 seconds.
            </p>
          </Card>

          {/* Feature 2: Mess & Dining */}
          <Card className="glass-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Per-Building Mess Management</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Configure 4-meal daily schedules (Breakfast, Lunch, Evening Chai & Snacks, Dinner) per wing. Track boarder meal attendance and analyze food cost per tenant.
            </p>
          </Card>

          {/* Feature 3: Bulk Invoicing & UPI */}
          <Card className="glass-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <CreditCard className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">1-Click Bulk Rent Invoicing</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Generate dues across hundreds of beds simultaneously on the 1st of each month. Generate printable digital receipts with automated numbering and UTR verification.
            </p>
          </Card>

          {/* Feature 4: Staff & Tasks */}
          <Card className="glass-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Staff RBAC & Task Board</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Manage salaries and roles for managers, wardens, chefs, and cleaners. Kanban task board ensures tank cleanings, filter replacements, and checkouts never slip.
            </p>
          </Card>

          {/* Feature 5: Kanban Complaints */}
          <Card className="glass-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Maintenance Ticket SLA</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tenants file issues via their mobile app. Caretakers receive real-time push alerts, update progress on the Kanban board, and close with resolution notes.
            </p>
          </Card>

          {/* Feature 6: Tenant PWA */}
          <Card className="glass-card p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <Smartphone className="h-5 w-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Mobile Tenant App (PWA)</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Residents can view today&apos;s menu, pay rent via UPI, download tax-ready rent receipts, inspect agreement terms, and read broadcast notices.
            </p>
          </Card>
        </div>
      </section>

      {/* Visual Bed Grid preview */}
      <section id="bed-grid" className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-200">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-orange-600">Visual Bed Grid</h2>
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Every bed, every room, one glance
          </h3>
          <p className="text-xs text-slate-500 mt-2">
            Green is available, red is occupied, amber is reserved, grey is under maintenance. Click a bed in the live app to onboard a resident into it.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {INITIAL_BEDS.slice(0, 12).map((bed) => (
            <div
              key={bed.id}
              className={`rounded-xl border px-3 py-3 text-left ${BED_STATUS_STYLE[bed.status] || BED_STATUS_STYLE.available}`}
            >
              <p className="text-xs font-bold">{bed.bed_number}</p>
              <p className="text-[11px] opacity-80 capitalize">{bed.status}</p>
              <p className="text-[11px] font-semibold mt-1">₹{bed.monthly_rent.toLocaleString('en-IN')}/mo</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-8">
          {role !== 'tenant' && (
            <Link href="/properties">
              <Button size="sm" className="bg-orange-600 hover:bg-orange-500 text-xs gap-1.5">
                Open the live bed matrix <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </section>

      {/* Mess preview */}
      <section id="mess" className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-200">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-orange-600">Mess System</h2>
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Four meals a day, planned per building
          </h3>
          <p className="text-xs text-slate-500 mt-2">
            Breakfast, lunch, evening snacks and dinner, with tiffin opt-in for students who eat at college.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {(
            [
              ['Breakfast', INITIAL_MESS_MENUS[0]?.breakfast],
              ['Lunch', INITIAL_MESS_MENUS[0]?.lunch],
              ['Evening Snacks', INITIAL_MESS_MENUS[0]?.snacks],
              ['Dinner', INITIAL_MESS_MENUS[0]?.dinner],
            ] as const
          ).map(([label, text]) => (
            <Card key={label} className="glass-card p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">{label}</p>
              <p className="text-xs text-slate-700 leading-relaxed mt-2">{text}</p>
            </Card>
          ))}
        </div>
        <div className="text-center mt-8">
          {role !== 'tenant' && (
            <Link href="/mess">
              <Button size="sm" variant="secondary" className="text-xs gap-1.5">
                Open the mess system <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 max-w-6xl mx-auto border-t border-slate-200 text-center">
        <h2 className="text-xs font-bold uppercase tracking-wider text-orange-600">Simple, Transparent Pricing</h2>
        <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Scale as Your Beds Grow</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 text-left">
          {/* Tier 1 */}
          <Card className="glass-card p-6 space-y-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">Starter Hostels</h4>
              <p className="text-xs text-slate-500">Single property up to 25 beds</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">₹999</span>
              <span className="text-xs text-slate-500">/month</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Visual Bed Matrix</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Rent receipts & ledger</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Tenant portal</li>
            </ul>
            <Link href="/signup">
              <Button variant="outline" className="w-full text-xs">Start 14-Day Free Trial</Button>
            </Link>
          </Card>

          {/* Tier 2 */}
          <Card className="glass-card p-6 space-y-4 border-orange-500/50 bg-gradient-to-b from-orange-100 to-white shadow-2xl relative">
            <span className="absolute -top-3 right-6 text-[10px] font-bold uppercase tracking-wider bg-orange-600 text-white px-3 py-0.5 rounded-full">
              Most Popular
            </span>
            <div>
              <h4 className="text-base font-bold text-slate-900">Multi-Branch Pro</h4>
              <p className="text-xs text-slate-500">Up to 3 properties / 150 beds</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">₹2,499</span>
              <span className="text-xs text-slate-500">/month</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Everything in Starter</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Per-Building Mess system</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Staff task delegation board</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Submeter electricity billing</li>
            </ul>
            <Link href="/signup">
              <Button className="w-full bg-orange-600 hover:bg-orange-500 text-xs shadow-md shadow-orange-600/25">
                Launch PGOS Pro &rarr;
              </Button>
            </Link>
          </Card>

          {/* Tier 3 */}
          <Card className="glass-card p-6 space-y-4">
            <div>
              <h4 className="text-base font-bold text-slate-900">Co-living Enterprise</h4>
              <p className="text-xs text-slate-500">Unlimited properties & beds</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">₹5,999</span>
              <span className="text-xs text-slate-500">/month</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Custom branding & domain</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Dedicated database & RLS</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Automated WhatsApp Bot API</li>
            </ul>
            <a href="mailto:support@pgos.com?subject=PGOS%20Enterprise%20Enquiry">
              <Button variant="outline" className="w-full text-xs">Contact Enterprise Sales</Button>
            </a>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-10 px-6 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-orange-600 text-white font-bold flex items-center justify-center text-[10px]">PG</div>
          <span className="font-semibold text-slate-600">PGOS &copy; {new Date().getFullYear()}</span>
          <span>&bull; Modern PG & Hostel Management Platform</span>
        </div>
        <div className="flex items-center gap-4">
          {role !== 'tenant' && (
            <Link href="/login" className="hover:text-slate-600">Owner Portal</Link>
          )}
          {role !== 'owner' && (
            <Link href="/tenant/login" className="hover:text-slate-600">Resident Portal</Link>
          )}
          {role !== 'tenant' && (
            <Link href="/properties" className="hover:text-slate-600">Branches</Link>
          )}
          <Link href="/discover" className="hover:text-slate-600">PG Search</Link>
          <Link href="/terms" className="hover:text-slate-600">Terms of Service</Link>
          <Link href="/privacy" className="hover:text-slate-600">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
}

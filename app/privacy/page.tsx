import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="h-16 border-b border-slate-200 bg-white/80 px-6 max-w-4xl mx-auto flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-orange-600 flex items-center justify-center font-bold text-white text-xs">PG</div>
          <span className="font-bold text-slate-900 text-sm">PGOS</span>
        </Link>
        <Link href="/dashboard">
          <Button size="sm" variant="outline" className="text-xs bg-white text-slate-900 border-slate-500">Owner Dashboard</Button>
        </Link>
      </nav>
      <main className="max-w-4xl mx-auto px-6 py-12 space-y-6">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
        <p className="text-xs text-slate-500">Last updated: 30 November 2026</p>
        <section className="space-y-3 text-sm text-slate-600 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">1. Data we store</h2>
          <p>
            PGOS stores what owners enter to run their property: tenant names, phone numbers, room and bed
            allocations, rent records, mess preferences, staff details and maintenance tickets. We do not sell
            this data.
          </p>
          <h2 className="text-lg font-bold text-slate-900">2. Demo data</h2>
          <p>
            The public demo uses sample residents such as Aarav Sharma. These are example records, not real
            people, and they are stored only to show how the product works.
          </p>
          <h2 className="text-lg font-bold text-slate-900">3. How data is used</h2>
          <p>
            Data is used only to operate the owner&apos;s property: rent receipts, WhatsApp reminders, mess
            planning and maintenance follow-ups. It is not used for advertising.
          </p>
          <h2 className="text-lg font-bold text-slate-900">4. Data access and deletion</h2>
          <p>
            Owners can ask for their property data to be exported or deleted by writing to support@pgos.com.
            Tenants can ask the property owner to correct or remove their details.
          </p>
          <h2 className="text-lg font-bold text-slate-900">5. Security</h2>
          <p>
            Data is stored in a Supabase database with row-level access rules per property. Owner accounts are
            protected by password login. No payment card details are stored by PGOS.
          </p>
          <h2 className="text-lg font-bold text-slate-900">6. Contact</h2>
          <p>Privacy questions can be sent to support@pgos.com.</p>
        </section>
      </main>
    </div>
  );
}

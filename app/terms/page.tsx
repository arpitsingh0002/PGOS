import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function TermsPage() {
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
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Terms of Service</h1>
        <p className="text-xs text-slate-500">Last updated: 30 November 2026</p>
        <section className="space-y-3 text-sm text-slate-600 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">1. What PGOS is</h2>
          <p>
            PGOS is a management platform for PG, hostel and co-living operators in India. Owners use it to manage
            beds, tenants, rent, mess, staff and maintenance. Residents use the tenant portal to view their room,
            menu, receipts and notices.
          </p>
          <h2 className="text-lg font-bold text-slate-900">2. Demo data</h2>
          <p>
            The public demo runs on sample data for Royal Palms Luxury Living, Silicon Oasis Co-living and Cyber
            City Elite Stays. Names, rents and receipts shown in the demo are examples, not real bookings or real
            payments. No real money moves through the demo.
          </p>
          <h2 className="text-lg font-bold text-slate-900">3. Accounts</h2>
          <p>
            Owners are responsible for keeping their login details safe and for the accuracy of the tenant, rent
            and expense records they enter. PGOS does not verify the identity of tenants listed by an owner.
          </p>
          <h2 className="text-lg font-bold text-slate-900">4. Payments</h2>
          <p>
            Rent shown as paid through UPI in the demo is a simulated record. In the live product, UPI payments
            are made through the owner&apos;s own UPI setup and PGOS only records the receipt. PGOS does not hold
            tenant money.
          </p>
          <h2 className="text-lg font-bold text-slate-900">5. Pricing</h2>
          <p>
            Plans are Starter at Rs. 999 per month, Multi-Branch Pro at Rs. 2,499 per month and Co-living
            Enterprise at Rs. 5,999 per month. Prices may change with notice on this page.
          </p>
          <h2 className="text-lg font-bold text-slate-900">6. Contact</h2>
          <p>
            Questions about these terms can be sent to support@pgos.com.
          </p>
        </section>
      </main>
    </div>
  );
}

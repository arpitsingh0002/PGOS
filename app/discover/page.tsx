'use client';

import * as React from 'react';
import Link from 'next/link';
import { MapPin, BedDouble, ShieldCheck, Zap, ArrowRight, Search, CalendarCheck, CheckCircle2, Scale } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { usePGStore } from '@/lib/store';
import { toast } from 'sonner';

const TIME_SLOTS = ['10:00 AM', '11:00 AM', '4:00 PM', '5:00 PM'];

const AREAS = [
  { name: 'Koramangala', properties: 2, from: 8500 },
  { name: 'HSR Layout', properties: 3, from: 9000 },
  { name: 'Indiranagar', properties: 1, from: 12000 },
  { name: 'BTM Layout', properties: 2, from: 7500 },
  { name: 'Electronic City', properties: 1, from: 6500 },
  { name: 'Whitefield', properties: 1, from: 8000 },
];

const LISTINGS = [
  {
    id: 'prop-1',
    name: 'Royal Palms Luxury PG',
    area: 'Koramangala, Bengaluru',
    rent: 8500,
    sharing: 'Single / Double / Triple',
    beds: '18 beds',
    mess: 'Veg mess included',
  },
  {
    id: 'prop-2',
    name: 'Silicon Valley Residency',
    area: 'HSR Layout, Bengaluru',
    rent: 9000,
    sharing: 'Double / Triple',
    beds: '12 beds',
    mess: 'Veg + non-veg mess',
  },
  {
    id: 'prop-3',
    name: 'Cyber Nest Co-Living',
    area: 'DLF Phase 2, Gurugram',
    rent: 12000,
    sharing: 'Single / Double',
    beds: '14 beds',
    mess: 'Veg mess included',
  },
];

type Listing = (typeof LISTINGS)[number];

export default function DiscoverPage() {
  const { submitBookingRequest, scheduleVisit } = usePGStore();
  const [query, setQuery] = React.useState('');
  const filteredAreas = AREAS.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()));
  const filteredListings = LISTINGS.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) ||
      l.area.toLowerCase().includes(query.toLowerCase())
  );

  // Booking request modal state
  const [bookListing, setBookListing] = React.useState<Listing | null>(null);
  const [bkName, setBkName] = React.useState('');
  const [bkPhone, setBkPhone] = React.useState('');
  const [bkMoveIn, setBkMoveIn] = React.useState('');
  const [bkMessage, setBkMessage] = React.useState('');
  const [bkDone, setBkDone] = React.useState(false);

  // Visit schedule modal state
  const [visitListing, setVisitListing] = React.useState<Listing | null>(null);
  const [vsName, setVsName] = React.useState('');
  const [vsPhone, setVsPhone] = React.useState('');
  const [vsDate, setVsDate] = React.useState('');
  const [vsTime, setVsTime] = React.useState(TIME_SLOTS[1]);
  const [vsDone, setVsDone] = React.useState(false);

  // Compare (pick 2–3 listings)
  const [compareIds, setCompareIds] = React.useState<string[]>([]);
  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast.error('Compare up to 3 PGs at a time.');
        return prev;
      }
      return [...prev, id];
    });
  };
  const comparedListings = LISTINGS.filter((l) => compareIds.includes(l.id));

  const openBook = (listing: Listing) => {
    setBookListing(listing);
    setBkDone(false);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookListing) return;
    if (!bkName.trim() || !bkPhone.trim() || !bkMoveIn) {
      toast.error('Fill in your name, phone and move-in date.');
      return;
    }
    submitBookingRequest({
      property_id: bookListing.id,
      property_name: bookListing.name,
      name: bkName.trim(),
      phone: bkPhone.trim(),
      move_in_date: bkMoveIn,
      message: bkMessage.trim() || undefined,
    });
    setBkDone(true);
    toast.success(`Booking request sent for ${bookListing.name}`);
  };

  const openVisit = (listing: Listing) => {
    setVisitListing(listing);
    setVsDone(false);
  };

  const handleVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitListing) return;
    if (!vsName.trim() || !vsPhone.trim() || !vsDate) {
      toast.error('Fill in your name, phone and visit date.');
      return;
    }
    scheduleVisit({
      property_id: visitListing.id,
      property_name: visitListing.name,
      name: vsName.trim(),
      phone: vsPhone.trim(),
      visit_date: vsDate,
      visit_time: vsTime,
    });
    setVsDone(true);
    toast.success(`Visit scheduled at ${visitListing.name} — ${vsDate}, ${vsTime}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="h-16 border-b border-slate-200 bg-white/80 px-6 max-w-6xl mx-auto flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-orange-600 flex items-center justify-center font-bold text-white text-xs">PG</div>
          <span className="font-bold text-slate-900 text-sm">PGOS Verified Stays</span>
        </Link>
        <Link href="/dashboard">
          <Button size="sm" variant="outline" className="text-xs bg-white text-slate-900 border-slate-500">Owner Dashboard</Button>
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Search PGs by Area</h1>
          <p className="text-sm text-slate-500 mt-3">
            Verified PGs and co-living stays across Bengaluru and Gurugram. Zero brokerage, 1-day move-in.
          </p>
          <div className="relative max-w-md mx-auto mt-6">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search an area or PG name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-500 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Popular areas</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredAreas.map((area) => (
              <Card key={area.name} className="glass-card p-5">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-orange-600" />
                  <h3 className="text-sm font-bold text-slate-900">{area.name}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  {area.properties} {area.properties === 1 ? 'property' : 'properties'} from ₹{area.from.toLocaleString('en-IN')}/mo
                </p>
              </Card>
            ))}
            {filteredAreas.length === 0 && (
              <p className="text-sm text-slate-500 col-span-full">No areas match that search yet.</p>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-4">Verified listings</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredListings.map((listing) => (
              <Card key={listing.id} className="glass-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="success" className="text-[10px]">Verified</Badge>
                    <Badge variant="default" className="text-[10px]">Zero Brokerage</Badge>
                    <Badge variant="default" className="text-[10px]">1-Day Move-in</Badge>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={compareIds.includes(listing.id)}
                      onChange={() => toggleCompare(listing.id)}
                      className="h-4 w-4 accent-orange-600"
                    />
                    Compare
                  </label>
                </div>
                <h3 className="text-base font-bold text-slate-900">{listing.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {listing.area}
                </p>
                <p className="text-xs text-slate-600 flex items-center gap-1">
                  <BedDouble className="h-3.5 w-3.5 text-orange-600" /> {listing.sharing} &bull; {listing.beds}
                </p>
                <p className="text-xs text-slate-600">{listing.mess}</p>
                <p className="text-xl font-black text-slate-900">
                  ₹{listing.rent.toLocaleString('en-IN')}
                  <span className="text-xs font-medium text-slate-500">/mo</span>
                </p>
                <div className="flex gap-2">
                  <Link href={`/pg/${listing.id}`} className="flex-1">
                    <Button size="sm" className="w-full bg-orange-600 hover:bg-orange-500 text-xs">View Beds</Button>
                  </Link>
                  <Link href={`/pg/${listing.id}`} className="flex-1">
                    <Button size="sm" variant="outline" className="w-full text-xs gap-1">
                      Book Visit <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => openBook(listing)} className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs">
                    Book
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => openVisit(listing)} className="flex-1 text-xs gap-1">
                    <CalendarCheck className="h-3.5 w-3.5" /> Schedule a visit
                  </Button>
                </div>
              </Card>
            ))}
            {filteredListings.length === 0 && (
              <p className="text-sm text-slate-500 col-span-full">No listings match that search yet.</p>
            )}
          </div>
        </section>

        {/* Compare PGs — pick 2–3 listings above */}
        {comparedListings.length >= 2 && (
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Scale className="h-5 w-5 text-orange-600" /> Compare PGs
            </h2>
            <Card className="glass-card p-5 overflow-x-auto">
              <table className="w-full text-sm min-w-[520px]">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2 pr-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Feature</th>
                    {comparedListings.map((l) => (
                      <th key={l.id} className="text-left py-2 pr-4 text-sm font-bold text-slate-900">{l.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-xs text-slate-700">
                  <tr className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-bold text-slate-900">Rent</td>
                    {comparedListings.map((l) => (
                      <td key={l.id} className="py-2.5 pr-4 font-bold text-slate-900">₹{l.rent.toLocaleString('en-IN')}/mo</td>
                    ))}
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-bold text-slate-900">Location</td>
                    {comparedListings.map((l) => (
                      <td key={l.id} className="py-2.5 pr-4">{l.area}</td>
                    ))}
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-bold text-slate-900">Sharing</td>
                    {comparedListings.map((l) => (
                      <td key={l.id} className="py-2.5 pr-4">{l.sharing}</td>
                    ))}
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-bold text-slate-900">Beds</td>
                    {comparedListings.map((l) => (
                      <td key={l.id} className="py-2.5 pr-4">{l.beds}</td>
                    ))}
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-bold text-slate-900">Food / Mess</td>
                    {comparedListings.map((l) => (
                      <td key={l.id} className="py-2.5 pr-4">{l.mess}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-bold text-slate-900">Verified</td>
                    {comparedListings.map((l) => (
                      <td key={l.id} className="py-2.5 pr-4">
                        <Badge variant="success" className="text-[10px]">Verified</Badge>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCompareIds([])}
                className="mt-4 text-xs"
              >
                Clear comparison
              </Button>
            </Card>
          </section>
        )}
        {compareIds.length === 1 && (
          <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5 text-orange-600" />
            1 PG selected for comparison — tick one more listing to see the side-by-side table.
          </p>
        )}

        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Every listing is visited and verified by the PGOS team. Rents shown are starting prices for shared rooms.
          <Zap className="h-3.5 w-3.5 text-amber-600 ml-2" /> Demo data for the investor preview.
        </p>
      </main>

      {/* Booking request modal */}
      {bookListing && (
        <Modal
          isOpen={!!bookListing}
          onClose={() => setBookListing(null)}
          title={`Book — ${bookListing.name}`}
          description="Demo booking request - no payment taken. The PG manager will call you to confirm."
        >
          {bkDone ? (
            <div className="text-center space-y-3 py-4">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">Booking request sent!</h3>
              <p className="text-xs text-slate-600 font-medium">
                Thanks, {bkName}. The {bookListing.name} team will call {bkPhone} to confirm your move-in on {bkMoveIn}. No payment has been taken.
              </p>
              <Button size="sm" onClick={() => setBookListing(null)} className="bg-orange-600 hover:bg-orange-500 text-xs">
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleBookSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Your name</label>
                <input
                  required
                  value={bkName}
                  onChange={(e) => setBkName(e.target.value)}
                  placeholder="e.g. Neha Kapoor"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Phone</label>
                <input
                  required
                  type="tel"
                  value={bkPhone}
                  onChange={(e) => setBkPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Move-in date</label>
                <input
                  required
                  type="date"
                  value={bkMoveIn}
                  onChange={(e) => setBkMoveIn(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Message (optional)</label>
                <textarea
                  rows={2}
                  value={bkMessage}
                  onChange={(e) => setBkMessage(e.target.value)}
                  placeholder="Sharing preference, budget, anything else..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>
              <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
                Demo booking request - no payment taken.
              </p>
              <div className="flex items-center justify-end gap-2 pt-1">
                <Button type="button" size="sm" variant="outline" onClick={() => setBookListing(null)} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-orange-600 hover:bg-orange-500 text-xs">
                  Send booking request
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}

      {/* Visit schedule modal */}
      {visitListing && (
        <Modal
          isOpen={!!visitListing}
          onClose={() => setVisitListing(null)}
          title={`Schedule a visit — ${visitListing.name}`}
          description="Pick a day and time slot. The PG manager will confirm your visit by phone."
        >
          {vsDone ? (
            <div className="text-center space-y-3 py-4">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">Visit scheduled!</h3>
              <p className="text-xs text-slate-600 font-medium">
                Thanks, {vsName}. Your visit to {visitListing.name} is set for {vsDate} at {vsTime}. The manager will call {vsPhone} to confirm.
              </p>
              <Button size="sm" onClick={() => setVisitListing(null)} className="bg-orange-600 hover:bg-orange-500 text-xs">
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleVisitSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Your name</label>
                <input
                  required
                  value={vsName}
                  onChange={(e) => setVsName(e.target.value)}
                  placeholder="e.g. Neha Kapoor"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800">Phone</label>
                <input
                  required
                  type="tel"
                  value={vsPhone}
                  onChange={(e) => setVsPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800">Visit date</label>
                  <input
                    required
                    type="date"
                    value={vsDate}
                    onChange={(e) => setVsDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800">Time slot</label>
                  <select
                    value={vsTime}
                    onChange={(e) => setVsTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-950 focus:outline-none focus:border-orange-500"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <Button type="button" size="sm" variant="outline" onClick={() => setVisitListing(null)} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-orange-600 hover:bg-orange-500 text-xs">
                  Schedule visit
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}

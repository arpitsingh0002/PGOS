'use client';

import * as React from 'react';
import Link from 'next/link';
import { MapPin, BedDouble, ShieldCheck, Zap, ArrowRight, Search } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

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
  },
  {
    id: 'prop-2',
    name: 'Silicon Valley Residency',
    area: 'HSR Layout, Bengaluru',
    rent: 9000,
    sharing: 'Double / Triple',
    beds: '12 beds',
  },
  {
    id: 'prop-3',
    name: 'Cyber Nest Co-Living',
    area: 'DLF Phase 2, Gurugram',
    rent: 12000,
    sharing: 'Single / Double',
    beds: '14 beds',
  },
];

export default function DiscoverPage() {
  const [query, setQuery] = React.useState('');
  const filteredAreas = AREAS.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()));
  const filteredListings = LISTINGS.filter(
    (l) =>
      l.name.toLowerCase().includes(query.toLowerCase()) ||
      l.area.toLowerCase().includes(query.toLowerCase())
  );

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
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="success" className="text-[10px]">Verified</Badge>
                  <Badge variant="default" className="text-[10px]">Zero Brokerage</Badge>
                  <Badge variant="default" className="text-[10px]">1-Day Move-in</Badge>
                </div>
                <h3 className="text-base font-bold text-slate-900">{listing.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {listing.area}
                </p>
                <p className="text-xs text-slate-600 flex items-center gap-1">
                  <BedDouble className="h-3.5 w-3.5 text-orange-600" /> {listing.sharing} &bull; {listing.beds}
                </p>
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
              </Card>
            ))}
            {filteredListings.length === 0 && (
              <p className="text-sm text-slate-500 col-span-full">No listings match that search yet.</p>
            )}
          </div>
        </section>

        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Every listing is visited and verified by the PGOS team. Rents shown are starting prices for shared rooms.
          <Zap className="h-3.5 w-3.5 text-amber-600 ml-2" /> Demo data for the investor preview.
        </p>
      </main>
    </div>
  );
}

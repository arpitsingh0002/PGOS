'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

// The tenant app lives at /tenant/dashboard. This page exists so old
// /tenant-app links keep working: the server redirect in next.config.js
// handles it, and this client fallback covers any case where it does not.
export default function TenantAppPage() {
  const router = useRouter();
  React.useEffect(() => {
    router.replace('/tenant/dashboard');
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">Opening the Tenant App...</h1>
        <p className="text-sm text-slate-500">Taking you to your resident portal.</p>
        <Link href="/tenant/dashboard">
          <Button size="sm" className="bg-orange-600 hover:bg-orange-500 text-xs">
            Open Tenant Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}

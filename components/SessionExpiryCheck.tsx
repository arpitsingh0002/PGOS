'use client';

// Phase F — SessionExpiryCheck: 12-hour session expiry, client-side.
//
// Mount once in the root layout (see the wiring snippet in the Phase F
// report — app/layout.tsx is sibling-owned, so this file is NOT wired
// in yet). On mount, and every 60 seconds after, it checks
// lib/security isSessionValid(): if a session exists and its 12 hours
// are up, it clears the session and sends the user to /login with a
// "session expired" message.
//
// Back-compat: sessions stamped before this shipped have no timestamp
// and count as valid, so no live demo session is ever killed by this
// check until the login page stamps startSession() on sign-in.

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { clearSession, getSessionRole } from '@/lib/auth';
import { clearSessionStamp, isSessionValid } from '@/lib/security';

// Pages where an expired session must NOT force a redirect.
const PUBLIC_PATHS = ['/', '/login', '/signup', '/forgot-password', '/student-login'];

export function SessionExpiryCheck() {
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (PUBLIC_PATHS.some((p) => pathname === p || pathname?.startsWith(`${p}/`))) return;
    if (pathname?.startsWith('/tenant/login')) return;

    const check = () => {
      // No session at all: the route guard (middleware) owns that case.
      if (!getSessionRole()) return;
      if (isSessionValid()) return;
      clearSession();
      clearSessionStamp();
      router.replace('/login?error=session-expired');
    };

    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [pathname, router]);

  return null;
}

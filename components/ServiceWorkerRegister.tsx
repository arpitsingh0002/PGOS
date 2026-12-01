'use client';

import { useEffect } from 'react';

/** Registers the PGOS service worker once, only in the browser. Silent on failure. */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration is best-effort; the app works without it.
    });
  }, []);

  return null;
}

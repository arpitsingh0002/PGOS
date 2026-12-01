'use client';

import * as React from 'react';
import { X, Download, Share, MoreVertical } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISSED_KEY = 'pgos-install-dismissed';

/**
 * Install prompt for the PGOS PWA. Shows when the browser fires
 * beforeinstallprompt; otherwise offers manual "Add to Home Screen"
 * instructions. Dismissible, sits above the footer, never covers the hero.
 */
export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = React.useState(false);
  const [installed, setInstalled] = React.useState(false);
  const [isIOS, setIsIOS] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(display-mode: standalone)').matches) return; // already installed
    if (localStorage.getItem(DISMISSED_KEY) === '1') return;

    const ua = window.navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) && !('MSStream' in window);
    setIsIOS(ios);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => setInstalled(true);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    // No beforeinstallprompt (e.g. iOS Safari): show the manual hint after a short delay.
    const timer = window.setTimeout(() => {
      if (ios) setVisible(true);
    }, 4000);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {
      // storage unavailable — dismissal just lasts for this visit
    }
  };

  const install = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setDeferredPrompt(null);
    setVisible(false);
  };

  if (!visible || installed) return null;

  return (
    <div
      role="dialog"
      aria-label="Install PGOS app"
      className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:w-96 z-40 rounded-2xl border border-orange-200 bg-white shadow-xl shadow-orange-600/10 p-4"
    >
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 shrink-0 rounded-xl bg-orange-600 flex items-center justify-center shadow-md shadow-orange-600/25">
          <span className="text-white font-extrabold text-sm">PG</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">Install PGOS app</p>
          <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
            {deferredPrompt
              ? 'Add PGOS to your home screen for quick access to beds, rent and mess.'
              : isIOS
                ? 'Tap Share, then Add to Home Screen to install PGOS on your iPhone.'
                : 'Open your browser menu, then tap Add to Home Screen to install PGOS.'}
          </p>
          {isIOS && !deferredPrompt && (
            <p className="text-xs text-slate-500 leading-relaxed mt-1 flex items-center gap-1">
              <Share className="h-3.5 w-3.5 text-orange-600" /> Share &rarr; Add to Home Screen
            </p>
          )}
          {!isIOS && !deferredPrompt && (
            <p className="text-xs text-slate-500 leading-relaxed mt-1 flex items-center gap-1">
              <MoreVertical className="h-3.5 w-3.5 text-orange-600" /> Menu &rarr; Add to Home Screen
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install prompt"
          className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex gap-2 mt-3">
        {deferredPrompt ? (
          <button
            type="button"
            onClick={install}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white hover:bg-orange-500"
          >
            <Download className="h-3.5 w-3.5" /> Install
          </button>
        ) : (
          <span className="flex-1 rounded-lg bg-orange-50 border border-orange-200 px-3 py-2 text-xs font-semibold text-orange-700 text-center">
            Works offline once added
          </span>
        )}
        <button
          type="button"
          onClick={dismiss}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          Not now
        </button>
      </div>
    </div>
  );
}

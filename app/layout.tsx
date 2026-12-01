import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';
import { SessionExpiryCheck } from '@/components/SessionExpiryCheck';

const inter = Inter({ subsets: ['latin'] });

export const viewport: Viewport = {
  themeColor: '#EA580C',
};

export const metadata: Metadata = {
  title: 'PGOS — The Modern Operating System for PG & Hostel Operators',
  description: 'Enterprise multi-property PG, Hostel and Co-living management platform. Automate rent collection, bed allocations, per-building mess, complaints, and staff.',
  keywords: 'PG Management, Hostel Software, Co-living CRM, Rent Collection, Indian PG System, Hostel Bed Allocation',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'PGOS',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ServiceWorkerRegister />
        <SessionExpiryCheck />
        {children}
        <Toaster position="top-right" richColors theme="light" />
      </body>
    </html>
  );
}

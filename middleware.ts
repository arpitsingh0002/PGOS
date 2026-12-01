import { updateSession } from '@/lib/supabase/middleware';
import { NextResponse, type NextRequest } from 'next/server';

import type { SessionRole } from '@/lib/auth';

// ---------------------------------------------------------------------------
// Role-based route guard (Phase E, demo sessions only).
//
// The demo session role lives in the `pgos_role` cookie (set by
// lib/auth.ts `setSessionRole` on every login / demo login, cleared on
// logout). This guard is deliberately simple and deterministic so it can be
// tested with curl, not only in the browser.
//
// Rules:
//   Owner pages  — every route of the /(dashboard) group, i.e. first path
//                  segment in OWNER_SEGMENTS. No role cookie -> /login.
//                  Tenant role -> /login?role=tenant&error=owner-only.
//   Tenant pages — /tenant-app (which next.config.js 307-redirects to
//                  /tenant/dashboard) and every /tenant/* route except the
//                  /tenant/login page itself. No role cookie -> /login.
//                  Owner role -> /login?role=owner&error=tenant-only.
//   Public       — /, /discover, /pricing, /terms, /privacy, /pg/*, /login,
//                  /signup, /forgot-password, /student-login, /student/login,
//                  /tenant/login, /manifest.webmanifest, /sw.js, /api/*,
//                  /_next/* and /icons/* stay open.
//   /login itself is NEVER guarded, and no redirect ever points at a
//   guarded route, so the guard cannot redirect-loop.
// ---------------------------------------------------------------------------

const OWNER_SEGMENTS = new Set([
  'dashboard',
  'properties',
  'payments',
  'mess',
  'staff',
  'tasks',
  'complaints',
  'manager',
  'analytics',
  'finance',
  'inventory',
  'notices',
  'tenants',
  // Also in the /(dashboard) group, guarded the same way:
  'expenses',
  'reminders',
  'settings',
  'audit-log',
]);

function firstSegment(pathname: string): string {
  return pathname.split('/').filter(Boolean)[0] ?? '';
}

function isOwnerPath(pathname: string): boolean {
  return OWNER_SEGMENTS.has(firstSegment(pathname));
}

function isTenantPath(pathname: string): boolean {
  if (pathname === '/tenant/login') return false; // tenant login page is public
  return pathname === '/tenant-app' || firstSegment(pathname) === 'tenant';
}

function loginRedirect(request: NextRequest, role: SessionRole | null, error?: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  if (role) url.searchParams.set('role', role);
  if (error) url.searchParams.set('error', error);
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rawRole = request.cookies.get('pgos_role')?.value;
  const role: SessionRole | null = rawRole === 'owner' || rawRole === 'tenant' ? rawRole : null;

  if (isOwnerPath(pathname)) {
    if (!role) return loginRedirect(request, 'owner');
    if (role === 'tenant') return loginRedirect(request, 'tenant', 'owner-only');
    // Owner role: allowed through to the owner area.
  } else if (isTenantPath(pathname)) {
    if (!role) return loginRedirect(request, 'tenant');
    if (role === 'owner') return loginRedirect(request, 'owner', 'tenant-only');
    // Tenant role: allowed through to the tenant area.
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files with extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

// Phase F security helpers — light, dependency-free, demo-grade.
//
// What this file is: password hashing (SHA-256 via WebCrypto), session
// expiry (12 hours), and login rate limiting (15-minute lock after 5
// failed attempts), all persisted in localStorage. No new backend, no
// paid service, no new dependency.
//
// What this file is NOT: real authentication. The app's real auth path
// is Supabase Auth — app/(auth)/login/page.tsx already calls
// supabase.auth.signInWithPassword() when Supabase is configured, and
// lib/auth.ts carries the demo role session. The helpers here harden the
// demo path only. Before real users exist: enable Supabase Auth
// (email + RLS, see supabase/rls-policies.sql), move password checks
// server-side, and replace SHA-256 with bcrypt/argon2. Demo passwords
// below are the prefilled demo logins from the login page, stored as
// hashes only — never store or compare plain-text passwords.
//
// OTP / 2FA: deliberately NOT built. Real SMS OTP needs a paid provider,
// so it is skipped per scope (free-only, no bloat). No stub, no fake OTP.

import * as React from 'react';

// ---------------------------------------------------------------------
// Password hashing (SHA-256, WebCrypto)
// ---------------------------------------------------------------------

// Fixed demo salt. A per-user random salt + server-side bcrypt/argon2 is
// the real fix; a static salt only stops plain-text storage in the demo.
const DEMO_SALT = 'pgos-demo-salt:v1:';

/** SHA-256 hex of salt + password. Async because WebCrypto is async. */
export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`${DEMO_SALT}${password}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Compare a plain password against a stored hash. Never store plain text. */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const computed = await hashPassword(password);
  if (computed.length !== hash.length) return false;
  let diff = 0;
  for (let i = 0; i < computed.length; i++) {
    diff |= computed.charCodeAt(i) ^ hash.charCodeAt(i);
  }
  return diff === 0;
}

// ---------------------------------------------------------------------
// Seeded demo credentials (hashes only — demo-only)
// ---------------------------------------------------------------------

export interface DemoCredential {
  email: string;
  role: 'owner' | 'tenant';
  /** SHA-256 hex of DEMO_SALT + the login page's prefilled demo password. */
  passwordHash: string;
}

// Demo-only accounts. Passwords are the ones prefilled on the login page
// (owner@pgos.com / Password@123456, aarav.sharma@college.edu /
// Student@1234). These exist so the demo login can be checked locally
// without a backend. Real Supabase Auth replaces this entirely.
export const DEMO_CREDENTIALS: DemoCredential[] = [
  {
    email: 'owner@pgos.com',
    role: 'owner',
    passwordHash:
      '7dc29329f3643dc35286fb50ceaf3c5f1d27acdbb5622f73b732f0bf47666a65',
  },
  {
    email: 'aarav.sharma@college.edu',
    role: 'tenant',
    passwordHash:
      'fd5eb7f995b09fe8be47e71961e3fe896b8acc52ac9a173d390fb6210b83b5ca',
  },
];

/** Check demo credentials locally. Returns the role, or null on mismatch. */
export async function verifyDemoCredential(
  email: string,
  password: string
): Promise<'owner' | 'tenant' | null> {
  const record = DEMO_CREDENTIALS.find(
    (c) => c.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!record) return null;
  const ok = await verifyPassword(password, record.passwordHash);
  return ok ? record.role : null;
}

// ---------------------------------------------------------------------
// Session expiry — 12 hours
// ---------------------------------------------------------------------

export const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const SESSION_ISSUED_KEY = 'pgos_session_issued_at';

/** Stamp the session start. Call on every successful login / demo login. */
export function startSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSION_ISSUED_KEY, String(Date.now()));
  } catch {
    // Storage blocked: session still works, expiry just can't be enforced.
  }
}

/** Epoch ms the session started, or null if never stamped. */
export function getSessionIssuedAt(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_ISSUED_KEY);
    const ms = raw ? Number(raw) : NaN;
    return Number.isFinite(ms) && ms > 0 ? ms : null;
  } catch {
    return null;
  }
}

/** Epoch ms the session expires, or null if never stamped. */
export function getSessionExpiresAt(): number | null {
  const issuedAt = getSessionIssuedAt();
  return issuedAt === null ? null : issuedAt + SESSION_TTL_MS;
}

/**
 * True while the session is usable. Sessions stamped before this shipped
 * have no timestamp and are treated as valid (back-compat: never lock a
 * live demo session out for a stamp it never got). Once stamped, the
 * session is valid for 12 hours.
 */
export function isSessionValid(now: number = Date.now()): boolean {
  const issuedAt = getSessionIssuedAt();
  if (issuedAt === null) return true;
  return now < issuedAt + SESSION_TTL_MS;
}

/** Whole minutes left in the session, or null if never stamped. */
export function getSessionRemainingMinutes(now: number = Date.now()): number | null {
  const expiresAt = getSessionExpiresAt();
  if (expiresAt === null) return null;
  return Math.max(0, Math.floor((expiresAt - now) / 60000));
}

/** Clear the session stamp (call on logout, next to lib/auth clearSession). */
export function clearSessionStamp(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_ISSUED_KEY);
  } catch {
    // Ignore.
  }
}

// ---------------------------------------------------------------------
// Login rate limiting — 15-minute lock after 5 failed attempts
// ---------------------------------------------------------------------

export const MAX_FAILED_ATTEMPTS = 5;
export const LOGIN_LOCK_MS = 15 * 60 * 1000; // 15 minutes
export const LOGIN_ATTEMPTS_KEY = 'pgos_login_attempts';

interface LoginAttemptRecord {
  count: number;
  lockedUntil: number; // epoch ms, 0 = not locked
}

type LoginAttemptMap = Record<string, LoginAttemptRecord>;

function readAttempts(): LoginAttemptMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOGIN_ATTEMPTS_KEY);
    return raw ? (JSON.parse(raw) as LoginAttemptMap) : {};
  } catch {
    return {};
  }
}

function writeAttempts(map: LoginAttemptMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(map));
  } catch {
    // Storage blocked: lockout just can't persist.
  }
}

function attemptKey(email: string): string {
  return email.trim().toLowerCase();
}

/** Record one failed login for this email. Locks at 5 failures. */
export function recordFailedAttempt(email: string): LoginAttemptRecord {
  const map = readAttempts();
  const key = attemptKey(email);
  const prev = map[key] ?? { count: 0, lockedUntil: 0 };
  const now = Date.now();
  // A previous lock that has expired resets the counter.
  const count = prev.lockedUntil > 0 && prev.lockedUntil <= now ? 1 : prev.count + 1;
  const record: LoginAttemptRecord = {
    count,
    lockedUntil: count >= MAX_FAILED_ATTEMPTS ? now + LOGIN_LOCK_MS : 0,
  };
  map[key] = record;
  writeAttempts(map);
  return record;
}

/** True while this email is locked out. */
export function isLoginLocked(email: string, now: number = Date.now()): boolean {
  const record = readAttempts()[attemptKey(email)];
  return Boolean(record && record.lockedUntil > now);
}

/** Whole seconds left on the lockout, or 0 when not locked. */
export function getLockRemainingSeconds(email: string, now: number = Date.now()): number {
  const record = readAttempts()[attemptKey(email)];
  if (!record || record.lockedUntil <= now) return 0;
  return Math.ceil((record.lockedUntil - now) / 1000);
}

/** Clear the failure count (call on successful login). */
export function clearFailedAttempts(email: string): void {
  const map = readAttempts();
  delete map[attemptKey(email)];
  writeAttempts(map);
}

/**
 * React hook for the login form: live lockout state for one email.
 * Re-checks every second while locked so the countdown clears itself.
 */
export function useLoginLockout(email: string): {
  locked: boolean;
  remainingSeconds: number;
  refresh: () => void;
} {
  const [state, setState] = React.useState({ locked: false, remainingSeconds: 0 });

  const refresh = React.useCallback(() => {
    const now = Date.now();
    setState({
      locked: isLoginLocked(email, now),
      remainingSeconds: getLockRemainingSeconds(email, now),
    });
  }, [email]);

  React.useEffect(() => {
    refresh();
    if (!isLoginLocked(email)) return;
    const timer = window.setInterval(refresh, 1000);
    return () => window.clearInterval(timer);
  }, [email, refresh]);

  return { ...state, refresh };
}

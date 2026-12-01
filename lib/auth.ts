// Role-based demo session (Phase E).
//
// PGOS has no real auth backend yet. The demo logins store the chosen role
// in TWO places so both the browser UI and the server-side route guard
// (middleware.ts) see the same session:
//   - localStorage key `pgos_session_role` (client UI: nav, role indicator)
//   - cookie `pgos_role=owner|tenant` (middleware: route guarding, curl-testable)
// Logout clears both. Every login / demo-login / signup path must go through
// setSessionRole() / clearSession() here — do not invent a second mechanism.

export type SessionRole = 'owner' | 'tenant';

export const ROLE_COOKIE = 'pgos_role';
export const ROLE_STORAGE_KEY = 'pgos_session_role';

// Demo session lifetime: 7 days, then the user signs in again.
const COOKIE_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export const ROLE_HOME: Record<SessionRole, string> = {
  owner: '/dashboard',
  tenant: '/tenant/dashboard',
};

export function isValidRole(value: string | null | undefined): value is SessionRole {
  return value === 'owner' || value === 'tenant';
}

/** Store the role in localStorage AND in the `pgos_role` cookie. */
export function setSessionRole(role: SessionRole): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch {
    // Private mode / blocked storage: the cookie still carries the session.
  }
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
}

/** Read the role back from localStorage (client only, null during SSR). */
export function getSessionRole(): SessionRole | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = window.localStorage.getItem(ROLE_STORAGE_KEY);
    return isValidRole(value) ? value : null;
  } catch {
    return null;
  }
}

export function isOwner(): boolean {
  return getSessionRole() === 'owner';
}

export function isTenant(): boolean {
  return getSessionRole() === 'tenant';
}

/** Clear the role from localStorage AND expire the `pgos_role` cookie. */
export function clearSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ROLE_STORAGE_KEY);
  } catch {
    // Ignore storage errors on logout.
  }
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

/** Log out and send the user back to the role picker login page. */
export function logout(redirectTo = '/login'): void {
  clearSession();
  if (typeof window !== 'undefined') {
    window.location.href = redirectTo;
  }
}

import * as React from 'react';

/**
 * React hook for the stored role. Reads localStorage after mount (so the
 * first server render and the first client render match) and stays in sync
 * when another tab changes the session.
 */
export function useSessionRole(): SessionRole | null {
  const [role, setRole] = React.useState<SessionRole | null>(null);

  React.useEffect(() => {
    setRole(getSessionRole());
    const onStorage = (event: StorageEvent) => {
      if (event.key === ROLE_STORAGE_KEY) {
        setRole(isValidRole(event.newValue) ? event.newValue : null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return role;
}

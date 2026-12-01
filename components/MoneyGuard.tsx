'use client';

// Phase F — MoneyGuard: hide money numbers from staff views.
//
// Renders children only when the caller's role is allowed to see money
// (owner / manager by default). Staff and tenants see nothing (or the
// optional fallback). The role comes in as a PROP on purpose: this file
// must not import the sibling-owned auth module, so the page that uses
// it passes the role it already knows.
//
// Usage (in the page that owns the money UI — NOT this file):
//   <MoneyGuard role={role}>
//     <span>{formatINR(member.salary)}</span>
//   </MoneyGuard>
//
// Known leak, not yet wired (staff page is sibling-owned — see report):
//   app/(dashboard)/staff/page.tsx:156-157 shows every member's salary.

export type MoneyRole = 'owner' | 'manager' | 'staff' | 'tenant' | null | undefined;

interface MoneyGuardProps {
  role: MoneyRole;
  allowedRoles?: Array<'owner' | 'manager'>;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function MoneyGuard({
  role,
  allowedRoles = ['owner', 'manager'],
  fallback = null,
  children,
}: MoneyGuardProps) {
  if (!role || !allowedRoles.includes(role as 'owner' | 'manager')) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
}

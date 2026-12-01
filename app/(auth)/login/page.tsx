'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Mail, Lock, ArrowRight, Sparkles, Building2, GraduationCap, LogOut, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/db';
import {
  setSessionRole,
  getSessionRole,
  clearSession,
  type SessionRole,
} from '@/lib/auth';
import {
  startSession,
  clearSessionStamp,
  isLoginLocked,
  recordFailedAttempt,
  clearFailedAttempts,
  getLockRemainingSeconds,
  useLoginLockout,
} from '@/lib/security';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') === 'tenant' ? 'tenant' : 'owner';
  const errorParam = searchParams.get('error');

  const [role, setRole] = React.useState<SessionRole>(initialRole);
  const [email, setEmail] = React.useState('owner@pgos.com');
  const [password, setPassword] = React.useState('Password@123456');
  const [tenantId, setTenantId] = React.useState('aarav.sharma@college.edu');
  const [tenantPassword, setTenantPassword] = React.useState('Student@1234');
  const [isLoading, setIsLoading] = React.useState(false);
  const [storedRole, setStoredRole] = React.useState<SessionRole | null>(null);
  const { locked: ownerLocked, remainingSeconds: ownerLockSeconds } = useLoginLockout(email);

  React.useEffect(() => {
    setStoredRole(getSessionRole());
  }, []);

  React.useEffect(() => {
    setRole(searchParams.get('role') === 'tenant' ? 'tenant' : 'owner');
  }, [searchParams]);

  const handleLogout = () => {
    clearSession();
    clearSessionStamp();
    setStoredRole(null);
    toast.success('Logged out. Pick a portal to sign in again.');
  };

  // --- Owner portal: usable ONLY by the owner role -----------------------
  const handleOwnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoginLocked(email)) {
      toast.error(`Too many failed attempts. Try again in ${Math.ceil(getLockRemainingSeconds(email) / 60)} min.`);
      return;
    }
    setIsLoading(true);

    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          recordFailedAttempt(email);
          if (error.message.includes('Email not confirmed')) {
            toast.error('Email not confirmed in Supabase yet. Please check your inbox or use 1-Click Demo Access.');
          } else {
            toast.error(error.message || 'Invalid email or password.');
          }
          setIsLoading(false);
          return;
        }

        if (data?.user) {
          setSessionRole('owner');
          startSession();
          clearFailedAttempts(email);
          setStoredRole('owner');
          toast.success(`Welcome back, ${data.user.email}!`);
          router.push('/dashboard');
          return;
        }
      } catch (err: any) {
        toast.error(err.message || 'Error communicating with Supabase');
        setIsLoading(false);
        return;
      }
    }

    // Fallback simulation (demo mode — no real account needed)
    setTimeout(() => {
      setIsLoading(false);
      setSessionRole('owner');
      startSession();
      clearFailedAttempts(email);
      setStoredRole('owner');
      toast.success('Welcome back, Owner (Demo Mode)!');
      router.push('/dashboard');
    }, 400);
  };

  const handleOwnerDemo = () => {
    setSessionRole('owner');
    startSession();
    setStoredRole('owner');
    toast.success('Loaded Instant Demo Account!');
    router.push('/dashboard');
  };

  // --- Tenant portal: usable ONLY by the tenant role ----------------------
  // Demo mode: any tenant credentials sign the demo resident in as tenant.
  const handleTenantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSessionRole('tenant');
      startSession();
      setStoredRole('tenant');
      toast.success('Welcome back, Resident (Demo Mode)!');
      router.push('/tenant/dashboard');
    }, 400);
  };

  const handleTenantDemo = () => {
    setSessionRole('tenant');
    startSession();
    setStoredRole('tenant');
    toast.success('Loaded Instant Demo Resident!');
    router.push('/tenant/dashboard');
  };

  const errorMessage =
    errorParam === 'owner-only'
      ? 'That area is for owners only. You are signed in as a Tenant — sign in to the Owner Portal to continue.'
      : errorParam === 'tenant-only'
        ? 'That area is for residents only. You are signed in as an Owner — sign in to the Tenant Portal to continue.'
        : errorParam === 'session-expired'
          ? 'Your session expired after 12 hours. Please sign in again.'
          : null;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Card */}
        <div className="glass-card rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2 mb-4 group">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-600/30 group-hover:scale-105 transition-transform">
                <span className="text-slate-900 font-black text-xl">PG</span>
              </div>
              <span className="text-2xl font-bold tracking-tight text-slate-900">PGOS</span>
            </Link>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {role === 'owner' ? 'Owner Portal Login' : 'Tenant Portal Login'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {role === 'owner'
                ? 'Manage your properties, tenants, mess and rent in one place'
                : 'View your room, rent, mess menu and maintenance in one place'}
            </p>
          </div>

          {/* Logged-in indicator + logout */}
          {storedRole && (
            <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="text-xs font-semibold text-slate-700">
                Logged in as {storedRole === 'owner' ? 'Owner' : 'Tenant'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-500"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          )}

          {/* Wrong-portal notice from the route guard */}
          {errorMessage && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <p className="text-xs text-amber-800 leading-relaxed">{errorMessage}</p>
            </div>
          )}

          {/* Role picker: pick a portal first, then sign in */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 mb-6" role="tablist" aria-label="Choose your portal">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'owner'}
              onClick={() => setRole('owner')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition-colors ${
                role === 'owner' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Building2 className="h-4 w-4 text-orange-600" /> Owner
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'tenant'}
              onClick={() => setRole('tenant')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition-colors ${
                role === 'tenant' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <GraduationCap className="h-4 w-4 text-emerald-600" /> Tenant
            </button>
          </div>

          {role === 'owner' ? (
            <form onSubmit={handleOwnerSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-600">Password</label>
                  <Link href="/forgot-password" className="text-xs text-orange-600 hover:text-orange-600">
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <Button type="submit" disabled={isLoading || ownerLocked} className="w-full h-11 bg-orange-600 hover:bg-orange-500 text-sm font-semibold gap-2 mt-2 shadow-lg shadow-orange-600/25 disabled:opacity-60">
                {ownerLocked ? `Locked — try again in ${ownerLockSeconds}s` : isLoading ? 'Signing in...' : 'Sign In to Dashboard'}
                <ArrowRight className="h-4 w-4" />
              </Button>

              {/* Quick Demo Access Bar — owner demo only */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleOwnerDemo}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-100 border border-orange-500/30 text-xs font-semibold text-orange-600 flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-orange-600" />
                  1-Click Instant Demo Access (No password required)
                </button>
                <p className="text-center text-[11px] text-slate-500 mt-2">Demo mode — signs you in as Owner only.</p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleTenantSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600">Student ID or Registered Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-600">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={tenantPassword}
                    onChange={(e) => setTenantPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold gap-2 mt-2 shadow-lg shadow-emerald-600/25">
                {isLoading ? 'Signing in...' : 'Sign In to Resident Portal'}
                <ArrowRight className="h-4 w-4" />
              </Button>

              {/* Quick Demo Access Bar — tenant demo only */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleTenantDemo}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-100 border border-emerald-500/30 text-xs font-semibold text-emerald-600 flex items-center justify-center gap-2 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                  1-Click Instant Demo Access (No password required)
                </button>
                <p className="text-center text-[11px] text-slate-500 mt-2">Demo mode — signs you in as Tenant only.</p>
              </div>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-slate-200 text-center text-xs text-slate-500">
            {role === 'owner' ? (
              <>
                Don&apos;t have an owner account?{' '}
                <Link href="/signup" className="text-orange-600 hover:text-orange-600 font-semibold">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Prefer mobile OTP or the full student portal?{' '}
                <Link href="/tenant/login" className="text-emerald-600 hover:text-emerald-500 font-semibold">
                  Mobile OTP
                </Link>
                {' '}or{' '}
                <Link href="/student-login" className="text-emerald-600 hover:text-emerald-500 font-semibold">
                  Student Portal
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Cross-portal links */}
        <div className="text-center mt-6 flex flex-col items-center gap-2">
          {role === 'owner' ? (
            <Link href="/login?role=tenant" className="text-xs text-orange-600 hover:text-orange-600 font-medium inline-flex items-center gap-1.5 transition-colors">
              🎓 Are you a student or resident? Open Tenant Portal &rarr;
            </Link>
          ) : (
            <Link href="/login?role=owner" className="text-xs text-orange-600 hover:text-orange-600 font-medium inline-flex items-center gap-1.5 transition-colors">
              Are you a PG Owner? Open Owner Portal &rarr;
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <p className="text-sm text-slate-500">Loading login...</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

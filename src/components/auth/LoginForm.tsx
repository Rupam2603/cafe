'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User, Shield, Coffee } from 'lucide-react';
import { AuraFooter } from '@/components/aura/aura-footer';

type Role = 'admin' | 'staff' | 'customer';

/** Warm cafe interior backdrop (shared by the login + register design). */
const CAFE_BG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD1D_P1LyjoGqbclZGYEllqKtibNbPDmHZuYre43Yy7n4kWzHiXaPHcBWqYBUeVLHn9PA9CPMDi1W-Ll70HJ3DwT00PMZlcB9AvxctdHXONQxPzRb0XLM-3UFBDDD-_vaQI_LCGwV_adFa66QJYUQppuE6QB26a7lNwxIqmfEiX7YiKXYHVSyfELw5OU3eAm7Izp67DZ5-WipN2iS7uoaJrztZvF4134va8Vd7fmleMItAKeNefUk7j_g';

interface LoginFormProps {
  defaultRole?: Role;
}

export default function LoginForm({ defaultRole = 'admin' }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const error = searchParams.get('error');

  const [role, setRole] = useState<Role>(defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        role,
        redirect: false,
      });

      if (result?.error) {
        setFormError('Invalid email or password');
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setFormError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const roleLabels: Record<Role, { label: string; icon: React.ReactNode; description: string }> = {
    customer: {
      label: 'Customer',
      icon: <Coffee className="w-5 h-5" />,
      description: 'Order online, earn Aura Points, track orders',
    },
    admin: {
      label: 'Admin',
      icon: <Shield className="w-5 h-5" />,
      description: 'Manage menu, orders, inventory, staff',
    },
    staff: {
      label: 'Staff',
      icon: <User className="w-5 h-5" />,
      description: 'Process orders, manage reservations',
    },
  };

  return (
    <div className="aura-home relative flex min-h-screen flex-col bg-[#fcf9f4] text-[#1c1c19]">
      {/* Full-bleed cafe background + overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${CAFE_BG})` }}
        />
        <div className="absolute inset-0 bg-[#4b3621]/25 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#fcf9f4]/30 via-transparent to-[#fcf9f4]/50" />
      </div>

      {/* Back to home */}
      <button
        type="button"
        onClick={goBack}
        aria-label="Go back to home"
        className="absolute left-5 top-5 z-20 inline-flex items-center gap-2 rounded-full border border-[rgba(252,249,244,0.6)] bg-[rgba(252,249,244,0.85)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#33210d] shadow-[0_10px_30px_-10px_rgba(75,54,33,0.2)] backdrop-blur-[8px] transition hover:bg-[#f6f3ee] active:scale-95"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      {/* Centered auth card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-md">
          <div className="rounded-xl border border-[rgba(252,249,244,0.5)] bg-[rgba(252,249,244,0.9)] p-8 shadow-[0_20px_60px_rgba(75,54,33,0.28)] backdrop-blur-[12px]">
            <div className="mb-8 text-center">
              <Link href="/" className="aura-display mb-3 inline-block text-3xl font-bold tracking-tight text-[#33210d]">
                Aura Cafe
              </Link>
              <h1 className="text-2xl font-semibold text-[#1c1c19]">Welcome back</h1>
              <p className="mt-1 text-sm text-[#4e453d]">
                Sign in to your account
              </p>
            </div>

            {/* Role tabs */}
            <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-lg bg-[#f6f3ee] p-1.5">
              {(['customer', 'admin', 'staff'] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.05em] transition-all ${
                    role === r
                      ? 'bg-[#4b3621] text-[#efe0cd] shadow-sm'
                      : 'text-[#4e453d] hover:text-[#33210d]'
                  }`}
                >
                  {roleLabels[r].icon}
                  <span>{roleLabels[r].label}</span>
                </button>
              ))}
            </div>

            {(error || formError) && (
              <div className="mb-4 rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] p-3 text-sm text-[#8a1a1a]">
                {error === 'CredentialsSignin'
                  ? 'Invalid email or password'
                  : formError || 'Authentication failed. Please try again.'}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#4e453d]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a7065]" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] py-3 pl-11 pr-4 text-[#1c1c19] placeholder:text-[#7a7065] transition focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                    placeholder="you@example.com"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[#4e453d]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a7065]" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] py-3 pl-11 pr-12 text-[#1c1c19] placeholder:text-[#7a7065] transition focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                    placeholder="••••••••"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7a7065] hover:text-[#33210d]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 rounded border-[#d2c4ba] accent-[#4b3621]" />
                  <span className="text-sm text-[#4e453d]">Remember me</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-[#4b3621] hover:underline"
                >
                  Forgot?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4b3621] px-6 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#efe0cd] transition hover:bg-[#33210d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-[#4e453d]">
                New to Aura?{' '}
                <Link href="/register" className="font-semibold text-[#4b3621] hover:underline">
                  Create an account
                </Link>
              </p>
            </div>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 rounded-xl border border-[rgba(252,249,244,0.6)] bg-[rgba(246,243,238,0.85)] p-4 text-sm text-[#4e453d] backdrop-blur-[8px]">
            <p className="mb-2 font-semibold text-[#33210d]">Demo Credentials:</p>
            <div className="space-y-1 font-mono text-xs">
              <p><strong>Admin:</strong> admin@aura.cafe / password123</p>
              <p><strong>Staff:</strong> staff@aura.cafe / password123</p>
              <p><strong>Customer:</strong> customer@aura.cafe / password123</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <AuraFooter />
      </div>
    </div>
  );
}
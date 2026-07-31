'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User, CheckCircle2, Coffee, ChevronDown } from 'lucide-react';
import { AuraFooter } from '@/components/aura/aura-footer';

interface RegisterFormProps {
  defaultRole?: 'admin' | 'staff' | 'customer';
}

/** Warm cafe interior backdrop (shared by the login + register design). */
const CAFE_BG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD1D_P1LyjoGqbclZGYEllqKtibNbPDmHZuYre43Yy7n4kWzHiXaPHcBWqYBUeVLHn9PA9CPMDi1W-Ll70HJ3DwT00PMZlcB9AvxctdHXONQxPzRb0XLM-3UFBDDD-_vaQI_LCGwV_adFa66QJYUQppuE6QB26a7lNwxIqmfEiX7YiKXYHVSyfELw5OU3eAm7Izp67DZ5-WipN2iS7uoaJrztZvF4134va8Vd7fmleMItAKeNefUk7j_g';

export default function RegisterForm({ defaultRole = 'customer' }: RegisterFormProps) {
  const router = useRouter();
  const [role, setRole] = useState<'admin' | 'staff' | 'customer'>(defaultRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [favoriteBrew, setFavoriteBrew] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Registration failed');
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/login?callbackUrl=${encodeURIComponent('/')}`);
      }, 2000);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const roleLabels: Record<'admin' | 'staff' | 'customer', { label: string; icon: React.ReactNode; description: string }> = {
    customer: {
      label: 'Customer',
      icon: <Coffee className="w-5 h-5" />,
      description: 'Order online, earn Aura Points, track orders',
    },
    admin: {
      label: 'Admin',
      icon: <CheckCircle2 className="w-5 h-5" />,
      description: 'Manage menu, orders, inventory, staff',
    },
    staff: {
      label: 'Staff',
      icon: <User className="w-5 h-5" />,
      description: 'Process orders, manage reservations',
    },
  };

  if (success) {
    return (
      <div className="aura-home relative flex min-h-screen flex-col bg-[#fcf9f4] text-[#1c1c19]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${CAFE_BG})` }}
          />
          <div className="absolute inset-0 bg-[#4b3621]/25 mix-blend-multiply" />
        </div>
        <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-16">
          <div className="w-full max-w-md rounded-xl border border-[rgba(252,249,244,0.5)] bg-[rgba(252,249,244,0.9)] p-8 text-center shadow-[0_20px_60px_rgba(75,54,33,0.28)] backdrop-blur-[12px]">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#d5e9bf]">
              <CheckCircle2 className="h-8 w-8 text-[#1a290d]" />
            </div>
            <h1 className="aura-display text-2xl font-bold text-[#1c1c19]">Account Created!</h1>
            <p className="mb-6 mt-2 text-[#4e453d]">Welcome to the Aura community. Redirecting to login...</p>
            <Link href="/login" className="text-sm font-semibold text-[#4b3621] hover:underline">
              Go to Login
            </Link>
          </div>
        </main>
        <div className="relative z-10">
          <AuraFooter />
        </div>
      </div>
    );
  }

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

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-md">
          {/* Role Selector */}
        <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-lg bg-[#f6f3ee] p-1.5">
          {(['customer', 'admin', 'staff'] as const).map((r) => (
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

        {/* Register Card */}
        <div className="rounded-xl border border-[rgba(252,249,244,0.5)] bg-[rgba(252,249,244,0.9)] p-8 shadow-[0_20px_60px_rgba(75,54,33,0.28)] backdrop-blur-[12px]">
          <div className="text-center mb-8">
            <Link href="/" className="aura-display mb-3 inline-block text-3xl font-bold tracking-tight text-[#33210d]">
              Aura Cafe
            </Link>
            <h1 className="text-2xl font-semibold text-[#1c1c19]">Join our community</h1>
            <p className="mt-1 text-sm text-[#4e453d]">
              Exclusive brews, Aura Points, and members-only perks
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] p-3 text-sm text-[#8a1a1a]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-[#4e453d]">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a7065]" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] py-3 pl-11 pr-4 text-[#1c1c19] placeholder:text-[#7a7065] transition focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  placeholder="John Doe"
                  disabled={isLoading}
                />
              </div>
            </div>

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

            {/* Favorite Brew */}
            <div>
              <label htmlFor="favoriteBrew" className="mb-1.5 block text-sm font-medium text-[#4e453d]">
                Favorite Brew
              </label>
              <div className="relative">
                <select
                  id="favoriteBrew"
                  name="favoriteBrew"
                  value={favoriteBrew}
                  onChange={(e) => setFavoriteBrew(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] py-3 pl-4 pr-10 text-[#1c1c19] transition focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  disabled={isLoading}
                >
                  <option value="">Select your go-to brew</option>
                  <option>Espresso</option>
                  <option>Pour Over</option>
                  <option>Cold Brew</option>
                  <option>Latte</option>
                  <option>Cappuccino</option>
                  <option>Artisanal Tea</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a7065]" />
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
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] py-3 pl-11 pr-12 text-[#1c1c19] placeholder:text-[#7a7065] transition focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  placeholder="••••••••"
                  disabled={isLoading}
                  minLength={6}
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

            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[#4e453d]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a7065]" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#d2c4ba] bg-[#f6f3ee] py-3 pl-11 pr-4 text-[#1c1c19] placeholder:text-[#7a7065] transition focus:border-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]/20"
                  placeholder="••••••••"
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4b3621] px-6 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#efe0cd] transition hover:bg-[#33210d] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Joining...
                </>
              ) : (
                'Join the Community'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#4e453d]">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-[#4b3621] hover:underline">
                Sign in
              </Link>
            </p>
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
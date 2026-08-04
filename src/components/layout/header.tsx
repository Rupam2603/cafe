'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { ShoppingBag, Calendar, Coffee, ShieldCheck, Menu, X, ChevronRight, User, LogOut, ChevronDown } from 'lucide-react';
import { useCart } from '../providers/cart-provider';
import { useRole } from '../providers/role-provider';
import { useI18n, LanguageToggle } from '@/lib/i18n';

export function Header() {
  const pathname = usePathname();
  const { items, setIsCartOpen } = useCart();
  const { role, toggleRole } = useRole();
  const { data: session, status } = useSession();
  const { t } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const isAdminPath = pathname.startsWith('/admin');

  const navLinks = [
    { key: 'nav.home' as const, href: '/' },
    { key: 'nav.menu' as const, href: '/menu' },
    { key: 'nav.about' as const, href: '/about' },
    { key: 'nav.gallery' as const, href: '/gallery' },
    { key: 'nav.reservations' as const, href: '/reservations' },
    { key: 'nav.contact' as const, href: '/contact' },
  ];

  const customerLinks = [
    { name: 'My Orders', href: '/orders' },
    { name: 'Loyalty Rewards', href: '/loyalty' },
    { name: 'Gift Cards', href: '/gift-cards' },
  ];

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
    setUserMenuOpen(false);
  };

  return (
    <>

      <header className="sticky top-0 z-40 w-full border-b border-[#e8e4dd] bg-[#fcf9f4]/90 backdrop-blur-md transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4b3621] text-[#efe0cd] shadow-md transition-transform duration-300 group-hover:scale-105">
              <Coffee className="h-6 w-6 stroke-[2]" />
            </div>
            <div className="min-w-0">
              <span className="aura-display block text-xl font-bold tracking-tight text-[#33210d] transition-colors sm:text-2xl">
                Aura Cafe
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.35em] text-[#675d4e]">
                Artisan Roastery
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {!isAdminPath && (
            <nav className="hidden md:flex items-center gap-6 lg:gap-8">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative py-1 text-sm font-semibold uppercase tracking-[0.06em] transition-colors ${
                      isActive
                        ? 'text-[#33210d] underline underline-offset-8'
                        : 'text-[#4e453d] hover:text-[#33210d]'
                    }`}
                  >
                    {t(link.key)}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            <LanguageToggle className="hidden md:inline-flex" />
            {role === 'admin' ? (
              <Link
                href="/admin"
                className="flex items-center gap-2 rounded-lg bg-[#4b3621] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] shadow-sm transition hover:bg-[#33210d] active:scale-95"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/reservations"
                  className="hidden items-center gap-2 rounded-lg bg-[#4b3621] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] shadow-sm transition hover:bg-[#33210d] active:scale-95 lg:flex"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Reserve Table</span>
                </Link>

                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#33210d] transition hover:bg-[#efe0cd]"
                  aria-label="Open Cart"
                >
                  <ShoppingBag className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#4b3621] text-[10px] font-bold text-[#efe0cd] shadow-md">
                      {cartCount}
                    </span>
                  )}
                </button>

                {/* User Menu / Login Button */}
                <div className="relative">
                  {status === 'loading' ? (
                    <div className="h-10 w-10 animate-pulse rounded-full bg-[#e5e2dd]" />
                  ) : session ? (
                    <div className="relative">
                      <button
                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                        className="flex h-10 items-center gap-1.5 rounded-full px-2.5 text-[#33210d] transition hover:bg-[#efe0cd]"
                        aria-label="User Menu"
                        aria-expanded={userMenuOpen}
                      >
                        <User className="w-5 h-5" />
                        <ChevronDown className={`w-4 h-4 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {userMenuOpen && (
                        <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] py-2 shadow-lg animate-fade-in">
                          <div className="border-b border-[#e8e4dd] px-4 py-3">
                            <p className="text-sm font-semibold text-[#33210d]">{session.user?.name || 'User'}</p>
                            <p className="text-xs capitalize text-[#4e453d]">{session.user?.role || 'customer'}</p>
                            <p className="mt-1 text-xs text-[#4e453d]">{session.user?.email}</p>
                          </div>
                          <Link
                            href="/profile"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#4e453d] hover:bg-[#f6f3ee]"
                          >
                            <User className="h-5 w-5" />
                            <span>My Profile</span>
                          </Link>
                          <Link
                            href="/orders"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#4e453d] hover:bg-[#f6f3ee]"
                          >
                            <ShoppingBag className="h-5 w-5" />
                            <span>My Orders</span>
                          </Link>
                          <Link
                            href="/loyalty"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#4e453d] hover:bg-[#f6f3ee]"
                          >
                            <Coffee className="h-5 w-5" />
                            <span>Loyalty Rewards</span>
                          </Link>
                          {['admin', 'staff'].includes(session.user?.role || '') && (
                            <Link
                              href="/admin"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#4b3621] hover:bg-[#efe0cd]"
                            >
                              <ShieldCheck className="h-5 w-5" />
                              <span>Admin Dashboard</span>
                            </Link>
                          )}
                          <hr className="my-2 border-[#e8e4dd]" />
                          <button
                            onClick={handleSignOut}
                            className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-[#ba1a1a] hover:bg-[#ffdad6]"
                          >
                            <LogOut className="h-5 w-5" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      href="/login"
                      className="hidden items-center gap-2 rounded-lg bg-[#4b3621] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] shadow-sm transition hover:bg-[#33210d] active:scale-95 sm:flex"
                    >
                      <User className="h-4 w-4" />
                      <span>Sign In</span>
                    </Link>
                  )}
                </div>

                {/* Mobile Profile Link (fallback for mobile) */}
                <Link
                  href="/profile"
                  className="hidden h-10 w-10 items-center justify-center rounded-full text-[#33210d] transition hover:bg-[#efe0cd] sm:flex"
                  title="Customer Profile & Loyalty"
                >
                  <User className="h-5 w-5" />
                </Link>
              </>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#33210d] transition hover:bg-[#efe0cd] md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="space-y-3 border-t border-[#e8e4dd] bg-[#fcf9f4] px-4 pb-6 pt-3 md:hidden">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 text-base font-medium transition ${
                    pathname === link.href
                      ? 'bg-[#efe0cd] font-semibold text-[#33210d]'
                      : 'text-[#4e453d] hover:bg-[#f6f3ee]'
                  }`}
                >
                  {t(link.key)}
                </Link>
              ))}
            </div>

            <div className="space-y-2 border-t border-[#e8e4dd] pt-3">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#7a7065]">Customer Portal</p>
              {customerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-[#4e453d] hover:bg-[#f6f3ee]"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Mobile User Menu */}
            {status === 'loading' ? (
              <div className="h-12 animate-pulse rounded-xl bg-[#e5e2dd]" />
            ) : session ? (
              <div className="space-y-2 border-t border-[#e8e4dd] pt-3">
                <div className="rounded-xl bg-[#efe0cd]/60 px-3 py-2">
                  <p className="text-sm font-semibold text-[#33210d]">{session.user?.name || 'User'}</p>
                  <p className="text-xs capitalize text-[#4e453d]">{session.user?.role || 'customer'}</p>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-[#4e453d] hover:bg-[#f6f3ee]"
                >
                  My Profile
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-[#4e453d] hover:bg-[#f6f3ee]"
                >
                  My Orders
                </Link>
                {['admin', 'staff'].includes(session.user?.role || '') && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-[#4b3621] hover:bg-[#efe0cd]"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#ba1a1a] hover:bg-[#ffdad6]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4b3621] px-6 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] shadow transition hover:bg-[#33210d]"
                >
                  <User className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
              </div>
            )}

            <div className="pt-2">
              <Link
                href="/reservations"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4b3621] px-6 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] shadow transition hover:bg-[#33210d]"
              >
                <Calendar className="h-4 w-4" />
                <span>Reserve a Table</span>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

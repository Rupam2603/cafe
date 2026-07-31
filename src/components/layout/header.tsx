'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { ShoppingBag, Calendar, Coffee, ShieldCheck, Menu, X, ChevronRight, User, LogOut, ChevronDown } from 'lucide-react';
import { useCart } from '../providers/cart-provider';
import { useRole } from '../providers/role-provider';

export function Header() {
  const pathname = usePathname();
  const { items, setIsCartOpen } = useCart();
  const { role, toggleRole } = useRole();
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const isAdminPath = pathname.startsWith('/admin');

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/menu' },
    { name: 'Story & Craft', href: '/about' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'Reservations', href: '/reservations' },
    { name: 'Contact', href: '/contact' },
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

      <header className="sticky top-0 z-40 w-full glass-panel transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-stone-900 shadow-md group-hover:scale-105 transition-transform duration-300">
              <Coffee className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <span className="block font-serif text-xl sm:text-2xl font-black tracking-[0.2em] text-amber-700 dark:text-amber-300 group-hover:text-amber-600 transition-colors">
                AURA
              </span>
              <span className="block text-[10px] uppercase tracking-[0.35em] text-stone-700 dark:text-stone-200 font-semibold">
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
                    className={`text-sm font-medium transition-colors hover:text-amber-600 relative py-1 ${
                      isActive
                        ? 'text-amber-600 dark:text-amber-400 font-semibold'
                        : 'text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-500 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            {role === 'admin' ? (
              <Link
                href="/admin"
                className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-sm"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/reservations"
                  className="hidden lg:flex items-center gap-2 bg-stone-900 hover:bg-stone-800 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 text-white dark:text-amber-300 text-xs font-semibold px-4 py-2.5 rounded-xl border border-stone-800 dark:border-amber-500/30 transition shadow-sm"
                >
                  <Calendar className="w-4 h-4 text-amber-400" />
                  <span>Reserve Table</span>
                </Link>

                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-amber-100 transition"
                  aria-label="Open Cart"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 text-stone-950 font-bold text-[11px] flex items-center justify-center shadow-md animate-bounce">
                      {cartCount}
                    </span>
                  )}
                </button>

                {/* User Menu / Login Button */}
                <div className="relative">
                  {status === 'loading' ? (
                    <div className="w-10 h-10 rounded-xl bg-stone-200 dark:bg-stone-800 animate-pulse" />
                  ) : session ? (
                    <div className="relative">
                      <button
                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-amber-100 transition"
                        aria-label="User Menu"
                        aria-expanded={userMenuOpen}
                      >
                        <User className="w-5 h-5" />
                        <ChevronDown className={`w-4 h-4 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {userMenuOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-stone-900 rounded-xl shadow-lg border border-stone-200 dark:border-stone-800 py-2 z-50 animate-fade-in">
                          <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800">
                            <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">{session.user?.name || 'User'}</p>
                            <p className="text-xs text-stone-500 dark:text-stone-400 capitalize">{session.user?.role || 'customer'}</p>
                            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">{session.user?.email}</p>
                          </div>
                          <Link
                            href="/profile"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                          >
                            <User className="w-5 h-5" />
                            <span>My Profile</span>
                          </Link>
                          <Link
                            href="/orders"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                          >
                            <ShoppingBag className="w-5 h-5" />
                            <span>My Orders</span>
                          </Link>
                          <Link
                            href="/loyalty"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                          >
                            <Coffee className="w-5 h-5" />
                            <span>Loyalty Rewards</span>
                          </Link>
                          {['admin', 'staff'].includes(session.user?.role || '') && (
                            <Link
                              href="/admin"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-amber-600 dark:text-amber-400 hover:bg-amber-50/10 dark:hover:bg-amber-900/20 font-medium"
                            >
                              <ShieldCheck className="w-5 h-5" />
                              <span>Admin Dashboard</span>
                            </Link>
                          )}
                          <hr className="my-2 border-stone-200 dark:border-stone-800" />
                          <button
                            onClick={handleSignOut}
                            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <LogOut className="w-5 h-5" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      href="/login"
                      className="hidden sm:flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-sm"
                    >
                      <User className="w-4 h-4" />
                      <span>Sign In</span>
                    </Link>
                  )}
                </div>

                {/* Mobile Profile Link (fallback for mobile) */}
                <Link
                  href="/profile"
                  className="hidden sm:flex items-center justify-center p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-amber-100 transition"
                  title="Customer Profile & Loyalty"
                >
                  <User className="w-5 h-5" />
                </Link>
              </>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800 transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 px-4 pt-3 pb-6 space-y-3">
            <div className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg text-base font-medium transition ${
                    pathname === link.href
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
              <p className="px-3 text-xs font-semibold text-stone-400 uppercase tracking-wider">Customer Portal</p>
              {customerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-stone-600 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-stone-800"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Mobile User Menu */}
            {status === 'loading' ? (
              <div className="h-12 bg-stone-200 dark:bg-stone-800 animate-pulse rounded-xl" />
            ) : session ? (
              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
                <div className="px-3 py-2 bg-amber-50/50 dark:bg-amber-900/20 rounded-xl">
                  <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">{session.user?.name || 'User'}</p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 capitalize">{session.user?.role || 'customer'}</p>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-stone-600 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-stone-800"
                >
                  My Profile
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-stone-600 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-stone-800"
                >
                  My Orders
                </Link>
                {['admin', 'staff'].includes(session.user?.role || '') && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm text-amber-600 dark:text-amber-400 font-medium hover:bg-amber-50/10 dark:hover:bg-amber-900/20"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-xl transition shadow"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
              </div>
            )}

            <div className="pt-2">
              <Link
                href="/reservations"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-xl transition shadow"
              >
                <Calendar className="w-4 h-4" />
                <span>Reserve a Table</span>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

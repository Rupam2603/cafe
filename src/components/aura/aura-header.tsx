'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, Menu, X, Coffee } from 'lucide-react';
import { useCart } from '@/components/providers/cart-provider';
import { useI18n, LanguageToggle } from '@/lib/i18n';

const NAV = [
  { key: 'nav.home' as const, href: '/' },
  { key: 'nav.menu' as const, href: '/menu' },
  { key: 'nav.about' as const, href: '/about' },
  { key: 'nav.gallery' as const, href: '/gallery' },
  { key: 'nav.reservations' as const, href: '/reservations' },
  { key: 'nav.contact' as const, href: '/contact' },
];

/**
 * Shared light sticky header from the "Aura Cafe — Brewing Moments" design.
 * Uses the site's real routes + cart drawer for full functionality.
 */
export function AuraHeader() {
  const { items, setIsCartOpen } = useCart();
  const { t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e4dd] bg-[#fcf9f4]/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-[1280px] items-center justify-between px-5 md:px-16">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4b3621] text-[#efe0cd]">
            <Coffee className="h-5 w-5" />
          </span>
          <span className="aura-display text-2xl font-bold tracking-tight text-[#33210d]">
            Aura Cafe
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 lg:gap-8 md:flex">
          {NAV.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-semibold uppercase tracking-[0.06em] transition-colors ${
                  isActive
                    ? 'text-[#33210d] underline underline-offset-8'
                    : 'text-[#4e453d] hover:text-[#33210d]'
                }`}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <LanguageToggle className="hidden md:inline-flex" />
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#33210d] transition hover:bg-[#efe0cd]"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#4b3621] text-[10px] font-bold text-[#efe0cd]">
                {count}
              </span>
            )}
          </button>
          <Link
            href="/profile"
            aria-label="Account"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#33210d] transition hover:bg-[#efe0cd]"
          >
            <User className="h-5 w-5" />
          </Link>
          <Link
            href="/menu"
            className="hidden rounded-lg bg-[#4b3621] px-6 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] transition hover:bg-[#33210d] active:scale-95 sm:inline-block"
          >
            {t('nav.orderNow')}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#33210d] transition hover:bg-[#efe0cd] md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {open && (
        <nav className="border-t border-[#e8e4dd] bg-[#fcf9f4] px-6 py-4 md:hidden">
          {NAV.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block py-3 text-sm font-semibold uppercase tracking-[0.06em] ${
                  isActive ? 'text-[#33210d] underline underline-offset-4' : 'text-[#4e453d]'
                }`}
              >
                {t(item.key)}
              </Link>
            );
          })}
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#e8e4dd] pt-3">
            <LanguageToggle />
          </div>
          <Link
            href="/menu"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-lg bg-[#4b3621] px-6 py-3 text-center text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd]"
          >
            {t('nav.orderNow')}
          </Link>
        </nav>
      )}
    </header>
  );
}

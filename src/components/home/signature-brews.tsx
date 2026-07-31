'use client';

import Link from 'next/link';
import { Leaf, ArrowRight } from 'lucide-react';

// AI-generated imagery from the provided design (kept as-is)
const RESERVE_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCfqeQFrS8q2EsyJ6uPFPO3N8U3403m7eYcn8s-frgfve2F62eIsYx9BTfuOoGwYrRuQIHucgNb2ZDZvKN_axQjbh7O0N-KBMvHWYb82Zy8dqlMEi-STGWC-qiaxI4osFswjrOczhLALUPS3GmPdYyPmAehs6qi76bTda5z8rY-Ki9xeIbn6aPSSRBhmun7O_I1-5rsoN6pL9beg0JKyqsZKTTPlkjK85hqjZlMM3QMirb62tYEJeF4tw';
const FLORA_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBNTPgq9-rkjmehPKIbx7nt19NPqcNiosHEX-bOeMJhwzBfxK0J9SgX9AlymSm3LSYGJ0hMZGbjGJhbf7ytS00WGptRTdtdIUncptvYY8Oyyd4K4hP0hhzlHpMbO10JM9RB94wT6kYr_z4psp0OqXaR2qo0D-ogWXQRHtaoWiVzvTZCnv23k80j7smdG0PALvGpstrMHICoEOEEdP370VL3Nt0xidKo0EDj6aJqYQyKUvKpPkHdzX3k0A';

/**
 * "Our Signature Brews" bento grid — Aura Reserve Espresso (large),
 * Cold Brew Flora + Matcha Cloud (small).
 */
export function SignatureBrews() {
  return (
    <section className="bg-[#fcf9f4] px-5 py-20 md:px-16 md:py-28">
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-12 max-w-xl">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6d6354]">
            Our Signature Brews
          </span>
          <h2 className="aura-display mt-3 text-3xl font-bold tracking-tight text-[#33210d] md:text-[42px]">
            Crafted Cups, Bold Stories
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#4e453d]">
            Discover the drinks our guests can't stop talking about.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:auto-rows-[300px]">
          {/* Large card — Aura Reserve Espresso */}
          <Link
            href="/menu"
            aria-label="Aura Reserve Espresso"
            className="group relative min-h-[420px] overflow-hidden rounded-2xl soft-shadow md:col-span-2 md:row-span-2 md:min-h-0"
            style={{
              backgroundImage: `url(${RESERVE_IMG})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#33210d]/90 via-[#33210d]/25 to-transparent transition-opacity group-hover:opacity-90" />
            <div className="relative z-10 flex h-full flex-col justify-end p-7 md:p-9">
              <span className="w-fit rounded-full bg-[#d5e9bf] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#111f05]">
                Seasonal Favorite
              </span>
              <h3 className="aura-display mt-4 text-3xl font-bold text-white md:text-4xl">
                Aura Reserve Espresso
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85">
                A limited-roast espresso blend, slow-extracted for a rich,
                full-bodied finish.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#efe0cd]">
                Order now{' '}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>

          {/* Small card — Cold Brew Flora */}
          <Link
            href="/menu"
            aria-label="Cold Brew Flora"
            className="group relative min-h-[240px] overflow-hidden rounded-2xl soft-shadow md:min-h-0"
            style={{
              backgroundImage: `url(${FLORA_IMG})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#33210d]/80 via-[#33210d]/15 to-transparent" />
            <div className="relative z-10 flex h-full flex-col justify-end p-6">
              <h3 className="aura-display text-2xl font-bold text-white">
                Cold Brew Flora
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                24-hour cold brew infused with chamomile and rose petals.
              </p>
            </div>
          </Link>

          {/* Small card — Matcha Cloud */}
          <Link
            href="/menu"
            className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-2xl bg-[#ebe8e3] p-6 soft-shadow md:min-h-0"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d5e9bf] text-[#111f05]">
              <Leaf className="h-6 w-6" />
            </span>
            <h3 className="aura-display mt-4 text-2xl font-bold text-[#33210d]">
              Matcha Cloud
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4e453d]">
              Velvety matcha with a whisper of vanilla and frothed oat milk.
            </p>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-lg border-2 border-[#4b3621] px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#33210d] transition hover:bg-[#efe0cd] active:scale-95"
          >
            View Full Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

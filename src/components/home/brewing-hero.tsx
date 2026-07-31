'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BrewingBeans } from './brewing-beans';

/**
 * Hero — 3D bean/steam background + frosted glass panel with the
 * "Brewing Moments, One Cup at a Time" headline and CTAs.
 */
export function BrewingHero() {
  return (
    <section className="relative flex min-h-[86vh] items-center justify-center overflow-hidden bg-[#fcf9f4]">
      {/* 3D background layer */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <BrewingBeans />
        {/* soft overlay keeps the glass panel + text readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#fcf9f4]/55 via-transparent to-[#fcf9f4]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 py-24 text-center md:px-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-white/60 bg-[rgba(252,249,244,0.86)] p-8 backdrop-blur-md soft-shadow md:p-12">
          <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-[#6d6354]">
            Welcome to your sanctuary
          </span>
          <h1 className="aura-display mt-5 text-4xl font-bold leading-[1.12] tracking-tight text-[#33210d] md:text-[54px]">
            Brewing Moments,
            <br />
            One Cup at a Time
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-[#4e453d] md:text-lg">
            Step into a space where the aroma of freshly roasted beans, the
            warmth of golden light, and handcrafted cups meet to slow the world
            down — just for you.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/menu"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#4b3621] px-8 py-4 text-sm font-semibold uppercase tracking-[0.08em] text-[#efe0cd] transition hover:bg-[#33210d] active:scale-95 sm:w-auto"
            >
              Explore the Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-[#4b3621] px-8 py-4 text-sm font-semibold uppercase tracking-[0.08em] text-[#33210d] transition hover:bg-[#efe0cd] active:scale-95 sm:w-auto"
            >
              Our Story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

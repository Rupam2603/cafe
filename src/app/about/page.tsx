import type { Metadata } from 'next';
import React from 'react';
import Image from 'next/image';
import { AuraHeader } from '@/components/aura/aura-header';
import { AuraFooter } from '@/components/aura/aura-footer';

/**
 * About page imagery — high-resolution Unsplash photography (replaces the
 * original 512×279 AI-generated kit images, which appeared soft/blurry when
 * upscaled to full-viewport sizes). `?auto=format&fit=crop&w=…&q=90` pulls a
 * large, sharp source that the Next.js image optimizer then serves at
 * `quality={100}`.
 */
const HERO_IMG =
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=2000&q=90';
const CHERRIES_IMG =
  'https://images.unsplash.com/photo-1521305916504-4a1121188589?auto=format&fit=crop&w=1400&q=90';
const ROASTER_IMG =
  'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1400&q=90';
const POUROVER_IMG =
  'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=1800&q=90';

export const metadata: Metadata = {
  title: 'Our Story | Aura Artisan Cafe & Specialty Roastery',
  description: 'Discover the story behind Aura Artisan Cafe — founded on a love for single-origin coffee, handcrafted pastries, and the community of specialty roastery culture.',
  openGraph: {
    title: 'Our Story | Aura Artisan Cafe',
    description: 'From bean to cup — the Aura Artisan story of craft coffee and gourmet dining.',
    type: 'website',
  },
};

export default function AboutPage() {
  return (
    <div className="aura-home min-h-screen bg-[#fcf9f4] text-[#1c1c19]">
      <AuraHeader />

      {/* Hero — From Seed to Cup */}
      <section className="relative min-h-[80vh] w-full overflow-hidden bg-[#f6f3ee]">
        <div className="absolute inset-0">
          <Image
            src={HERO_IMG}
            alt=""
            fill
            priority
            quality={100}
            sizes="100vw"
            className="opacity-60 mix-blend-multiply object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#fcf9f4]/30 via-transparent to-[#f6f3ee]" />
        </div>
        <div className="relative z-10 mx-auto flex min-h-[80vh] w-full max-w-[1280px] flex-col items-start justify-center px-5 py-24 md:px-16">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#675d4e]">
            Our Journey
          </span>
          <h1 className="aura-display mt-4 max-w-2xl text-4xl font-bold tracking-tight text-[#33210d] md:text-6xl">
            From Seed to Cup
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#4e453d]">
            A meticulous journey of craftsmanship — sourcing directly from
            high-altitude farms, roasting in small batches, and brewing with
            intention. This is the slow-living story behind every Aura cup.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <span className="rounded-full bg-[#d5e9bf] px-4 py-1.5 text-xs font-semibold text-[#1a290d]">Slow Living</span>
            <span className="rounded-full bg-[#efe0cd] px-4 py-1.5 text-xs font-semibold text-[#6d6354]">Craftsmanship</span>
            <span className="rounded-full bg-[#f0ede9] px-4 py-1.5 text-xs font-semibold text-[#4e453d]">Direct Trade</span>
          </div>
        </div>
      </section>

      {/* 01 Sourcing */}
      <section className="bg-[#fcf9f4] py-24">
        <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-5 md:px-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full bg-[#d5e9bf] px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-[#1a290d]">01. Sourcing</span>
            <h2 className="aura-display mt-4 text-3xl font-bold tracking-tight text-[#33210d] md:text-4xl">
              Roots in the High Altitude
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#4e453d]">
              We partner directly with smallholder cooperatives in Ethiopia and
              Colombia, paying 40% above fair-trade minimums for the top 1% of
              harvest. Every lot is traceable from farm to cup.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="rounded-full bg-[#f0ede9] px-4 py-1.5 text-xs font-semibold text-[#4e453d]">Ethical Trade</span>
              <span className="rounded-full bg-[#f0ede9] px-4 py-1.5 text-xs font-semibold text-[#4e453d]">Single Origin</span>
            </div>
          </div>
          <div className="relative lg:col-span-7">
            <div className="absolute -left-10 -top-10 -z-10 h-40 w-40 rounded-full bg-[#efe0cd] blur-xl" />
            <div className="relative aspect-[4/5] w-full">
              <Image
                src={CHERRIES_IMG}
                alt="Ripe coffee cherries"
                fill
                quality={100}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="rounded-t-[4rem] rounded-b-lg object-cover shadow-[0_20px_60px_rgba(75,54,33,0.2)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02 Roasting */}
      <section className="bg-[#ebe8e3] py-32">
        <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-5 md:px-16 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="relative aspect-square w-full max-w-md">
              <Image
                src={ROASTER_IMG}
                alt="Freshly roasted coffee beans"
                fill
                quality={100}
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="rounded-full object-cover shadow-[0_20px_60px_rgba(75,54,33,0.2)]"
              />
            </div>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-6">
            <span className="inline-block rounded-full bg-[#d5e9bf] px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-[#1a290d]">02. Roasting</span>
            <h2 className="aura-display mt-4 text-3xl font-bold tracking-tight text-[#33210d] md:text-4xl">
              The Alchemy of Heat
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#4e453d]">
              In our restored drum roaster, each batch is profiled with precision —
              measuring total dissolved solids, extraction yield, and caramelization
              to unlock peak floral and fruity aromas.
            </p>
            <blockquote className="mt-8 border-l-2 border-[#d2c4ba] pl-4 text-base italic leading-relaxed text-[#675d4e]">
              &ldquo;Roasting is the alchemy where green becomes gold — the exact
              moment a bean decides its character.&rdquo;
            </blockquote>
          </div>
        </div>
      </section>

      {/* 03 Extraction */}
      <section className="bg-[#fcf9f4] py-24">
        <div className="mx-auto w-full max-w-[1280px] px-5 md:px-16">
          <span className="inline-block rounded-full bg-[#d5e9bf] px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-[#1a290d]">03. Extraction</span>
          <h2 className="aura-display mt-4 max-w-xl text-3xl font-bold tracking-tight text-[#33210d] md:text-4xl">
            The Pour-Over Ritual
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#4e453d]">
            Our baristas approach every pour-over as a measured ritual — from the
            bloom to the final draw-down.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3 md:auto-rows-[250px]">
            <div className="relative overflow-hidden rounded-xl md:col-span-2 md:row-span-2">
              <Image
                src={POUROVER_IMG}
                alt="Pour-over bloom"
                quality={100}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
              <div className="absolute bottom-4 left-5 rounded-lg bg-[rgba(252,249,244,0.85)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#33210d] backdrop-blur">
                The Bloom
              </div>
            </div>
            <div className="flex flex-col justify-center rounded-xl bg-[#f0ede9] p-8">
              <span className="text-2xl font-bold text-[#33210d]">Precision Grind</span>
              <p className="mt-2 text-sm text-[#4e453d]">Burr-ground to order for an even, consistent extraction.</p>
            </div>
            <div className="flex flex-col justify-center rounded-xl bg-[#efe0cd] p-8">
              <span className="text-2xl font-bold text-[#33210d]">205°F / 96°C</span>
              <p className="mt-2 text-sm text-[#6d6354]">Water temperature dialed in for each origin profile.</p>
            </div>
          </div>
        </div>
      </section>

      <AuraFooter />
    </div>
  );
}

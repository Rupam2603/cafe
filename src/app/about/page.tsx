import type { Metadata } from 'next';
import React from 'react';
import { AuraHeader } from '@/components/aura/aura-header';
import { AuraFooter } from '@/components/aura/aura-footer';

/** About page imagery from the "Aura Cafe — Brewing Moments" design kit. */
const HERO_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuABwYrbPAflF0wInmZru1E9Ub55TsTwxaZW7LOby1QDiXuCylH_rPGdOpBL01oVdOqkjDovQlBcjgdcKQTXOc55mRBCf1um3vcQc1M-1pze6CfJfJxRnt15xW8RteDBEcw-oyHQNhA6S5P0UK1CwBJaA-tkeXzmDIHRpq0QQWvHqzxdXkSgxh9Ncj7coWXdjaVXQqL9eHQuM1AW6aq8RZN2B2wwSBgX9SKG0rhTFE2v6CfSpf1Rp67mUw';
const CHERRIES_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCehpsGSF3fHHaXEJ1g94OQdM8YDpowT9e-6lAj9H3e9jvKE0o3yDTotrBc9L4vJekyZeaUx5Esm7LxuTxNPEPCuCosdm48SseAy5PMJvcz2AXsKTy-JUdO68JoDvAljz3HZhgSPci-OobeUywp4NHMO33LXuH3irpEuO5mDXEpQjhRg-VcK6uzhXWBRiAxEWiTB-oTs51GtbNkv1JNNsEMQI3Ilbmg11bIaj9CbGQrGizj5IVPmRe9ew';
const ROASTER_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAtMS9VLwIL2_poV6xAtmf5FDBjX-_FBbk2iKymqKCLUZMTVpk_jbUIIVG9Fzb31sHk52kgsBq2KE236fbGCHivVig7aqQj1XPY8bgXKZBEAiDzq5Ah2e27R2CpMfvg4xc7TZF7mlFU0Rjvg2GnXxb2Sm4nw01ZuYJltEQ8VWhKEi5K1iJxoL3TVBKfpyhk7APlYT16UTEGDkMKu3dy_K4EzrrryuGfPrr6QqoOkUPvbmwWBuTmaxq4yA';
const POUROVER_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDBA5gx1A1LpXiq1B8s-EMctrWYfFTv_26s1N19quc-sKVY_ITUf2ZprKH-4Ul0HWfR-wwGExf4FRInssdzyb6KE9S-hBk7uZtxDK-zDG5K-Q4iWbBcUEsYuccpeHsJVCrcecUz__MYvWWOxKifL-Wu14GZ1Uj4jpC9FmZkg1VQ9aBKR2AJQgeyHlPrzwBJiAs0PNo5607vclIr156LTrWS91qLKsoqKl05gHnKFc6cneeBQ09T5Fp5AQ';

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
          <img
            src={HERO_IMG}
            alt=""
            className="h-full w-full object-cover opacity-60 mix-blend-multiply"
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
            <img
              src={CHERRIES_IMG}
              alt="Ripe coffee cherries"
              className="aspect-[4/5] w-full rounded-t-[4rem] rounded-b-lg object-cover shadow-[0_20px_60px_rgba(75,54,33,0.2)]"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* 02 Roasting */}
      <section className="bg-[#ebe8e3] py-32">
        <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 px-5 md:px-16 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <img
              src={ROASTER_IMG}
              alt="Roasting drum with beans"
              className="aspect-square w-full max-w-md rounded-full object-cover shadow-[0_20px_60px_rgba(75,54,33,0.2)]"
              loading="lazy"
            />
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
              <img
                src={POUROVER_IMG}
                alt="Pour-over bloom"
                className="h-full w-full object-cover"
                loading="lazy"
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

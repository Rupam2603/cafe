'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Camera, ArrowRight } from 'lucide-react';
import { AuraHeader } from '@/components/aura/aura-header';
import { AuraFooter } from '@/components/aura/aura-footer';

/** Gallery hero imagery from the "Aura Cafe — Brewing Moments" design kit. */
const GALLERY_HERO_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD1D_P1LyjoGqbclZGYEllqKtibNbPDmHZuYre43Yy7n4kWzHiXaPHcBWqYBUeVLHn9PA9CPMDi1W-Ll70HJ3DwT00PMZlcB9AvxctdHXONQxPzRb0XLM-3UFBDDD-_vaQI_LCGwV_adFa66QJYUQppuE6QB26a7lNwxIqmfEiX7YiKXYHVSyfELw5OU3eAm7Izp67DZ5-WipN2iS7uoaJrztZvF4134va8Vd7fmleMItAKeNefUk7j_g';

const FILTERS = [
  { id: 'all', label: 'All Moments' },
  { id: 'interior', label: 'Interior' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'food', label: 'Food' },
  { id: 'events', label: 'Events' },
];

const galleryImages = [
  { id: 1, title: 'Roastery Interior', category: 'interior', url: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=85' },
  { id: 2, title: 'Pour Over Extraction', category: 'coffee', url: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=1200&q=85' },
  { id: 3, title: 'Almond Croissant Laminating', category: 'bakery', url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85' },
  { id: 4, title: 'Outdoor Garden Terrace', category: 'interior', url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85' },
  { id: 5, title: 'Uji Matcha Ceremonial Whisk', category: 'coffee', url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=1200&q=85' },
  { id: 6, title: 'Poached Egg Avocado Tartine', category: 'food', url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1200&q=85' },
  { id: 7, title: 'Evening Jazz & Tasting', category: 'events', url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=85' },
  { id: 8, title: 'Dark Chocolate Ganache Tart', category: 'bakery', url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=85' },
];

export default function GalleryPage() {
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? galleryImages : galleryImages.filter((img) => img.category === filter);

  return (
    <div className="aura-home min-h-screen bg-[#fcf9f4] text-[#1c1c19]">
      <AuraHeader />

      {/* Hero — Moments & Spaces */}
      <section className="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${GALLERY_HERO_IMG})` }}
        />
        <div className="absolute inset-0 bg-[#4b3621]/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#fcf9f4]/20 via-transparent to-[#fcf9f4]" />
        <div className="relative z-10 flex h-full items-center justify-center px-5">
          <div className="max-w-2xl rounded-xl border border-white/60 bg-[rgba(252,249,244,0.88)] p-8 text-center shadow-[0_20px_60px_rgba(75,54,33,0.28)] backdrop-blur-[12px] md:p-12">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#675d4e]">
              <Camera className="h-4 w-4" />
              Atmosphere &amp; Moments
            </span>
            <h1 className="aura-display mt-3 text-4xl font-bold tracking-tight text-[#33210d] md:text-5xl">
              A Walk Through Our Space
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4e453d] md:text-base">
              Take a visual tour through our roastery floor, garden terrace,
              and handcrafted delicacies — every corner tells a story of slow living.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1280px] space-y-8 px-5 py-14 md:px-16">
        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {FILTERS.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${
                filter === cat.id
                  ? 'bg-[#4b3621] font-bold text-[#efe0cd] shadow-sm'
                  : 'border border-[#d2c4ba] bg-[#f6f3ee] text-[#4e453d] hover:border-[#4b3621]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Masonry-style Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, i) => (
            <div
              key={item.id}
              className={`group relative overflow-hidden rounded-xl bg-[#f0ede9] shadow-[0_10px_30px_-10px_rgba(75,54,33,0.08)] transition-all duration-300 hover:shadow-[0_20px_40px_-12px_rgba(75,54,33,0.18)] ${
                i % 5 === 0 ? 'sm:col-span-2 sm:row-span-2' : ''
              }`}
            >
              <div className="relative h-72 w-full sm:h-full sm:min-h-[300px]">
                <Image
                  src={item.url}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#33210d]/85 via-[#33210d]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 opacity-0 transition-all duration-300 group-hover:opacity-100">
                  <div>
                    <span className="mb-1.5 inline-block rounded-full bg-[#d5e9bf] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1a290d]">
                      {item.category}
                    </span>
                    <h3 className="aura-display text-xl font-bold text-white">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <section className="mx-auto flex max-w-3xl flex-col items-center gap-4 rounded-xl bg-[#f0ede9] px-6 py-12 text-center">
          <h2 className="aura-display text-3xl font-bold tracking-tight text-[#33210d]">
            See It For Yourself
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#4e453d]">
            These moments are best experienced in person. Come sip, slow down,
            and make a memory at Aura Cafe.
          </p>
          <Link
            href="/reservations"
            className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#4b3621] px-6 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-[#efe0cd] transition hover:bg-[#33210d] active:scale-95"
          >
            Reserve a table
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>

      <AuraFooter />
    </div>
  );
}

import type { Metadata } from 'next';
import React from 'react';
import Image from 'next/image';
import { Coffee, Award, ShieldCheck, Heart, Sparkles } from 'lucide-react';
import { INITIAL_STAFF } from '@/lib/seed-data';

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
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4 sm:px-6 lg:px-8 space-y-20">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-amber-600 dark:text-amber-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ESTABLISHED 2018 — SPECIALTY ROASTERY</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-6xl font-bold text-stone-900 dark:text-stone-100">
          Crafting Coffee into an Art Form
        </h1>
        <p className="text-stone-600 dark:text-stone-300 text-base sm:text-lg leading-relaxed">
          At Aura Artisan Roastery, we believe coffee is not merely a morning ritual, but a sensory journey through altitude, soil, and human craft.
        </p>
      </div>

      {/* Main Story Hero */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="relative h-96 sm:h-[480px] rounded-3xl overflow-hidden shadow-2xl border border-stone-200 dark:border-stone-800">
          <Image
            src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80"
            alt="Coffee Bean Roasting Machine"
            fill
            className="object-cover"
          />
        </div>

        <div className="space-y-6">
          <h2 className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100">
            From Micro-Lot Harvest to Your Cup
          </h2>
          <p className="text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
            Our founder journey began in the high-altitude volcanic terraces of Yirgacheffe, Ethiopia, where we partnered directly with smallholder farming cooperatives. By cutting out intermediaries, we pay coffee growers 40% above fair-trade minimums while securing the top 1% harvest yield.
          </p>
          <p className="text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
            Back in our flagship laboratory, every batch is slow-roasted in our restored 1968 San Franciscan drum roaster. We measure total dissolved solids, extraction yields, and caramelization phases with scientific precision to unlock peak floral and fruity aromas.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <ShieldCheck className="w-6 h-6 text-amber-500 mb-2" />
              <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm">Direct Trade Only</h3>
              <p className="text-xs text-stone-500 mt-1">Single-origin beans with 100% farm traceability.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <Award className="w-6 h-6 text-amber-500 mb-2" />
              <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm">World Class Masters</h3>
              <p className="text-xs text-stone-500 mt-1">Certified Q-Graders & Championship Pastry Chefs.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Meet the Team */}
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100">Meet Our Master Artisans</h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-2">
            The passionate minds behind your daily brew and pastries.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {INITIAL_STAFF.map((staff) => (
            <div
              key={staff.id}
              className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4 shadow-sm hover:shadow-lg transition"
            >
              <div className="relative w-24 h-24 rounded-full overflow-hidden mx-auto border-2 border-amber-500/50">
                <Image src={staff.avatar} alt={staff.name} fill className="object-cover" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">{staff.name}</h3>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold">{staff.role}</p>
                <p className="text-[11px] text-stone-500 mt-1">{staff.shift}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

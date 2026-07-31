'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calendar, Coffee, Sparkles, Award, Star, HeartHandshake } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-20 px-4 sm:px-6 lg:px-8 bg-stone-950 text-white">
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=2000&q=85"
          alt="Aura Cafe Roastery Atmosphere"
          fill
          sizes="100vw"
          priority
          className="object-cover object-center opacity-30 scale-105 transform hover:scale-100 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/40" />
      </div>

      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-amber-300 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
          <span>INDIAN FAMILY FAVORITES • FILTER COFFEE • CHAI • BREAKFAST</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-stone-100 leading-[1.1]">
          Where Indian warmth meets <br />
          <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent italic">
            café comfort
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-stone-300 text-base sm:text-xl font-light leading-relaxed">
          From fresh filter coffee and masala chai to hearty breakfasts and festive treats, we bring a cozy café experience that feels like home for Indian families and friends.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/menu"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-bold px-8 py-4 rounded-2xl transition-all shadow-xl shadow-amber-500/20 hover:scale-105"
          >
            <Coffee className="w-5 h-5" />
            <span>Order Your Favorites</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>

          <Link
            href="/reservations"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-stone-900/90 hover:bg-stone-800 text-stone-100 font-semibold px-8 py-4 rounded-2xl border border-stone-700/80 transition-all hover:border-amber-500/40"
          >
            <Calendar className="w-5 h-5 text-amber-400" />
            <span>Reserve a Family Table</span>
          </Link>
        </div>

        <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-stone-800/80 max-w-4xl mx-auto">
          <div className="space-y-1">
            <div className="flex justify-center text-amber-400 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-2xl font-serif font-bold text-white">4.9 / 5.0</p>
            <p className="text-xs text-stone-400">Trusted by local families</p>
          </div>

          <div className="space-y-1">
            <p className="text-2xl font-serif font-bold text-amber-400">20+</p>
            <p className="text-xs text-stone-400">Indian-inspired favorites</p>
          </div>

          <div className="space-y-1">
            <p className="text-2xl font-serif font-bold text-white">7 Days</p>
            <p className="text-xs text-stone-400">Fresh chai & coffee</p>
          </div>

          <div className="space-y-1">
            <div className="flex justify-center text-amber-400 mb-1">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <p className="text-2xl font-serif font-bold text-white">Warm</p>
            <p className="text-xs text-stone-400">Perfect for brunches & gatherings</p>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calendar, Coffee, Sparkles, Award, Star, HeartHandshake } from 'lucide-react';

/**
 * Hero section - the first thing visitors see
 * Uses a background image with overlay and centered content
 */
export function Hero() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-20 px-4 sm:px-6 lg:px-8 bg-[#FBF6EE] text-[#2B1D12]">
      {/* Background Image with subtle hover zoom effect */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=2000&q=85"
          alt="Aura Cafe Roastery Atmosphere"
          fill
          sizes="100vw"
          priority
          className="object-cover object-center opacity-20 scale-105 transform hover:scale-100 transition-transform duration-1000"
        />
        {/* Gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FBF6EE] via-[#FBF6EE]/80 to-[#FBF6EE]/60" />
      </div>

      {/* Decorative ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#B08D3E]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
        {/* Badge/Announcement bar */}
        <div className="inline-flex items-center gap-2 bg-[#B08D3E]/10 border border-[#B08D3E]/35 px-4 py-1.5 rounded-full text-xs font-semibold text-[#7A5F2A] backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-[#B08D3E]" />
          <span>INDIAN FAMILY FAVORITES • FILTER COFFEE • CHAI • BREAKFAST</span>
        </div>

        {/* Headline */}
        <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#2B1D12] leading-[1.1]">
          Where Indian warmth meets <br />
          <span className="bg-gradient-to-r from-[#D8B566] via-[#B08D3E] to-[#8A6A28] bg-clip-text text-transparent italic">
            café comfort
          </span>
        </h1>

        {/* Subheadline */}
        <p className="max-w-2xl mx-auto text-stone-600 text-base sm:text-xl font-light leading-relaxed">
          From fresh filter coffee and masala chai to hearty breakfasts and festive treats, we bring a cozy café experience that feels like home for Indian families and friends.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/menu"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C9A24B] to-[#A9813B] hover:from-[#B8923F] hover:to-[#96732C] text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-xl shadow-[#B08D3E]/30 hover:scale-105"
          >
            <Coffee className="w-5 h-5" />
            <span>Order Your Favorites</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>

          <Link
            href="/reservations"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/85 hover:bg-white text-stone-900 font-semibold px-8 py-4 rounded-2xl border border-[#E6D9C0] transition-all hover:border-[#B08D3E]/50"
          >
            <Calendar className="w-5 h-5 text-[#96732C]" />
            <span>Reserve a Family Table</span>
          </Link>
        </div>

        {/* Trust Stats */}
        <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-[#E6D9C0] max-w-4xl mx-auto">
          {/* Rating */}
          <div className="space-y-1">
            <div className="flex justify-center text-[#B08D3E] mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-2xl font-serif font-bold text-[#2B1D12]">4.9 / 5.0</p>
            <p className="text-xs text-stone-600">Trusted by local families</p>
          </div>

          {/* Menu variety */}
          <div className="space-y-1">
            <p className="text-2xl font-serif font-bold text-[#96732C]">20+</p>
            <p className="text-xs text-stone-600">Indian-inspired favorites</p>
          </div>

          {/* Availability */}
          <div className="space-y-1">
            <p className="text-2xl font-serif font-bold text-[#2B1D12]">7 Days</p>
            <p className="text-xs text-stone-600">Fresh chai & coffee</p>
          </div>

          {/* Atmosphere */}
          <div className="space-y-1">
            <div className="flex justify-center text-[#B08D3E] mb-1">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <p className="text-2xl font-serif font-bold text-[#2B1D12]">Warm</p>
            <p className="text-xs text-stone-600">Perfect for brunches & gatherings</p>
          </div>
        </div>
      </div>
    </section>
  );
}

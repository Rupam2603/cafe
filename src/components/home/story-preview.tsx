import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck, Heart } from 'lucide-react';

export function StoryPreview() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#FBF6EE] text-[#2B1D12] overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="relative">
          <div className="relative h-[480px] w-full rounded-3xl overflow-hidden shadow-2xl border border-[#E6D9C0]">
            <Image
              src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85"
              alt="Pour Over Coffee Extraction"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="absolute -bottom-8 -right-6 w-64 h-64 rounded-2xl overflow-hidden border-4 border-[#FBF6EE] shadow-2xl hidden sm:block">
            <Image
              src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=85"
              alt="Freshly baked pastries"
              fill
              sizes="256px"
              className="object-cover"
            />
          </div>

          <div className="absolute -top-6 -left-6 bg-gradient-to-r from-[#C9A24B] to-[#A9813B] text-white p-4 rounded-2xl shadow-xl flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 shrink-0" />
            <div>
              <p className="font-serif text-lg font-bold">Warm Hospitality</p>
              <p className="text-xs font-medium text-white/90">Made for everyday comfort and celebration</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#96732C]">
            <Heart className="w-4 h-4 text-[#B08D3E] fill-current" />
            Made for Indian Gatherings
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#2B1D12] leading-tight">
            Warm hospitality, familiar flavors, and a café experience that feels like home.
          </h2>

          <p className="text-stone-600 text-base leading-relaxed">
            We blend modern café craft with the comfort of Indian hospitality — from fresh filter coffee and masala chai to hearty breakfasts and cozy spaces for family brunches, office catch-ups, and weekend conversations.
          </p>

          <div className="space-y-3 pt-2">
            {[
              'Traditional filter coffee and masala chai brewed fresh every day',
              'Vegetarian-friendly plates and hearty breakfast favourites',
              'A welcoming space for family brunches, friend meetups, and celebrations',
              'Seasonal specials inspired by festive comfort and local tastes',
            ].map((point, index) => (
              <div key={index} className="flex items-center gap-3 text-sm text-stone-700">
                <CheckCircle2 className="w-5 h-5 text-[#B08D3E] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 bg-white/85 hover:bg-white text-[#7A5F2A] font-semibold px-6 py-3.5 rounded-xl border border-[#E6D9C0] hover:border-[#B08D3E]/50 transition"
            >
              <span>Explore Our Café Story</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

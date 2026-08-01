import React from 'react';
import { MapPin, Phone, Clock, Compass, Navigation } from 'lucide-react';
import { CAFE_FULL_ADDRESS, CAFE_PHONE, CAFE_EMAIL, googleMapsDirectionUrl } from '@/lib/cafe-constants';

export function HoursLocation() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-stone-50 dark:bg-stone-950">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#96732C] dark:text-amber-400">
            <Compass className="w-4 h-4" />
            Visit Us
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            A welcoming spot for chai, coffee, and family time
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm">
            Convenient for neighborhood meetups, weekend brunches, and after-work conversations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-[#B08D3E]/10 text-[#96732C] dark:text-amber-400 shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Address</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
                    {CAFE_FULL_ADDRESS}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-stone-100 dark:border-stone-800 pt-6">
                <div className="p-3 rounded-2xl bg-[#B08D3E]/10 text-[#96732C] dark:text-amber-400 shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Opening Hours</h3>
                  <div className="text-sm text-stone-600 dark:text-stone-400 mt-1 space-y-1">
                    <p><strong className="text-stone-800 dark:text-stone-200">Daily:</strong> 07:30 AM – 11:00 PM</p>
                    <p><strong className="text-[#96732C] dark:text-amber-400">Weekend Brunch:</strong> 08:00 AM – 10:30 PM</p>
                    <p><strong className="text-stone-800 dark:text-stone-200">Family Seating:</strong> Available throughout the day</p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 border-t border-stone-100 dark:border-stone-800 pt-6">
                <div className="p-3 rounded-2xl bg-[#B08D3E]/10 text-[#96732C] dark:text-amber-400 shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Contact</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">{CAFE_PHONE}</p>
                  <p className="text-sm text-stone-600 dark:text-stone-400">{CAFE_EMAIL}</p>
                </div>
              </div>
            </div>

            <a
              href={googleMapsDirectionUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#C9A24B] hover:bg-[#B08D3E] text-white font-bold py-3.5 rounded-xl transition shadow-md"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions</span>
            </a>
          </div>

          <div className="lg:col-span-2 relative min-h-[380px] rounded-3xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-lg bg-stone-900 flex items-center justify-center">
            <div
              className="absolute inset-0 opacity-40 bg-cover bg-center"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80')`,
              }}
            />
            <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-xs" />

            <div className="relative z-10 text-center p-8 space-y-4 max-w-md">
              <div className="w-16 h-16 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center mx-auto shadow-2xl animate-pulse">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-white">Aura Cafe & Roastery</h3>
              <p className="text-sm text-stone-300">
                A cozy neighborhood café for chai breaks, brunches, and memorable conversations.
              </p>
              <div className="inline-flex items-center gap-2 bg-stone-900/90 text-amber-300 text-xs font-semibold px-4 py-2 rounded-xl border border-stone-700">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Open Now — Serving Fresh Coffee & Chai</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

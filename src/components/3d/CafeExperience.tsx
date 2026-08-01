'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Coffee, MapPin, Phone, Sparkles, Star, HeartHandshake, Flame, Clock, Coffee as CoffeeIcon } from 'lucide-react';
import { CafeScene } from './scene/CafeScene';
import { SceneOverlay, ScrollIndicator, ChapterTitle, CartHUDBadge } from './ui/SceneOverlay';
import { detectWebGL, prefersReducedMotion } from '@/lib/webglDetect';
import { useSceneStore } from '@/lib/sceneStore';
import { CAFE_LOCALITY_SHORT, CAFE_PHONE, googleMapsDirectionUrl } from '@/lib/cafe-constants';
import { useCart } from '@/components/providers/cart-provider';
import { Hero } from '@/components/home/hero';
import { FeaturedItems } from '@/components/home/featured-items';
import { StoryPreview } from '@/components/home/story-preview';
import { HoursLocation } from '@/components/home/hours-location';

/**
 * CafeExperience
 * -----------------
 * Full-screen immersive 3D scroll experience.
 *
 * Layering (bottom → top):
 *   1. CafeScene   — the live 3D cafe rendered on a fixed canvas
 *   2. Scroll layer — a fixed, scrollable "chapter" container the user scrolls through.
 *                     As you scroll, the 3D camera flies between waypoints (CameraRig).
 *   3. HUD          — loading overlay, chapter titles, scroll hint, cart badge
 *
 * Falls back to the static marketing page when WebGL isn't available so the
 * site still works on old/limited devices.
 */
export function CafeExperience() {
  const [webgl, setWebgl] = useState<{ supported: boolean; tier: 'high' | 'medium' | 'low' } | null>(null);
  const { items, setIsCartOpen } = useCart();
  const { setPerformanceTier, activeSection } = useSceneStore();

  // Detect WebGL support once on mount (client only)
  useEffect(() => {
    const result = detectWebGL();
    setWebgl(result);

    // Feed the detected tier into the scene store so the 3D scene can adapt
    if (result.supported) {
      setPerformanceTier(result.tier);
    }
  }, [setPerformanceTier]);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const reducedMotion = typeof window !== 'undefined' ? prefersReducedMotion() : false;

  // Still loading detection result — keep it simple, default to supported
  if (webgl === null) {
    return null;
  }

  // Graceful fallback for devices without WebGL
  if (!webgl.supported || reducedMotion) {
    return (
      <div className="min-h-screen">
        <Hero />
        <FeaturedItems />
        <StoryPreview />
        <HoursLocation />
      </div>
    );
  }

  return (
    <div className="relative h-screen overflow-hidden">
      {/* 1 — Live 3D background */}
      <CafeScene position="fixed" className="fixed inset-0 z-0" />

      {/* 2 — Scrollable chapters (camera flies between these) */}
      <div
        id="scroll-container"
        className="fixed inset-0 z-10 overflow-y-auto overflow-x-hidden scroll-container"
      >
        {/* Entry / Hero chapter */}
        <section className="chapter relative min-h-screen flex items-center">
          <ChapterContent
            align="left"
            eyebrow="Indian Family Favorites • Filter Coffee • Chai • Breakfast"
            title={
              <>
                Where Indian warmth meets <span className="gradient-text">café comfort</span>
              </>
            }
            body="From fresh filter coffee and masala chai to hearty breakfasts and festive treats, we bring a cozy café experience that feels like home."
          >
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/menu"
                className="pointer-events-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#c9a24b] to-[#a9813b] hover:from-[#b8923f] hover:to-[#96732c] text-white font-bold px-7 py-3.5 rounded-2xl transition-all shadow-xl shadow-[#b08d3e]/30 hover:scale-105"
              >
                <CoffeeIcon className="w-5 h-5" />
                Order Your Favorites
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/reservations"
                className="pointer-events-auto inline-flex items-center justify-center gap-2 bg-white/85 hover:bg-white text-stone-900 font-semibold px-7 py-3.5 rounded-2xl border border-[#e6d9c0] backdrop-blur-md transition-all shadow-lg shadow-black/5 hover:border-[#b08d3e]/50"
              >
                <Calendar className="w-5 h-5 text-[#96732c]" />
                Reserve a Family Table
              </Link>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-[#e6d9c0]/70 mt-8">
              <Stat value="4.9 / 5.0" label="Trusted by local families" icon={<Star className="w-4 h-4 fill-current" />} />
              <Stat value="20+" label="Indian-inspired favorites" accent />
              <Stat value="7 Days" label="Fresh chai & coffee" />
              <Stat value="Warm" label="Brunches & gatherings" icon={<HeartHandshake className="w-5 h-5" />} />
            </div>
          </ChapterContent>
        </section>

        {/* Space chapter */}
        <section className="chapter relative min-h-screen flex items-center justify-end">
          <ChapterContent
            align="right"
            eyebrow="Our Space"
            title={
              <>
                A sanctuary of <span className="gradient-text">flavour & comfort</span>
              </>
            }
            body="Step into a warmly lit roastery where the hum of conversation meets the aroma of freshly roasted beans. Cozy corners for quiet mornings, long tables for family brunches, and a bar where every drink is crafted with intention."
          >
            <div className="flex flex-wrap gap-6 pt-2 text-sm text-stone-700">
              <span className="flex items-center gap-2"><CoffeeIcon className="w-4 h-4 text-[#96732c]" /> Live roasting on-site</span>
              <span className="flex items-center gap-2"><HeartHandshake className="w-4 h-4 text-[#96732c]" /> Family-friendly corners</span>
            </div>
          </ChapterContent>
        </section>

        {/* Craft chapter */}
        <section className="chapter relative min-h-screen flex items-center">
          <ChapterContent
            align="left"
            eyebrow="Our Craft"
            title={
              <>
                Single-origin espresso, <span className="gradient-text">perfected</span>
              </>
            }
            body="We roast small batches of Coorg and Chikmagalur Arabica, pulling every shot with patience and precision. Each cup tells the story of its origin — from decoction-drawn filter coffee to silky, hand-poured latte art."
          >
            <Link
              href="/about"
              className="pointer-events-auto inline-flex items-center gap-2 text-sm font-semibold text-[#96732c] hover:text-[#a9813b] transition group"
            >
              Discover our roasting philosophy
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </ChapterContent>
        </section>

        {/* Menu chapter */}
        <section className="chapter relative min-h-screen flex items-center justify-end">
          <ChapterContent
            align="right"
            eyebrow="The Menu"
            title={
              <>
                Comforting classics, <span className="gradient-text">made for sharing</span>
              </>
            }
            body="A mix of café staples and familiar comfort flavors — from South Indian filter coffee and masala chai to festive treats made for everyday indulgence and special celebrations."
          >
            {/* Floating 3D cups are highlighted by the scene — quick links below */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {['Filter Coffee', 'Masala Chai', 'Cold Brew', 'Breakfast'].map((item) => (
                <span
                  key={item}
                  className="text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full border border-[#b08d3e]/40 bg-white/70 text-[#7a5f2a]"
                >
                  {item}
                </span>
              ))}
            </div>
            <Link
              href="/menu"
              className="pointer-events-auto inline-flex items-center gap-2 mt-4 bg-gradient-to-r from-[#c9a24b] to-[#a9813b] hover:from-[#b8923f] hover:to-[#96732c] text-white font-semibold px-6 py-3 rounded-xl transition shadow-lg shadow-[#b08d3e]/25"
            >
              <Flame className="w-4 h-4" />
              See the Full Menu
              <ArrowRight className="w-4 h-4" />
            </Link>
          </ChapterContent>
        </section>

        {/* Table / reservation chapter */}
        <section className="chapter relative min-h-screen flex items-center justify-center">
          <ChapterContent
            align="center"
            eyebrow="Reserve a Table"
            title={
              <>
                Book your moment <span className="gradient-text">with us</span>
              </>
            }
            body="Walk-ins are always welcome, but to be sure of a warm corner by the window, reserve ahead. We can't wait to host you."
          >
            <div className="flex flex-col items-center gap-4 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/reservations"
                  className="pointer-events-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#c9a24b] to-[#a9813b] hover:from-[#b8923f] hover:to-[#96732c] text-white font-bold px-7 py-3.5 rounded-2xl transition-all shadow-xl shadow-[#b08d3e]/30 hover:scale-105"
                >
                  <Calendar className="w-5 h-5" />
                  Reserve a Family Table
                </Link>
                <Link
                  href="/contact"
                  className="pointer-events-auto inline-flex items-center justify-center gap-2 bg-white/85 hover:bg-white text-stone-900 font-semibold px-7 py-3.5 rounded-2xl border border-[#e6d9c0] backdrop-blur-md transition-all shadow-lg shadow-black/5 hover:border-[#b08d3e]/50"
                >
                  <MapPin className="w-5 h-5 text-[#96732c]" />
                  Find Us
                </Link>
              </div>

              {/* Hours strip */}
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs text-stone-700">
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#96732c]" /> Mon–Thu 7AM–9PM</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#96732c]" /> Fri–Sat 7AM–11PM</span>
                <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#96732c]" /> {CAFE_PHONE}</span>
                <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-[#96732c]" /> {CAFE_LOCALITY_SHORT}</span>
              </div>
            </div>
          </ChapterContent>
        </section>
      </div>

      {/* 3 — HUD overlays */}
      <SceneOverlay />
      <ScrollIndicator />
      <ChapterTitle />
      <ChapterProgress activeSection={activeSection} />
      <CartHUDBadge count={cartCount} onOpen={() => setIsCartOpen(true)} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small building blocks for the chapter content                       */
/* ------------------------------------------------------------------ */

function ChapterContent({
  align = 'left',
  eyebrow,
  title,
  body,
  children,
}: {
  align?: 'left' | 'right' | 'center';
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  children?: React.ReactNode;
}) {
  const alignClasses =
    align === 'center'
      ? 'items-center text-center mx-auto'
      : align === 'right'
        ? 'items-start text-left'
        : 'items-start text-left';

  const width = align === 'center' ? 'max-w-3xl' : 'max-w-xl';

  return (
    <div className={`w-full px-6 sm:px-10 lg:px-16 pointer-events-none`}>
      <div className={`flex flex-col gap-5 ${alignClasses} ${width} ${align === 'right' ? 'ml-auto' : ''}`}>
        <div className="inline-flex items-center gap-2 bg-white/75 border border-[#b08d3e]/40 px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-wide text-[#7a5f2a] backdrop-blur-md uppercase">
          <Sparkles className="w-3.5 h-3.5 text-[#96732c]" />
          {eyebrow}
        </div>

        <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 leading-[1.08] tracking-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
          {title}
        </h2>

        <p className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-xl drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">
          {body}
        </p>

        {children && <div className="pt-2">{children}</div>}
      </div>
    </div>
  );
}

function Stat({ value, label, icon, accent }: { value: string; label: string; icon?: React.ReactNode; accent?: boolean }) {
  return (
    <div className="space-y-1">
      {icon && <div className="flex text-[#96732c] mb-1">{icon}</div>}
      <p className={`text-2xl font-serif font-bold ${accent ? 'text-[#96732c]' : 'text-stone-900'}`}>{value}</p>
      <p className="text-xs text-stone-600">{label}</p>
    </div>
  );
}

/** Right-side chapter progress dots — shows where you are in the journey */
function ChapterProgress({ activeSection }: { activeSection: string }) {
  const chapters = [
    { id: 'entry', label: 'Welcome' },
    { id: 'space', label: 'Our Space' },
    { id: 'craft', label: 'Our Craft' },
    { id: 'menu', label: 'The Menu' },
    { id: 'table', label: 'Reserve' },
  ];

  const activeIndex = chapters.findIndex((c) => c.id === activeSection);

  return (
    <div className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-50 flex-col items-center gap-3 pointer-events-none">
      {chapters.map((c, i) => (
        <div key={c.id} className="group flex items-center gap-2 flex-row-reverse">
          <span
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              i === activeIndex
                ? 'bg-[#b08d3e] scale-125 shadow-[0_0_10px_rgba(176,141,62,0.8)]'
                : i < activeIndex
                  ? 'bg-[#b08d3e]/60'
                  : 'bg-[#7d6a50]/30'
            }`}
          />
          <span
            className={`text-[10px] uppercase tracking-wider font-semibold text-stone-700 transition-opacity duration-300 ${
              i === activeIndex ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
            }`}
          >
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
}

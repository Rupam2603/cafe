'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MapPin, Clock, Locate } from 'lucide-react';
import { AuraHeader } from '@/components/aura/aura-header';
import { AuraFooter } from '@/components/aura/aura-footer';
import { getCurrentLocation } from '@/lib/location';
import {
  CAFE_FULL_ADDRESS,
  CAFE_LOCALITY_SHORT,
  CAFE_PHONE,
  googleMapsEmbedUrl,
  googleMapsDirectionUrl,
} from '@/lib/cafe-constants';

/** Location page imagery from the "Aura Cafe — Brewing Moments" design kit. */
const LOC1_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBRVTKBWGoaICmRLID4Q2JRe7EW6EvEnFWqdhjc9o0yTGo_Jl4cjZkH15svCHr44u4NnxW0GaIaxL45U_bYYaR7FI295tXOaO3G0ULlowOasYOmM5uoukramt9lCni5_vszLAYlhMZgPJPpOVMzBxr5jiGUB_LpJempHn9E2qNUtfX-o6MH-QVIlBLVvbv6_0jo1N4411xMBDW8ZWk8e6NFX7iJkCYkEeMsUqDdN68LrI_94Di2sRBldw';
const LOC2_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCvRTU60FPm01bTkOj9iHrauSZfavuvZxnman_eIe54AYS1QDqBYDdv6RryWXt4NjCdpvwnRWs9z_IiyDbGiOqli5Uwydf_KjTNkth7d4Bq1xJe4n2Inm2JIYhbMO_k0_N0V4a1xRHCnRIn5B4MAKGfkGdE2gQfIou1dxJMadpaR7bsmmF-FH-hacRa7U1pNgUohaaWChhcJlcORUnLRoTQJvu_NR8kZOMvJZf81Gv-oj_5UigAhU6nQQ';
const LOC3_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA7KvdAIhHuMUmp2EHbNVsSPKv5vThEeXYvP1o4PSFALUFTUcCPmYJ_0CO3_ib3b8VSOR2yCqLWNpk7nnqbAzyCuUMN42MGAglDxBB4QvbZ9XDwu_s5K-gOXuJ9fpnD3LP86qN_czneraL_tXMswbopjIh8nkJXNCM1N5GUsscQ-_FCNUdWybBr8AbNSD6lytkiFJExPrfekao_sqxLEI2lrfZh7rwlGa7POhwK5Ca096nsxE4Dg8jv5A';

const LOCATIONS = [
  {
    name: 'The Downtown Roastery',
    address: CAFE_FULL_ADDRESS,
    hours: 'Mon–Fri · 7am – 9pm',
    quote: 'Our original flagship — where the beans are roasted on-site every morning.',
    image: LOC1_IMG,
    flip: false,
  },
  {
    name: 'The Garden Pavilion',
    address: CAFE_FULL_ADDRESS,
    hours: 'Daily · 8am – 8pm',
    quote: 'A sun-drenched glasshouse for slow mornings and long conversations.',
    image: LOC2_IMG,
    flip: true,
  },
  {
    name: 'The Industrial Loft',
    address: CAFE_FULL_ADDRESS,
    hours: 'Mon–Sat · 7am – 10pm',
    quote: 'Exposed brick, late-night espressos, and our seasonal tasting menu.',
    image: LOC3_IMG,
    flip: false,
  },
];

export default function ContactPage() {
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    address: string;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFindMyLocation() {
    setLocating(true);
    setError(null);
    try {
      const result = await getCurrentLocation();
      setLocation(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to find your location.');
    } finally {
      setLocating(false);
    }
  }

  return (
    <div className="aura-home min-h-screen bg-[#fcf9f4] text-[#1c1c19]">
      <AuraHeader />

      {/* Header — Our Sanctuaries */}
      <section className="mx-auto w-full max-w-[1280px] px-5 py-20 text-center md:px-16 md:py-24">
        <h1 className="aura-display text-4xl font-bold tracking-tight text-[#33210d] md:text-6xl">
          Our Sanctuaries
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#4e453d]">
          Discover your perfect corner for slow living. Three spaces, one
          philosophy — warm coffee, honest food, and room to breathe.
        </p>
      </section>

      {/* Locations + Map */}
      <section className="mx-auto w-full max-w-[1280px] px-5 pb-24 md:px-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Location cards */}
          <div className="space-y-8 lg:col-span-7">
            {LOCATIONS.map((loc) => (
              <div
                key={loc.name}
                className={`flex flex-col overflow-hidden rounded-xl bg-[#f0ede9] shadow-[0_10px_30px_-10px_rgba(75,54,33,0.08)] transition hover:shadow-[0_20px_40px_-12px_rgba(75,54,33,0.18)] md:flex-row ${loc.flip ? 'md:flex-row-reverse' : ''}`}
              >
                <div className="relative min-h-[220px] md:w-2/5">
                  <Image
                    src={loc.image}
                    alt={loc.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-8 md:w-3/5">
                  <h2 className="aura-display text-2xl font-bold tracking-tight text-[#33210d]">
                    {loc.name}
                  </h2>
                  <div className="mt-3 flex items-center gap-2 text-sm text-[#4e453d]">
                    <MapPin className="h-4 w-4 text-[#4b3621]" />
                    {loc.address}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-sm text-[#4e453d]">
                    <Clock className="h-4 w-4 text-[#4b3621]" />
                    {loc.hours}
                  </div>
                  <p className="mt-5 border-l-2 border-[#d2c4ba] pl-4 text-sm italic leading-relaxed text-[#675d4e]">
                    {loc.quote}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Sticky map */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 h-[420px] overflow-hidden rounded-xl lg:h-[calc(100vh-140px)]">
              <iframe
                title="Aura Cafe location — Serampore, West Bengal"
                width="100%"
                height="100%"
                style={{ border: 0, width: '100%', height: '100%' }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={googleMapsEmbedUrl()}
              />
              <div className="absolute inset-x-0 bottom-0 bg-[rgba(246,243,238,0.9)] p-6 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <h3 className="aura-display text-xl font-bold text-[#33210d]">
                    Find Your Space
                  </h3>
                  <button
                    onClick={handleFindMyLocation}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#4b3621] px-3 py-1.5 text-xs font-medium text-[#efe0cd] transition hover:bg-[#33210d] disabled:cursor-wait disabled:opacity-60"
                    aria-label="Find my location"
                  >
                    <Locate className="h-3.5 w-3.5" />
                    {locating ? 'Locating…' : 'Find My Location'}
                  </button>
                </div>
                <p className="mt-1 text-sm text-[#4e453d]">
                  {location
                    ? `${location.address} · ${location.latitude.toFixed(4)}°, ${location.longitude.toFixed(4)}°`
                    : `${CAFE_FULL_ADDRESS} · ${CAFE_PHONE}`}
                </p>
                <a
                  href={googleMapsDirectionUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#4b3621] underline-offset-4 hover:text-[#33210d] hover:underline"
                >
                  <MapPin className="h-3 w-3" />
                  Get Directions
                </a>
                {error && (
                  <p className="mt-1 text-xs text-[#a84236]">{error}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AuraFooter />
    </div>
  );
}

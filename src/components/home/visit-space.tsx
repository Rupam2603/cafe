import Link from 'next/link';
import { Wifi, Armchair, Car, MapPin } from 'lucide-react';
import { googleMapsDirectionUrl } from '@/lib/cafe-constants';

// Interior imagery from the provided design (kept as-is)
const SPACE_IMG =
  'https://lh3.googleusercontent.com/aida/AP1WRLuXAoLhlTirQlQypk9pGBKjfe06y9MGrF1Gg8zs91uyXgt5Y_zm6G8DVac-ZZjLviySjH13zn5Al9M4ZA8tJorGUk24kzEeRhIlQ_p1Ew--nmHyLDRCLg5hgtPj769_vcs6AKoOQgRvuFVBV5rYNZyQH4cazDmI3Uno33kkfuL2LXJGj6eiTpJcGttCDjFmfH6k6CaMoj5UNC-Y6NsG6gjGzqHmBxtxmoCv1Z2fhUMqHHSuYvx09OPophTH';

const AMENITIES = [
  { icon: Wifi, label: 'High-speed Wi-Fi' },
  { icon: Armchair, label: 'Comfortable seating' },
  { icon: Car, label: 'Easy parking nearby' },
];

/** "Visit Our Space" — asymmetric split with amenities + interior photo. */
export function VisitSpace() {
  return (
    <section className="bg-[#f6f3ee] px-5 py-20 md:px-16 md:py-28">
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-12 md:grid-cols-2 md:gap-16">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6d6354]">
            The Atmosphere
          </span>
          <h2 className="aura-display mt-3 text-3xl font-bold tracking-tight text-[#33210d] md:text-[42px]">
            Visit Our Space
          </h2>
          <p className="mt-5 max-w-md text-[16px] leading-relaxed text-[#4e453d]">
            More than a café — a warm, plant-filled sanctuary where every
            detail is designed to slow you down. Stay a while, breathe, and let
            the coffee do the talking.
          </p>
          <ul className="mt-8 space-y-4">
            {AMENITIES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#efe0cd] text-[#33210d]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[15px] font-medium text-[#33210d]">
                  {label}
                </span>
              </li>
            ))}
          </ul>
          <a
            href={googleMapsDirectionUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-flex items-center gap-2 rounded-lg bg-[#4b3621] px-8 py-4 text-sm font-semibold uppercase tracking-[0.08em] text-[#efe0cd] transition hover:bg-[#33210d] active:scale-95"
          >
            <MapPin className="h-4 w-4" />
            Get Directions
          </a>
        </div>

        <div className="group relative overflow-hidden rounded-2xl soft-shadow">
          <div
            className="h-[360px] w-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105 md:h-[520px]"
            style={{ backgroundImage: `url(${SPACE_IMG})` }}
            role="img"
            aria-label="The warm, plant-filled interior of Aura Cafe"
          />
        </div>
      </div>
    </section>
  );
}

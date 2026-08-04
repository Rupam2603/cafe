import React from 'react';
import Link from 'next/link';
import { Coffee, MapPin, Phone, Mail, Clock, Award, Share2, Globe, MessageCircle, Navigation, BadgeCheck } from 'lucide-react';
import { CAFE_FULL_ADDRESS, CAFE_PHONE, CAFE_EMAIL, googleMapsDirectionUrl, GSTIN, FSSAI_BLURB } from '@/lib/cafe-constants';

export function Footer() {
  return (
    <footer className="border-t border-[#e8e4dd] bg-[#f0ede9]">
      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-16">
        <div className="grid grid-cols-1 gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4b3621] text-[#efe0cd]">
                <Coffee className="h-6 w-6 stroke-[2]" />
              </div>
              <div>
                <span className="aura-display block text-2xl font-bold tracking-tight text-[#33210d]">Aura Cafe</span>
                <span className="block text-[10px] font-medium uppercase tracking-[0.25em] text-[#675d4e]">Artisan Roastery</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#4e453d]">
              Crafting extraordinary coffee experiences, hand-laminated French viennoiserie, and gourmet farm-to-table cuisine in an immersive, warm atmosphere.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="rounded-lg bg-[#e5e2dd] p-2 text-[#4e453d] transition hover:bg-[#4b3621] hover:text-[#efe0cd]" aria-label="Share">
                <Share2 className="h-4 w-4" />
              </a>
              <a href="#" className="rounded-lg bg-[#e5e2dd] p-2 text-[#4e453d] transition hover:bg-[#4b3621] hover:text-[#efe0cd]" aria-label="Website">
                <Globe className="h-4 w-4" />
              </a>
              <a href="#" className="rounded-lg bg-[#e5e2dd] p-2 text-[#4e453d] transition hover:bg-[#4b3621] hover:text-[#efe0cd]" aria-label="Community">
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="aura-display mb-4 flex items-center gap-2 text-lg font-semibold text-[#33210d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4b3621]"></span>
              Explore Aura
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/menu" className="text-[#4e453d] transition hover:text-[#33210d]">Artisanal Menu</Link></li>
              <li><Link href="/about" className="text-[#4e453d] transition hover:text-[#33210d]">Our Roasting Philosophy</Link></li>
              <li><Link href="/reservations" className="text-[#4e453d] transition hover:text-[#33210d]">Table Reservations</Link></li>
              <li><Link href="/loyalty" className="text-[#4e453d] transition hover:text-[#33210d]">Aura Club & Rewards</Link></li>
              <li><Link href="/gift-cards" className="text-[#4e453d] transition hover:text-[#33210d]">Digital Gift Cards</Link></li>
              <li><Link href="/gallery" className="text-[#4e453d] transition hover:text-[#33210d]">Photo & Event Gallery</Link></li>
            </ul>
          </div>

          {/* Operating Hours */}
          <div>
            <h3 className="aura-display mb-4 flex items-center gap-2 text-lg font-semibold text-[#33210d]">
              <Clock className="h-4 w-4 text-[#4b3621]" />
              Hours & Service
            </h3>
            <ul className="space-y-2.5 text-sm text-[#4e453d]">
              <li className="flex justify-between border-b border-[#e8e4dd] pb-2">
                <span>Mon — Thu:</span>
                <span className="font-medium text-[#33210d]">07:00 AM – 09:00 PM</span>
              </li>
              <li className="flex justify-between border-b border-[#e8e4dd] pb-2">
                <span>Fri — Sat:</span>
                <span className="font-medium text-[#4b3621]">07:00 AM – 11:00 PM</span>
              </li>
              <li className="flex justify-between border-b border-[#e8e4dd] pb-2">
                <span>Sunday Brunch:</span>
                <span className="font-medium text-[#33210d]">08:00 AM – 08:00 PM</span>
              </li>
              <li className="flex items-center gap-1.5 pt-1 text-xs text-[#4b3621]">
                <Award className="h-4 w-4" />
                <span>Voted Best Specialty Roastery 2025</span>
              </li>
            </ul>
          </div>

          {/* Contact & Location */}
          <div>
            <h3 className="aura-display mb-4 flex items-center gap-2 text-lg font-semibold text-[#33210d]">
              <MapPin className="h-4 w-4 text-[#4b3621]" />
              Visit Us
            </h3>
            <ul className="space-y-3 text-sm text-[#4e453d]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#4b3621]" />
                <span>{CAFE_FULL_ADDRESS}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#4b3621]" />
                <span>{CAFE_PHONE}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#4b3621]" />
                <span>{CAFE_EMAIL}</span>
              </li>
              <li className="flex items-start gap-3 pt-1">
                <Navigation className="mt-0.5 h-5 w-5 shrink-0 text-[#4b3621]" />
                <a
                  href={googleMapsDirectionUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#33210d]"
                >
                  Get Directions
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#e8e4dd] py-8 text-xs text-[#7a7065] sm:flex-row">
          <p>© {new Date().getFullYear()} Aura Artisan Cafe & Roastery. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition hover:text-[#33210d]">Privacy Policy</Link>
            <Link href="/terms" className="transition hover:text-[#33210d]">Terms of Service</Link>
            <Link href="/refunds" className="transition hover:text-[#33210d]">Refund Policy</Link>
            <Link href="/shipping" className="transition hover:text-[#33210d]">Delivery Policy</Link>
          </div>
        </div>

        {/* 🇮🇳 Trust badges */}
        <div className="flex flex-col items-center justify-center gap-2 border-t border-[#e8e4dd] py-5 text-[11px] text-[#7a7065] sm:flex-row sm:gap-6">
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="h-3.5 w-3.5 text-[#4b3621]" />
            GSTIN: {GSTIN}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="h-3.5 w-3.5 text-[#4b3621]" />
            {FSSAI_BLURB}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="h-3.5 w-3.5 text-[#4b3621]" />
            Made in India 🇮🇳
          </span>
        </div>
      </div>
    </footer>
  );
}

import React from 'react';
import Link from 'next/link';
import { Coffee, MapPin, Phone, Mail, Clock, Award, Share2, Globe, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800/80 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-stone-950">
                <Coffee className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-white">AURA</span>
                <span className="block text-[10px] uppercase tracking-[0.25em] text-amber-400 font-medium">Artisan Roastery</span>
              </div>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Crafting extraordinary coffee experiences, hand-laminated French viennoiserie, and gourmet farm-to-table cuisine in an immersive luxury atmosphere.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="p-2 rounded-lg bg-stone-900 hover:bg-amber-500/20 hover:text-amber-400 text-stone-400 transition" aria-label="Share">
                <Share2 className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-stone-900 hover:bg-amber-500/20 hover:text-amber-400 text-stone-400 transition" aria-label="Website">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-stone-900 hover:bg-amber-500/20 hover:text-amber-400 text-stone-400 transition" aria-label="Community">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Explore Aura
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/menu" className="hover:text-amber-400 transition">Artisanal Menu</Link></li>
              <li><Link href="/about" className="hover:text-amber-400 transition">Our Roasting Philosophy</Link></li>
              <li><Link href="/reservations" className="hover:text-amber-400 transition">Table Reservations</Link></li>
              <li><Link href="/loyalty" className="hover:text-amber-400 transition">Aura Club & Rewards</Link></li>
              <li><Link href="/gift-cards" className="hover:text-amber-400 transition">Digital Gift Cards</Link></li>
              <li><Link href="/gallery" className="hover:text-amber-400 transition">Photo & Event Gallery</Link></li>
            </ul>
          </div>

          {/* Operating Hours */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Hours & Service
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="flex justify-between border-b border-stone-900 pb-2">
                <span>Mon — Thu:</span>
                <span className="font-medium text-stone-200">07:00 AM – 09:00 PM</span>
              </li>
              <li className="flex justify-between border-b border-stone-900 pb-2">
                <span>Fri — Sat:</span>
                <span className="font-medium text-amber-400">07:00 AM – 11:00 PM</span>
              </li>
              <li className="flex justify-between border-b border-stone-900 pb-2">
                <span>Sunday Brunch:</span>
                <span className="font-medium text-stone-200">08:00 AM – 08:00 PM</span>
              </li>
              <li className="pt-1 text-xs text-amber-500/90 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>Voted Best Specialty Roastery 2025</span>
              </li>
            </ul>
          </div>

          {/* Contact & Location */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              Visit Us
            </h3>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <span>482 Grand Avenue, Specialty District, Suite 100</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>+1 (555) 839-2049</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>hello@auraartisancafe.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-stone-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Aura Artisan Cafe & Roastery. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-stone-300 transition">Privacy Policy</a>
            <a href="#" className="hover:text-stone-300 transition">Terms of Service</a>
            <a href="#" className="hover:text-stone-300 transition">Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

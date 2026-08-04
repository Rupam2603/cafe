'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER } from '@/lib/cafe-constants';

/**
 * Floating WhatsApp order/enquiry button shown on all non-admin pages.
 * Deep-links to wa.me with a pre-filled greeting.
 */
export function WhatsAppButton() {
  const pathname = usePathname();
  // Hide on transactional/admin pages to avoid clashing with dashboards.
  if (pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/register')) {
    return null;
  }

  const message = encodeURIComponent('Hello Aura Cafe! I would like to place an order / ask a question.');
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className="group fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition-all hover:scale-105 hover:bg-[#1eb857]"
    >
      <MessageCircle className="h-7 w-7" />
      <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-[#4b3621] px-3 py-1.5 text-xs font-semibold text-[#efe0cd] opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
        Order on WhatsApp
      </span>
    </a>
  );
}

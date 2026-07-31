import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact & Location | Aura Artisan Cafe',
  description: 'Visit our roastery or get in touch. Find our location, opening hours, and contact details.',
  openGraph: {
    title: 'Contact Aura Artisan Cafe',
    description: 'We would love to hear from you. Visit us or send a message.',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

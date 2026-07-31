import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Artisan Menu | Aura Cafe & Specialty Roastery',
  description: 'Explore our curated menu of single-origin coffees, handcrafted French pastries, and gourmet brunch options available for pickup or dine-in.',
  openGraph: {
    title: 'Artisan Menu | Aura Cafe',
    description: 'Order ahead for pickup or delivery. Freshly roasted coffee and artisan food.',
  },
};

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

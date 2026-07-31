import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Loyalty Rewards | Aura Artisan Cafe',
  description: 'Join the Aura Artisan Club. Earn points on every purchase and redeem them for free coffee, pastries, and exclusive member perks.',
  openGraph: {
    title: 'Loyalty Rewards | Aura Artisan Cafe',
    description: 'Earn points and get free coffee with the Aura Artisan Club.',
  },
};

export default function LoyaltyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

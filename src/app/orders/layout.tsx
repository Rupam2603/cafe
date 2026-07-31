import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Order History & Tracking | Aura Artisan Cafe',
  description: 'View your order history, track live order status, and get receipts from Aura Artisan Cafe.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

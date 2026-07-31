import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/providers/cart-provider';
import { RoleProvider } from '@/components/providers/role-provider';
import { AuthProvider } from '@/components/providers/auth-provider';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { CartDrawer } from '@/components/layout/cart-drawer';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata: Metadata = {
  title: 'Aura Artisan Cafe & Specialty Roastery | Handcrafted Coffee & Gourmet Dining',
  description: 'Experience single-origin coffees, hand-laminated viennoiserie, and farm-to-table brunch in a luxury modern roastery atmosphere. Order online for pickup or reserve a table.',
  keywords: ['specialty coffee', 'artisan cafe', 'viennoiserie', 'farm-to-table brunch', 'online coffee ordering', 'table reservation'],
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    title: 'Aura Artisan Cafe & Specialty Roastery',
    description: 'Elevated coffee culture & gourmet artisanal bakery in an immersive setting.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen flex flex-col selection:bg-amber-500 selection:text-stone-950">
        <AuthProvider>
          <RoleProvider>
            <CartProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <CartDrawer />
            </CartProvider>
          </RoleProvider>
        </AuthProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}

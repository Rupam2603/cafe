import type { Metadata } from 'next';
import './globals.css';
import { Playfair_Display, Montserrat } from 'next/font/google';
import { CartProvider } from '@/components/providers/cart-provider';
import { RoleProvider } from '@/components/providers/role-provider';
import { AuthProvider } from '@/components/providers/auth-provider';
import { HeaderGate } from '@/components/layout/header-gate';
import { FooterGate } from '@/components/layout/footer-gate';
import { CartDrawer } from '@/components/layout/cart-drawer';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['600', '700'],
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['400', '600'],
  display: 'swap',
});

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
    <html lang="en" className={`${playfair.variable} ${montserrat.variable}`}>
      <body className="antialiased flex min-h-screen flex-col bg-[#fcf9f4] text-[#1c1c19] selection:bg-[#4b3621] selection:text-[#efe0cd]">
        <AuthProvider>
          <RoleProvider>
            <CartProvider>
              <HeaderGate />
              <main className="flex-1">{children}</main>
              <FooterGate />
              <CartDrawer />
            </CartProvider>
          </RoleProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

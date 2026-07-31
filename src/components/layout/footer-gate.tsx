'use client';

import { usePathname } from 'next/navigation';
import { Footer } from '@/components/layout/footer';
import { isDesignRoute } from '@/components/aura/design-routes';

/**
 * Renders the global dark footer on every page EXCEPT the routes that use the
 * new light "Aura Cafe — Brewing Moments" design system. Those pages render
 * their own AuraFooter.
 */
export function FooterGate() {
  const pathname = usePathname();

  if (isDesignRoute(pathname)) return null;

  return <Footer />;
}

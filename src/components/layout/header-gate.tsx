'use client';

import { usePathname } from 'next/navigation';
import { Header } from './header';
import { isDesignRoute } from '@/components/aura/design-routes';

/**
 * Renders the global dark header on every page EXCEPT the routes that use the
 * new light "Aura Cafe — Brewing Moments" design system. Those pages render
 * their own AuraHeader (or suppress the nav entirely for transactional pages).
 */
export function HeaderGate() {
  const pathname = usePathname();

  if (isDesignRoute(pathname)) return null;

  return <Header />;
}

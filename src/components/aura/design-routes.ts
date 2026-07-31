/**
 * Routes that use the new light "Aura Cafe — Brewing Moments" design system.
 * The global dark header/footer are hidden on these routes; each page renders
 * its own AuraHeader / AuraFooter (or suppresses the nav, e.g. login/register).
 */
export const DESIGN_ROUTES = ['/', '/menu', '/about', '/contact', '/login', '/register', '/gallery', '/reservations'];

export function isDesignRoute(pathname: string): boolean {
  return DESIGN_ROUTES.includes(pathname);
}

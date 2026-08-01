/**
 * Canonical site URL for SEO (sitemap, robots, emails, OG tags).
 * Set NEXT_PUBLIC_SITE_URL to the client's production domain.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  'https://aura-cafe.vercel.app';

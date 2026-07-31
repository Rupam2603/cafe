import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const adminPaths = ['/admin'];
const staffPaths = ['/staff'];

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const pathname = req.nextUrl.pathname;
  const userRole = req.auth?.user?.role || 'customer';

  // If user is already logged in and hits /login or /register, redirect to admin dashboard or home
  if (isLoggedIn && (pathname === '/login' || pathname === '/register')) {
    const callbackUrl = req.nextUrl.searchParams.get('callbackUrl') || (userRole === 'admin' || userRole === 'staff' ? '/admin' : '/');
    return NextResponse.redirect(new URL(callbackUrl, req.nextUrl));
  }

  const isOnAdminPath = adminPaths.some((path) => pathname.startsWith(path));
  const isOnStaffPath = staffPaths.some((path) => pathname.startsWith(path));

  // Require authentication only for admin or staff routes
  if (isOnAdminPath || isOnStaffPath) {
    if (!isLoggedIn) {
      const callbackUrl = pathname + req.nextUrl.search;
      return NextResponse.redirect(new URL(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`, req.nextUrl));
    }

    if (isOnAdminPath && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/', req.nextUrl));
    }

    if (isOnStaffPath && !['admin', 'staff'].includes(userRole)) {
      return NextResponse.redirect(new URL('/', req.nextUrl));
    }
  }

  // All customer pages (home, menu, reservations, about, gallery, contact, etc.) are public
  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - .well-known (security headers, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|woff|woff2)$|\\.well-known).*)',
  ],
};
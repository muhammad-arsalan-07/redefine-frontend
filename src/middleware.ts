import { NextResponse, type NextRequest } from 'next/server';

export const ADMIN_COOKIE_NAME = 'rd_admin_token';
export const INSTITUTE_COOKIE_NAME = 'rd_institute_token';

/**
 * UX-only redirects for protected portals.
 *
 * NOTE: Real authorization is enforced by the backend (NestJS JwtAuthGuard)
 * on every API route. This middleware only checks for cookie presence to give
 * unauthenticated users a fast redirect before the client-side shells run; it
 * never verifies the JWT signature or account status.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /admin routes, excluding /admin/login
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const hasAuthCookie = request.cookies.has(ADMIN_COOKIE_NAME);
    if (!hasAuthCookie) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect /institute routes, excluding /institute/login
  const isInstituteRoute = pathname === '/institute' || pathname.startsWith('/institute/');
  if (isInstituteRoute && pathname !== '/institute/login') {
    const hasAuthCookie = request.cookies.has(INSTITUTE_COOKIE_NAME);
    if (!hasAuthCookie) {
      const loginUrl = new URL('/institute/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/institute/:path*'],
};

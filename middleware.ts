import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
  id: string;
  email: string;
  role: string;
  tenantId?: string;
  exp?: number;
  iat?: number;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/login',
    '/register',
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/logout',
  ];

  // Check if the route is public
  const isPublicRoute = publicRoutes.some((route) => pathname === route);

  // Get session cookie
  const session = request.cookies.get('session')?.value;

  // If no session and trying to access protected route, redirect to login
  if (!session && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // If has session, decode and check expiration
  if (session) {
    try {
      const decoded = jwtDecode<DecodedToken>(session);

      // Check if token is expired
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        // Token expired, clear cookie and redirect to login
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('session');
        return response;
      }

      // Redirect authenticated users away from public auth pages
      if (pathname === '/login' || pathname === '/register') {
        const role = decoded.role;
        const redirectPath = role === 'admin' ? '/admin' : '/rental';
        return NextResponse.redirect(new URL(redirectPath, request.url));
      }

      // Role-based access control
      const role = decoded.role;

      // Admin routes protection
      if (pathname.startsWith('/admin') && role !== 'admin') {
        return NextResponse.redirect(new URL('/rental', request.url));
      }

      // Rental routes protection (all authenticated non-admin users)
      if (pathname.startsWith('/rental') && role === 'admin') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    } catch (error) {
      console.error('Middleware JWT decode error:', error);
      // Invalid token, clear cookie and redirect to login
      if (!isPublicRoute) {
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('session');
        return response;
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};


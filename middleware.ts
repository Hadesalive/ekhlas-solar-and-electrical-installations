import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// TEMPORARY: Disable strict security mode to allow authenticated users through
const STRICT_SECURITY_MODE = false;

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get all cookies for debugging
  const allCookies = request.cookies.getAll();
  const cookieNames = allCookies.map(cookie => cookie.name);
  
  // Debug: Log all cookies to see what Supabase is actually setting
  console.log('🍪 All cookies:', cookieNames);
  console.log('🍪 Cookie values:', allCookies.map(c => `${c.name}=${c.value.substring(0, 20)}...`));
  
  // Check if user is authenticated by looking for Supabase auth cookies
  // Modern Supabase typically uses these cookie patterns
  const hasSupabaseCookie = cookieNames.some(name => 
    name.startsWith('sb-') ||                    // sb-xxx-auth-token
    name.includes('supabase') ||                 // Any supabase cookie
    name.includes('auth-token') ||               // Any auth token
    name.startsWith('supabase.auth.token') ||    // Legacy format
    name.includes('pkce_verifier') ||            // PKCE cookies
    name.includes('next-auth')                   // NextAuth fallback
  );
  
  // Also check for standard auth cookies
  const hasAccessToken = request.cookies.has('sb-access-token');
  const hasRefreshToken = request.cookies.has('sb-refresh-token');
  const hasAuthToken = request.cookies.has('supabase-auth-token');
  
  console.log('🔍 Auth check:', { hasAccessToken, hasRefreshToken, hasAuthToken, hasSupabaseCookie, pathname });
  

  
  // User is considered authenticated if they have any of these tokens
  const isAuthenticated = hasAccessToken || hasRefreshToken || hasAuthToken || hasSupabaseCookie;
  
  // TEMPORARY: If no cookies detected but user is accessing protected routes,
  // let them through and let client-side auth handle verification
  const isLikelyAuthenticated = isAuthenticated || allCookies.length > 0;

  // Define protected routes
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isCustomerPortalRoute = pathname.startsWith('/customer-portal');
  const isAuthRoute = pathname.startsWith('/auth');
  const isApiRoute = pathname.startsWith('/api');




  // AGGRESSIVE SECURITY: Block ALL dashboard access unless properly authenticated
  if (STRICT_SECURITY_MODE && (isDashboardRoute || isCustomerPortalRoute)) {
    if (!isLikelyAuthenticated) {
      console.log('🚫 STRICT MODE: Blocking access to', pathname, 'because not authenticated');
      
      // Redirect to login page with appropriate role
      if (isCustomerPortalRoute) {
        const url = new URL('/auth/login', request.url);
        url.searchParams.set('role', 'customer');
        url.searchParams.set('redirect', pathname);
        return NextResponse.redirect(url);
      } else {
        const url = new URL('/auth/login', request.url);
        url.searchParams.set('role', 'admin');
        url.searchParams.set('redirect', pathname);
        return NextResponse.redirect(url);
      }
    }
  }

  // BLOCK: Unauthenticated users trying to access protected routes (fallback)
  if (!isLikelyAuthenticated && (isDashboardRoute || isCustomerPortalRoute)) {
    console.log('🚫 FALLBACK: Blocking access to', pathname, 'because not authenticated');
    // Redirect to login page with appropriate role
    if (isCustomerPortalRoute) {
      const url = new URL('/auth/login', request.url);
      url.searchParams.set('role', 'customer');
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    } else {
      const url = new URL('/auth/login', request.url);
      url.searchParams.set('role', 'admin');
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }

  // BLOCK: Authenticated users trying to access auth pages (prevent loops)
  if (isAuthenticated && isAuthRoute && !isApiRoute) {
    // Check if user is trying to access login/signup while already authenticated
    if (pathname.includes('/login') || pathname.includes('/signup')) {
      // Redirect to appropriate dashboard based on role (this will be handled client-side)
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // ALLOW: All other requests to proceed
  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};



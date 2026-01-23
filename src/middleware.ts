import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const session = request.cookies.get('session');
  
  // Protect dashboard routes
  if (request.nextUrl.pathname.startsWith('/dashboard') || request.nextUrl.pathname.startsWith('/tickets')) {
    if (!session) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    
    const payload = await verifyToken(session.value);
    if (!payload) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Redirect to dashboard if already logged in and visiting home
  if (request.nextUrl.pathname === '/' && session) {
     const payload = await verifyToken(session.value);
     if (payload) {
       return NextResponse.redirect(new URL('/dashboard', request.url));
     }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/tickets/:path*', '/'],
};

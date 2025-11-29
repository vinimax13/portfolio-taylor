import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Check if the request is for the admin area
    if (request.nextUrl.pathname.startsWith('/nitro-repacks/admin')) {
        // Exclude the login page itself to avoid infinite loops
        if (request.nextUrl.pathname === '/nitro-repacks/admin/login') {
            return NextResponse.next();
        }

        // Check for the session cookie
        const sessionCookie = request.cookies.get('customer_session');

        if (!sessionCookie) {
            // Redirect to admin login if no session exists
            const loginUrl = new URL('/nitro-repacks/admin/login', request.url);
            // Optional: Add return URL
            loginUrl.searchParams.set('from', request.nextUrl.pathname);
            return NextResponse.redirect(loginUrl);
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};

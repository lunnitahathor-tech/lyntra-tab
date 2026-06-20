/**
 * LYNTRA OS — Edge Middleware (BYOD Multi-Tenant)
 * Intercepts all /dashboard and /api routes to:
 *  1. Resolve the tenant from the request
 *  2. Inject X-Tenant-Id header so Server Components/API Routes don't re-resolve
 *  3. Redirect unauthenticated/unknown tenants to /onboarding or return 401
 *
 * This file runs in the Vercel Edge Runtime — no Node.js APIs allowed.
 */

import { NextRequest, NextResponse } from 'next/server';
import { resolveTenant } from '@/lib/tenant';

export async function middleware(request: NextRequest): Promise<NextResponse> {
    const { pathname } = request.nextUrl;

    // ── Resolve the tenant ─────────────────────────────────────────────────────
    const tenant = await resolveTenant(request).catch((err: unknown) => {
        console.error('[Middleware] Tenant resolution threw:', err);
        return null;
    });

    // ── No tenant found ────────────────────────────────────────────────────────
    if (!tenant) {
        // API routes get a 401 JSON response
        if (pathname.startsWith('/api/')) {
            return NextResponse.json(
                { error: 'Tenant not found. Configure your connection at /onboarding.' },
                { status: 401 }
            );
        }

        // Dashboard routes redirect to onboarding
        const onboardingUrl = request.nextUrl.clone();
        onboardingUrl.pathname = '/onboarding';
        // Preserve the intended destination so onboarding can redirect back
        onboardingUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(onboardingUrl);
    }

    // ── Tenant resolved — inject identity header ────────────────────────────────
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('X-Tenant-Id', tenant.tenantId);
    requestHeaders.set('X-Tenant-Slug', tenant.slug);

    return NextResponse.next({
        request: { headers: requestHeaders },
    });
}

// ── Route matcher ──────────────────────────────────────────────────────────────
export const config = {
    matcher: [
        '/dashboard/:path*',
        '/api/:path*',
    ],
};

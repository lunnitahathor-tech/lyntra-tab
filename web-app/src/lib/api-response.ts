import { NextResponse } from 'next/server';

/**
 * Standard API Response Format
 */
export interface ApiResponse<T = any> {
    ok: boolean;
    data?: T;
    error?: string;
}

/**
 * Returns a standard 200 OK response
 */
export function okResponse<T>(data: T) {
    return NextResponse.json({
        ok: true,
        data
    });
}

/**
 * Returns a 400 Bad Request response
 */
export function badRequestResponse(message: string) {
    return NextResponse.json({
        ok: false,
        error: message
    }, { status: 400 });
}

/**
 * Returns a 403 Forbidden response
 */
export function forbiddenResponse(message: string = 'Forbidden') {
    return NextResponse.json({
        ok: false,
        error: message
    }, { status: 403 });
}

/**
 * Returns a 401 Unauthorized response specifically for missing tenant context
 */
export function tenantRequiredResponse() {
    return NextResponse.json({
        ok: false,
        error: 'Tenant context required. Ensure subdomain or tenant-slug header is present.'
    }, { status: 401 });
}

/**
 * Returns a 500 Internal Server Error response
 */
export function serverErrorResponse(message: string = 'Internal Server Error') {
    return NextResponse.json({
        ok: false,
        error: message
    }, { status: 500 });
}

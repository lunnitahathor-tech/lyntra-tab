import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from "@/lib/rbac";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser(request);

        if (!user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        // Return normalized data for the frontend contexts
        return NextResponse.json({
            success: true,
            data: {
                ...user,
                name: user.fullName || "Lyntra User",
                // Legacy compatibility fields if needed
                avatar_id: '01',
                accent_color: 'oklch(0.45 0.25 280)',
                settings_view_mode: 'cards'
            }
        });

    } catch (e: any) {
        console.error('[API][USER_ME] Critical Error:', e.message);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}

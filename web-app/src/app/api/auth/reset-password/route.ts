import { NextResponse } from 'next/server';
import { lyntraSupabase } from '@/lib/supabase';
import { emailService } from '@/lib/email-service';
import crypto from 'crypto';

export async function POST(request: Request) {
    try {
        const { email, token, newPassword, action } = await request.json();

        if (action === 'request') {
            // 1. Request Password Reset
            if (!email) {
                return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
            }

            // Find user
            const { data: user } = await lyntraSupabase
                .from('eth_users')
                .select('id, preferred_language')
                .eq('email', email)
                .single();

            // Always return success to prevent email enumeration
            if (!user) {
                return NextResponse.json({ success: true });
            }

            // Generate token
            const resetToken = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 3600000); // 1 hour

            // Store token
            const { error: dbError } = await lyntraSupabase
                .from('eth_password_resets')
                .insert({
                    user_id: user.id,
                    token: resetToken,
                    expires_at: expiresAt.toISOString()
                });

            if (dbError) {
                console.error('Error storing token:', dbError);
                return NextResponse.json({ success: false, error: 'Internal error' }, { status: 500 });
            }

            // Send email
            const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`;
            await emailService.sendPasswordResetEmail(email, resetLink, user.preferred_language as 'es' | 'en');

            return NextResponse.json({ success: true });

        } else if (action === 'reset') {
            // 2. Reset Password
            if (!token || !newPassword) {
                return NextResponse.json({ success: false, error: 'Token and password are required' }, { status: 400 });
            }

            // Verify token
            const { data: resetData, error: tokenError } = await lyntraSupabase
                .from('eth_password_resets')
                .select('user_id, expires_at, used')
                .eq('token', token)
                .single();

            if (tokenError || !resetData) {
                return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 400 });
            }

            if (resetData.used) {
                return NextResponse.json({ success: false, error: 'Token already used' }, { status: 400 });
            }

            if (new Date(resetData.expires_at) < new Date()) {
                return NextResponse.json({ success: false, error: 'Token expired' }, { status: 400 });
            }

            // Update password using RPC or direct insert (since we are server-side)
            // We'll use the authService logic but implemented here for server-side
            // Actually, we can just insert into eth_user_passwords directly since we have the user_id

            // Hash password (using bcryptjs on server side is fine, but we need to match DB expectation)
            // Wait, our DB expects pgcrypto 'bf' (Blowfish) which is bcrypt.
            // We can use the setPassword logic from auth-service if we import it, but auth-service is client-side?
            // No, auth-service uses lyntraSupabase client.
            // Let's use a direct SQL query to insert the password using pgcrypto to be 100% safe and consistent with migration 005/006.

            const { error: updateError } = await lyntraSupabase.rpc('reset_user_password', {
                p_user_id: resetData.user_id,
                p_new_password: newPassword
            });

            // If RPC doesn't exist (we didn't create it yet), fallback to manual insert
            if (updateError) {
                // We need to create this RPC or do it manually.
                // Let's create a quick RPC in the migration or just do it here if we can.
                // Since we can't easily execute raw SQL from here without an RPC, we should rely on an RPC.
                // I'll add the RPC to the migration file 006.
                return NextResponse.json({ success: false, error: 'System update required (RPC missing)' }, { status: 500 });
            }

            // Mark token as used
            await lyntraSupabase
                .from('eth_password_resets')
                .update({ used: true })
                .eq('token', token);

            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });

    } catch (error: any) {
        console.error('Reset password error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}


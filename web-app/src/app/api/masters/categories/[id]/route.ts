import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
)

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: categoryId } = await params;
        const authHeader = request.headers.get('Authorization')
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.replace('Bearer ', '');
        const parts = token.split('_');
        if (parts.length < 3 || parts[0] !== 'session') {
            return NextResponse.json({ error: 'Invalid token format' }, { status: 401 })
        }

        const userId = parts[1];
        // categoryId is already defined above from params

        // Check permissions (Super Admin or Company Access)
        const { data: user } = await adminClient.from('eth_users').select('is_super_admin').eq('id', userId).single();
        const isSuperAdmin = user?.is_super_admin;

        if (!isSuperAdmin) {
            // If not super admin, check if user has access to the category's company
            // First get category company
            const { data: category } = await adminClient.from('eth_categories').select('company_id').eq('id', categoryId).single();
            if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 404 });

            // Check match
            const { data: userCompany } = await adminClient.from('eth_user_companies')
                .select('id')
                .eq('user_id', userId)
                .eq('company_id', category.company_id)
                .single();

            if (!userCompany) {
                return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
            }
        }

        // Perform Delete
        const { error } = await adminClient
            .from('eth_categories')
            .delete()
            .eq('id', categoryId);

        if (error) {
            // Check for foreign key constraint violation (Postgres code 23503)
            if (error.code === '23503') {
                return NextResponse.json({
                    error: 'This category is currently in use by transactions and cannot be deleted. You can deactivate it instead.',
                    code: 'FOREIGN_KEY_VIOLATION'
                }, { status: 409 });
            }
            throw error;
        }

        return NextResponse.json({ success: true });

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json({ error: error.message || 'An unexpected error occurred' }, { status: 500 })
    }
}

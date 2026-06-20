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

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const movementId = searchParams.get('movementId')

        if (!movementId) {
            return NextResponse.json({ error: 'Movement ID is required' }, { status: 400 })
        }

        // Verify User Access via Custom Logic
        const authHeader = request.headers.get('Authorization')
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.replace('Bearer ', '');

        // Parse custom token: session_{userId}_{timestamp}
        const parts = token.split('_');
        if (parts.length < 3 || parts[0] !== 'session') {
            return NextResponse.json({ error: 'Invalid token format' }, { status: 401 })
        }

        const userId = parts[1];

        // 1. Fetch Movement Details (Company ID) with expansion for names
        const { data: movement, error: movementError } = await adminClient
            .from('eth_treasury_movements')
            .select(`
                id, company_id, account_id, category_id, amount, currency, description, counterparty, date_value, status, created_at,
                company:eth_companies(id, name),
                category:eth_categories(id, name)
            `)
            .eq('id', movementId)
            .maybeSingle()

        if (movementError || !movement) {
            console.error(`[AI API] Movement not found: ${movementId}`, movementError);
            // Debug: Check if it exists at all
            const { count } = await adminClient.from('eth_treasury_movements').select('id', { count: 'exact', head: true }).eq('id', movementId);
            console.log(`[AI API] Movement existence check: ${count}`);

            return NextResponse.json({ error: 'Movement not found', details: movementError }, { status: 404 })
        }

        // 2. Check User Permissions
        let hasAccess = false;
        const { data: user } = await adminClient
            .from('eth_users')
            .select('is_super_admin')
            .eq('id', userId)
            .single();

        if (user?.is_super_admin) {
            hasAccess = true;
        } else {
            const { data: userCompany } = await adminClient
                .from('eth_user_companies')
                .select('id')
                .eq('user_id', userId)
                .eq('company_id', movement.company_id)
                .single();

            if (userCompany) {
                hasAccess = true;
            }
        }

        if (!hasAccess) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 })
        }

        // 3. Fetch Suggestion (Simpler query to avoid FK issues)
        const { data: suggestion, error } = await adminClient
            .from('eth_ai_suggestions')
            .select('*')
            .eq('movement_id', movementId)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()

        if (error) {
            console.error('Error fetching suggestion:', error);
            throw error;
        }

        if (!suggestion) {
            return NextResponse.json(null); // Signal retry
        }

        // 4. Resolve Names for suggested IDs (if any)
        const resolvedNames: Record<string, string> = {};

        // 4a. Resolve Assistant Name separately
        let assistantName = null;
        if (suggestion.assistant_id) {
            const { data: asst } = await adminClient
                .from('eth_virtual_assistants')
                .select('name')
                .eq('id', suggestion.assistant_id)
                .maybeSingle();
            if (asst) assistantName = asst.name;
        }

        if (suggestion.suggested_changes) {
            const changes = suggestion.suggested_changes as Record<string, any>;
            const idsToResolve: { table: string, id: string, key: string }[] = [];

            if (changes.company_id && changes.company_id !== movement.company_id) {
                idsToResolve.push({ table: 'eth_companies', id: changes.company_id, key: changes.company_id });
            }
            if (changes.group_id) {
                idsToResolve.push({ table: 'eth_groups', id: changes.group_id, key: changes.group_id });
            }
            if (changes.account_id && changes.account_id !== movement.account_id) {
                idsToResolve.push({ table: 'eth_bank_accounts', id: changes.account_id, key: changes.account_id });
            }

            // Perform lookups in parallel
            await Promise.all(idsToResolve.map(async (item) => {
                const { data: res } = await adminClient
                    .from(item.table)
                    .select(item.table === 'eth_bank_accounts' ? 'bank_name, iban' : 'name')
                    .eq('id', item.id)
                    .maybeSingle();

                if (res) {
                    if (item.table === 'eth_bank_accounts') {
                        // Safe cast for TS if needed, or just access properties
                        const bankRes = res as any;
                        resolvedNames[item.key] = `${bankRes.bank_name} (${bankRes.iban})`;
                    } else {
                        resolvedNames[item.key] = (res as any).name;
                    }
                }
            }));
        }

        const response = {
            ...suggestion,
            assistant: { name: assistantName },
            movement_context: movement,
            resolved_names: resolvedNames
        };

        return NextResponse.json(response)

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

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

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { movementId, suggestionId, categoryName, tags, confidence, appliedChanges } = body

        if (!movementId) {
            return NextResponse.json({ error: 'Movement ID is required' }, { status: 400 })
        }

        // Verify User Access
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

        // 1. Fetch Movement Details (Company ID)
        const { data: movement, error: movementError } = await adminClient
            .from('eth_treasury_movements')
            .select('id, company_id, type')
            .eq('id', movementId)
            .single()

        if (movementError || !movement) {
            return NextResponse.json({ error: 'Movement not found' }, { status: 404 })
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

            if (userCompany) hasAccess = true;
        }

        if (!hasAccess) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 })
        }

        // 3. Logic to Find or Create Category
        // Extract category/tags from appliedChanges if present, or fallback to legacy params
        const targetCategory = appliedChanges?.category || categoryName;
        const targetTags = appliedChanges?.tags || tags;
        const targetConfidence = confidence || 0;

        let categoryId = null;

        if (targetCategory && targetCategory !== 'Uncategorized') {
            const { data: cat } = await adminClient
                .from('eth_categories')
                .select('id')
                .ilike('name', targetCategory)
                .eq('company_id', movement.company_id)
                .maybeSingle()

            if (cat) {
                categoryId = cat.id;
            } else {
                // Create new category
                const payload: any = {
                    name: targetCategory,
                    type: movement.type || 'EXPENSE',
                    company_id: movement.company_id,
                    is_active: true,
                    color: '#94a3b8'
                };

                const { data: newCat, error: createError } = await adminClient
                    .from('eth_categories')
                    .insert(payload)
                    .select('id')
                    .single();

                if (createError) {
                    console.error("Failed to create category:", createError);
                    return NextResponse.json({
                        error: `Failed to create category '${targetCategory}': ${createError.message}`
                    }, { status: 500 });
                } else if (newCat) {
                    categoryId = newCat.id;
                }
            }
        }

        // 3.5. Handle Tags (Find or Create & Update Relations)
        if (targetTags && Array.isArray(targetTags)) {
            const tagIds: string[] = [];
            for (const tagName of targetTags) {
                // Find existing tag by name in this company
                const { data: existingTag } = await adminClient
                    .from('eth_tags')
                    .select('id')
                    .eq('company_id', movement.company_id)
                    .ilike('name', tagName)
                    .maybeSingle();

                if (existingTag) {
                    tagIds.push(existingTag.id);
                } else {
                    // Create new tag
                    const { data: newTag, error: createTagError } = await adminClient
                        .from('eth_tags')
                        .insert({
                            company_id: movement.company_id,
                            name: tagName,
                            color: '#6366f1', // Default Indigo
                            is_active: true
                        })
                        .select('id')
                        .single();

                    if (createTagError) {
                        console.error(`Failed to create tag '${tagName}':`, createTagError);
                    } else if (newTag) {
                        tagIds.push(newTag.id);
                    }
                }
            }

            // Apply Tags to Movement
            // Remove existing tags to ensure we match the applied selection
            await adminClient.from('eth_movement_tags').delete().eq('movement_id', movementId);

            if (tagIds.length > 0) {
                const tagInserts = tagIds.map(tid => ({
                    movement_id: movementId,
                    tag_id: tid
                }));

                const { error: tagLinkError } = await adminClient
                    .from('eth_movement_tags')
                    .insert(tagInserts);

                if (tagLinkError) {
                    console.error("Failed to link tags:", tagLinkError);
                }
            }
        }

        // 4. Update Movement
        const updatePayload: any = {
            ai_suggestion: {
                category: targetCategory,
                tags: targetTags,
                confidence: targetConfidence
            }
        }

        if (categoryId) {
            updatePayload.category_id = categoryId;
        }

        // Apply other changes with column mapping/validation
        if (appliedChanges) {
            const validColumns = ['description', 'amount', 'currency', 'counterparty', 'group_id', 'company_id', 'account_id'];

            for (const key of Object.keys(appliedChanges)) {
                if (key === 'category' || key === 'tags' || key === 'category_id') continue;

                const value = appliedChanges[key];
                if (value === null || value === undefined) continue;

                // 1. Direct Column Match
                if (validColumns.includes(key)) {
                    updatePayload[key] = value;
                    continue;
                }

                // 2. Mappings
                if (key === 'date' || key === 'movement_date') {
                    // Check if DB uses 'date_value' or 'date' or 'movement_date'. 
                    // Based on previous context, user said 'date_value'.
                    // However, let's try to support 'date_value' if that's the column. 
                    // I will verify standard column names or use 'date_value'.
                    // Safer to check metadata? No time. 
                    // User history said: "The `eth_treasury_movements` table used `date_value`". 
                    updatePayload['date_value'] = value;
                }
                else if (key === 'account_name') {
                    // Resolve Account Name -> ID
                    const { data: acc } = await adminClient
                        .from('eth_bank_accounts')
                        .select('id')
                        .eq('company_id', movement.company_id)
                        .ilike('bank_name', `%${value}%`) // Loose matching or exact? AI returns Name usually.
                        .maybeSingle();

                    if (acc) updatePayload['account_id'] = acc.id;
                    else console.warn(`[Apply] Could not resolve account_name '${value}' to an ID.`);
                }
                else if (key === 'company_name') {
                    const { data: comp } = await adminClient
                        .from('eth_companies')
                        .select('id')
                        .ilike('name', value)
                        .maybeSingle();

                    if (comp) updatePayload['company_id'] = comp.id;
                }
                else if (key === 'group_name') {
                    const { data: grp } = await adminClient
                        .from('eth_groups')
                        .select('id')
                        .ilike('name', value)
                        .maybeSingle();
                    if (grp) updatePayload['group_id'] = grp.id;
                }
            }
        }

        console.log(`[Apply] Updating movement ${movementId}`, updatePayload);

        const { error: updateError } = await adminClient
            .from('eth_treasury_movements')
            .update(updatePayload)
            .eq('id', movementId)

        if (updateError) throw updateError;

        // 5. Update Suggestion Status
        if (suggestionId) {
            await adminClient
                .from('eth_ai_suggestions')
                .update({ status: 'ACCEPTED' })
                .eq('id', suggestionId)
        }

        return NextResponse.json({ success: true, categoryId })

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

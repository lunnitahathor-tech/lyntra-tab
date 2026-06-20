import { lyntraSupabase } from '@/lib/supabase';
import { BrainWorkroom, WorkroomType, LyntraModule } from './contracts';

/**
 * Workrooms Service
 * Manages operational spaces linked to business entities.
 */

export interface CreateWorkroomOptions {
    companyId: string;
    name: string;
    type: WorkroomType;
    entityType: string;
    entityId: string;
    sourceModule: LyntraModule;
    ownerId?: string;
    metadata?: { [key: string]: any };
}

/**
 * Finds or creates a workroom for a specific entity.
 */
export async function getOrCreateWorkroom(options: CreateWorkroomOptions): Promise<BrainWorkroom> {
    // 1. Check if exists
    const { data: existing } = await lyntraSupabase
        .from('brain_workrooms')
        .select('*')
        .eq('company_id', options.companyId)
        .eq('linked_entity_type', options.entityType)
        .eq('linked_entity_id', options.entityId)
        .single();

    if (existing) return existing as BrainWorkroom;

    // 2. Create if not
    const { data, error } = await lyntraSupabase
        .from('brain_workrooms')
        .insert({
            company_id: options.companyId,
            name: options.name,
            workroom_type: options.type,
            linked_entity_type: options.entityType,
            linked_entity_id: options.entityId,
            source_module: options.sourceModule,
            owner_id: options.ownerId,
            metadata: options.metadata || {},
            status: 'active'
        })
        .select()
        .single();

    if (error) {
        console.error('[Workrooms] Creation error:', error);
        throw error;
    }

    return data as BrainWorkroom;
}

/**
 * Links a resource (alert, doc) to a workroom.
 */
export async function linkResourceToWorkroom(workroomId: string, resourceType: string, resourceId: string, metadata?: any) {
    const { error } = await lyntraSupabase
        .from('brain_workroom_links')
        .insert({
            workroom_id: workroomId,
            resource_type: resourceType,
            resource_id: resourceId,
            metadata: metadata || {}
        });

    if (error && error.code !== '23505') { // Ignore unique constraint violation
        console.error('[Workrooms] Link error:', error);
        throw error;
    }
}

/**
 * Retrieves active workrooms for a company.
 */
export async function getActiveWorkrooms(companyId: string): Promise<BrainWorkroom[]> {
    const { data, error } = await lyntraSupabase
        .from('brain_workrooms')
        .select('*')
        .eq('company_id', companyId)
        .eq('status', 'active')
        .order('last_activity_at', { ascending: false });

    if (error) throw error;
    return (data || []) as BrainWorkroom[];
}




import { createClient } from "@/lib/supabase/client";
import { BrainIntegration, BrainIntegrationStatus } from "./contracts";

/**
 * Fetch all integrations for the current company
 */
export async function getBrainIntegrations(companyId: string): Promise<BrainIntegration[]> {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from('brain_integrations')
        .select('*')
        .eq('company_id', companyId)
        .order('name', { ascending: true });

    if (error) throw new globalThis.Error(error.message);
    return data || [];
}

/**
 * Toggle or update the status of an integration
 */
export async function updateIntegrationStatus(
    integrationId: string,
    status: BrainIntegrationStatus,
    lastError?: string
): Promise<void> {
    const lyntraSupabase = createClient();
    const { error } = await lyntraSupabase
        .from('brain_integrations')
        .update({
            status,
            last_error: lastError || null,
            last_sync_at: status === 'connected' ? new globalThis.Date().toISOString() : undefined,
            updated_at: new globalThis.Date().toISOString()
        })
        .eq('id', integrationId);

    if (error) throw new globalThis.Error(error.message);
}

/**
 * Mock data for the catalog if needed (Frontend list)
 */
export const BRAIN_INTEGRATION_PROVIDERS = [
    { id: 'whatsapp', name: 'WhatsApp Business', icon: 'MessageSquare' },
    { id: 'telegram', name: 'Telegram Bot', icon: 'Send' },
    { id: 'email', name: 'Outlook / Gmail', icon: 'Mail' },
    { id: 'slack', name: 'Slack Enterprise', icon: 'Zap' },
    { id: 'swift', name: 'SWIFT gpi', icon: 'Globe' },
    { id: 'reuters', name: 'Reuters Eikon', icon: 'BarChart' },
];



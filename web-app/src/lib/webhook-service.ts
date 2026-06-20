import { createClient } from '@/lib/supabase/client'
import { processAutomationTrigger } from './brain/automation'
import { enqueueJob } from './brain/job-dispatcher'

export type WebhookEventName = 'MOVEMENT_CREATED' | 'LIQUIDITY_ALERT' | 'CREDIT_LIMIT_WARNING' | 'OTHER'

export const webhookService = {
    /**
     * Triggers an outgoing webhook by enqueuing a job.
     * This replaces the old synchronous fetch.
     */
    async trigger(companyId: string, event: WebhookEventName, payload: any) {
        try {
            const supabase = createClient();

            // 1. Fetch active outgoing webhooks for this event
            const { data: webhooks, error } = await supabase
                .from('brain_automation_webhooks')
                .select('*')
                .eq('company_id', companyId)
                .eq('is_active', true)
                .eq('direction', 'outbound')
                .eq('event_type', event)

            if (error) {
                console.error('Error fetching webhooks:', error)
                return
            }

            if (!webhooks || webhooks.length === 0) return

            // 2. Enqueue delivery jobs for each matching webhook
            const promises = webhooks.map(async (webhook: any) => {
                return await enqueueJob(companyId, 'webhook_delivery', {
                    webhook_id: webhook.id,
                    url: webhook.url,
                    payload,
                    auth_config: webhook.auth_config
                }, { 
                    priority: 'normal',
                    context: { event, source: 'webhookService' }
                });
            })

            await Promise.all(promises)

        } catch (err) {
            console.error('[Webhook] Service error:', err)
        }
    },

    /**
     * Processes an incoming webhook and triggers the automation engine.
     */
    async handleIncoming(companyId: string, webhookId: string, payload: any) {
        console.log(`[Webhook] Handling incoming: ${webhookId} for company ${companyId}`);
        
        // Delegate to the automation engine as an 'external_webhook' trigger
        return await processAutomationTrigger(companyId, 'external_webhook', payload, {
            entityId: webhookId,
            entityType: 'webhook'
        });
    }
}

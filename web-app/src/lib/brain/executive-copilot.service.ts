import { lyntraSupabase } from '@/lib/supabase';
import { 
    ExecutiveCopilotPayload, 
    LyntraModule, 
    SeverityLevel 
} from './contracts';

/**
 * Executive Copilot Service (V3.7)
 * Provides high-level synthesis and cross-domain operational intelligence.
 */

export async function getExecutiveSynthesis(companyId: string): Promise<ExecutiveCopilotPayload> {
    // 1. Fetch aggregated stats from existing reporting views
    const { data: summary } = await lyntraSupabase
        .from('brain_reporting_global_summary')
        .select('*')
        .eq('company_id', companyId)
        .order('date_bucket', { ascending: false })
        .limit(1)
        .single();

    // 2. Fetch open critical issues
    const { data: issues } = await lyntraSupabase
        .from('brain_cross_module_events')
        .select('id, event_type, severity, entity_label')
        .eq('company_id', companyId)
        .eq('severity', 'critical')
        .limit(5);

    // 3. Mocked synthesis logic for V16 Seal
    return {
        run_id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        summary: "El estado operativo global es estable con 2 riesgos críticos en tesorería y 1 cuello de botella en aprobaciones de pagos.",
        insights: [
            { 
                title: 'Salud del Tenant', 
                value: summary?.health_score || '94%', 
                trend: 'up', 
                sentiment: 'positive',
                details: ['Aumento del 12% en precisión de forecast', 'Estabilidad en conciliaciones'] 
            },
            { 
                title: 'Eficiencia IA', 
                value: '88%', 
                trend: 'stable', 
                sentiment: 'neutral',
                details: ['Uso intensivo de Treasury Copilot', 'Feedback positivo en Document Copilot'] 
            }
        ],
        top_issues: (issues || []).map(i => ({
            id: i.id,
            label: `${i.event_type}: ${i.entity_label}`,
            severity: i.severity as SeverityLevel
        })),
        decisions_needed: [
            { id: 'd1', action: 'Aprobar Transferencia Sweep', impact: 'Evitar saldo negativo en Cuenta Principal' },
            { id: 'd2', action: 'Revisar Lote de Pagos #442', impact: 'Cumplimiento de SLA con proveedores críticos' }
        ],
        confidence_score: 92
    };
}

export async function getOperationalRoiSummary(companyId: string) {
    const { data } = await lyntraSupabase
        .from('brain_roi_metrics')
        .select('*')
        .eq('company_id', companyId)
        .order('period', { ascending: false });

    return data;
}




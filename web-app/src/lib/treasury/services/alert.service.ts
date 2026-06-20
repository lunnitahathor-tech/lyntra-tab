import { supabaseAdmin } from "@/lib/supabase-admin";
import { GError } from "@/lib/globals";
import { LyntraAlert, AlertAction, AlertStatus, AlertSeverity, AlertCategory, ComplianceCase, CaseStatus } from "../contracts/alerts";

export class AlertService {
    /**
     * List alerts for a company.
     */
    static async getAlerts(company_id: string, filters?: { status?: AlertStatus; category?: AlertCategory }): Promise<LyntraAlert[]> {
        let query = supabaseAdmin
            .from('system_alerts')
            .select('*')
            .eq('company_id', company_id);

        if (filters?.status) query = query.eq('status', filters.status);
        if (filters?.category) query = query.eq('category', filters.category);

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw new GError("Failed to fetch alerts: " + error.message);

        return data;
    }

    /**
     * Create or update a system alert (Idempotent via fingerprint).
     */
    static async triggerAlert(params: {
        company_id: string;
        category: AlertCategory;
        severity: AlertSeverity;
        title: string;
        description?: string;
        payload?: Record<string, any>;
        fingerprint?: string;
    }): Promise<LyntraAlert> {
        const { company_id, category, severity, title, description, payload, fingerprint } = params;

        // If fingerprint exists, check if there's an active one
        if (fingerprint) {
            const { data: existing } = await supabaseAdmin
                .from('system_alerts')
                .select('*')
                .eq('fingerprint', fingerprint)
                .in('status', ['PENDING', 'ACKNOWLEDGED', 'ESCALATED'])
                .single();

            if (existing) {
                // Update severity if higher
                const severityUpdate = this.compareSeverity(severity, existing.severity as AlertSeverity);
                if (severityUpdate > 0) {
                    const { data: updated } = await supabaseAdmin
                        .from('system_alerts')
                        .update({ severity, updated_at: new Date().toISOString() })
                        .eq('id', existing.id)
                        .select()
                        .single();
                    return updated;
                }
                return existing;
            }
        }

        const { data, error } = await supabaseAdmin
            .from('system_alerts')
            .insert({
                company_id,
                category,
                severity,
                title,
                description,
                payload,
                fingerprint,
                status: 'PENDING'
            })
            .select()
            .single();

        if (error) throw new GError("Failed to trigger alert");
        return data;
    }

    /**
     * Create an investigative case to group alerts.
     */
    static async createCase(params: {
        company_id: string;
        title: string;
        owner_id: string;
        severity: AlertSeverity;
        description?: string;
    }): Promise<ComplianceCase> {
        const case_number = `CASE-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`;
        const { data, error } = await supabaseAdmin
            .from('compliance_cases')
            .insert({ ...params, case_number, status: 'OPEN' })
            .select()
            .single();

        if (error) throw new GError("Failed to create compliance case");
        return data;
    }

    /**
     * Associate an alert to a specialized case.
     */
    static async associateAlertToCase(alert_id: string, case_id: string): Promise<void> {
        await supabaseAdmin
            .from('system_alerts')
            .update({ case_id, status: 'ACKNOWLEDGED' })
            .eq('id', alert_id);
        
        // Log the linkage
        await supabaseAdmin.from('system_alert_actions').insert({
            alert_id,
            case_id,
            performed_by: 'system',
            action: 'INVESTIGATE',
            comment: `Alert linked to investigation case ${case_id}`
        });
    }

    /**
     * Perform triage action on an alert or case.
     */
    static async takeAction(params: {
        alert_id?: string;
        case_id?: string;
        performed_by: string;
        action: AlertAction['action'];
        comment?: string;
    }): Promise<void> {
        const { alert_id, case_id, performed_by, action, comment } = params;

        // 1. Log Action
        const { error: logErr } = await supabaseAdmin
            .from('system_alert_actions')
            .insert({
                alert_id,
                case_id,
                performed_by,
                action,
                comment
            });
        
        if (logErr) throw new GError("Failed to log triage action");

        // 2. Update Status
        if (alert_id) {
            const newStatus: AlertStatus = 
                action === 'ACKNOWLEDGE' ? 'ACKNOWLEDGED' :
                action === 'ESCALATE' ? 'ESCALATED' :
                action === 'RESOLVE' ? 'RESOLVED' : 
                action === 'IGNORE' ? 'DISMISSED' : 'PENDING';

            const updatePayload: any = { status: newStatus, updated_at: new Date().toISOString() };
            if (newStatus === 'RESOLVED') updatePayload.resolved_at = new Date().toISOString();

            await supabaseAdmin.from('system_alerts').update(updatePayload).eq('id', alert_id);
        }

        if (case_id) {
            const newCaseStatus: CaseStatus = 
                action === 'INVESTIGATE' ? 'INVESTIGATING' :
                action === 'ESCALATE' ? 'ESCALATED' :
                action === 'PROVIDE_DECISION' ? 'READY_FOR_DECISION' :
                action === 'RESOLVE' ? 'CLOSED' : 'OPEN';

            const updatePayload: any = { status: newCaseStatus, updated_at: new Date().toISOString() };
            if (newCaseStatus === 'CLOSED') updatePayload.closed_at = new Date().toISOString();

            await supabaseAdmin.from('compliance_cases').update(updatePayload).eq('id', case_id);
        }
    }

    /**
     * Add evidence to an investigation case.
     */
    static async addEvidence(case_id: string, evidence_id: string, user_id: string): Promise<void> {
        const { data: currentCase } = await supabaseAdmin.from('compliance_cases').select('evidence_refs').eq('id', case_id).single();
        const refs = [...(currentCase?.evidence_refs || []), evidence_id];
        
        await supabaseAdmin.from('compliance_cases').update({ evidence_refs: refs }).eq('id', case_id);
        
        await this.takeAction({
            case_id,
            performed_by: user_id,
            action: 'ADD_EVIDENCE',
            comment: `Evidence ${evidence_id} attached.`
        });
    }

    /**
     * Finalize a case with a formal decision.
     */
    static async provideDecision(case_id: string, decision: string, user_id: string): Promise<void> {
        await supabaseAdmin.from('compliance_cases').update({ 
            decision_summary: decision,
            status: 'READY_FOR_DECISION'
        }).eq('id', case_id);

        await this.takeAction({
            case_id,
            performed_by: user_id,
            action: 'PROVIDE_DECISION',
            comment: decision
        });
    }

    private static compareSeverity(a: AlertSeverity, b: AlertSeverity): number {
        const map: Record<AlertSeverity, number> = { 'CRITICAL': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
        return map[a] - map[b];
    }
}

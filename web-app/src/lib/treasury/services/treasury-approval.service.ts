import { supabaseAdmin } from "@/lib/supabase-admin";
import { EntityID } from "../types";
import { TreasurySessionContext } from "../contracts/session";
import { resolveEffectiveSetting } from "@/lib/settings";
import {
    TreasuryApprovalRequest,
    TreasuryApprovalCreateInput,
    TreasuryApprovalStep,
    TreasuryApprovalDecisionInput
} from "../contracts/governance";
import {
    TreasuryApprovalStatus,
    TreasuryApprovalDecision,
    TreasuryApprovalRequestType,
    TreasuryApprovalEntityType
} from "../enums";
import { toApprovalRequestDomain, toApprovalStepDomain } from "../mappers/governance";

export class TreasuryApprovalService {

    /**
     * Submit a new operation to governance review.
     * Refactored to use Parameter Engine for Thresholds.
     */
    static async requestApproval(input: TreasuryApprovalCreateInput, ctx: TreasurySessionContext): Promise<TreasuryApprovalRequest> {

        // 1. Resolve Group ID from Company ID
        const { data: comp } = await supabaseAdmin.from('eth_companies').select('group_id').eq('id', input.company_id).single();
        if (!comp) throw new Error("Company not found");

        // 2. Resolve Dynamic Thresholds (Parameter Engine)
        const thresholds = await resolveEffectiveSetting<Record<string, number>>(
            'payment_approval_thresholds', 
            { companyId: input.company_id }
        );
        const tiers = thresholds.value;

        // 3. Determine required approvals based on amount and type
        let requiredApprovals = 1;
        let requiredSecurityLevel = 50;

        if (input.entity_type === TreasuryApprovalEntityType.BUDGET_EXCEPTION) {
            // Budget Exceptions are more sensitive
            requiredApprovals = 2;
            requiredSecurityLevel = 70; // Manager/Admin
            if (input.amount > tiers.t2) {
                requiredApprovals = 3;
                requiredSecurityLevel = 90; // Governance
            }
        } else {
            if (input.amount >= tiers.t3) {
                requiredApprovals = 3;
                requiredSecurityLevel = 90; // T3: High Governance
            } else if (input.amount >= tiers.t2) {
                requiredApprovals = 2;
                requiredSecurityLevel = 70; // T2: Admin/Manager
            } else if (input.amount >= tiers.t1) {
                requiredApprovals = 1;
                requiredSecurityLevel = 60; // T1: Manager
            }
        }

        // 4. Create the Base Request
        const { data: requestRow, error: reqErr } = await supabaseAdmin
            .from('eth_treasury_approval_requests')
            .insert({
                group_id: comp.group_id,
                company_id: input.company_id,
                entity_type: input.entity_type,
                entity_id: input.entity_id,
                request_type: input.request_type,
                status: TreasuryApprovalStatus.PENDING,
                requested_by: ctx.user.userId,
                amount: input.amount,
                currency: input.currency,
                priority: input.priority || 'NORMAL',
                risk_level: input.risk_level || (input.amount > tiers.t2 ? 'HIGH' : 'LOW'),
                status_notes: `Approval tiers resolved: ${requiredApprovals} steps required (Base on amount ${input.amount})`,
                amount_limit_reached: input.amount >= tiers.t1,
                reason: input.reason,
                notes: input.notes,
                metadata: { ...input.metadata, resolved_tiers: tiers }
            })
            .select('*')
            .single();

        if (reqErr || !requestRow) throw new Error("Failed to create approval request: " + reqErr?.message);

        // 5. Create Evaluation Steps
        for (let i = 0; i < requiredApprovals; i++) {
            await supabaseAdmin.from('eth_treasury_approval_steps').insert({
                approval_request_id: requestRow.id,
                step_order: i + 1,
                required_security_level: requiredSecurityLevel,
                status: TreasuryApprovalStatus.PENDING
            });
        }

        // 6. Audit Log
        await this.logEvent(requestRow.id, 'REQUEST_CREATED', null, TreasuryApprovalStatus.PENDING, ctx.user.userId);

        return toApprovalRequestDomain(requestRow);
    }

    /**
     * Take a decision on a specific step of the approval process.
     */
    static async submitDecision(input: TreasuryApprovalDecisionInput, ctx: TreasurySessionContext): Promise<TreasuryApprovalRequest> {

        // 1. Fetch Request & Step
        const { data: step, error: stepErr } = await supabaseAdmin
            .from('eth_treasury_approval_steps')
            .select('*, eth_treasury_approval_requests!inner(*)')
            .eq('id', input.step_id)
            .eq('approval_request_id', input.request_id)
            .single();

        if (stepErr || !step) throw new Error("Step not found or mismatched");

        const requestRow = step.eth_treasury_approval_requests;

        if (requestRow.status !== TreasuryApprovalStatus.PENDING && requestRow.status !== TreasuryApprovalStatus.IN_REVIEW) {
            throw new Error(`Cannot decide on a request in status ${requestRow.status}`);
        }

        // 2. Segregation of Duties (SoD) Check
        if (requestRow.requested_by === ctx.user.userId) {
            throw new Error("Segregation of Duties Violation: Requester cannot act as Approver.");
        }

        // Checking if it's their turn could involve sorting by `step_order`.
        // Assuming sequential strictly for simplicity:
        const { data: earlierSteps } = await supabaseAdmin
            .from('eth_treasury_approval_steps')
            .select('id')
            .eq('approval_request_id', input.request_id)
            .lt('step_order', step.step_order)
            .not('status', 'in', `(${TreasuryApprovalStatus.APPROVED})`);

        if (earlierSteps && earlierSteps.length > 0) {
            throw new Error("Cannot evaluate this step yet. Previous steps are pending.");
        }

        // 3. Process Decision
        let newStepStatus = TreasuryApprovalStatus.PENDING;
        let newReqStatus = requestRow.status;

        if (input.decision === TreasuryApprovalDecision.APPROVE) {
            newStepStatus = TreasuryApprovalStatus.APPROVED;
        } else if (input.decision === TreasuryApprovalDecision.REJECT) {
            newStepStatus = TreasuryApprovalStatus.REJECTED;
            newReqStatus = TreasuryApprovalStatus.REJECTED; // Instant short-circuit
        } else if (input.decision === TreasuryApprovalDecision.ESCALATE) {
            newStepStatus = TreasuryApprovalStatus.ESCALATED;
            newReqStatus = TreasuryApprovalStatus.ESCALATED;
        }

        await supabaseAdmin.from('eth_treasury_approval_steps').update({
            status: newStepStatus,
            acted_by: ctx.user.userId,
            acted_at: new Date().toISOString(),
            decision: input.decision,
            comment: input.comment
        }).eq('id', step.id);

        // 4. Check if Request is fully approved
        if (newStepStatus === TreasuryApprovalStatus.APPROVED) {
            // Are there any pending steps left?
            const { data: pendingSteps } = await supabaseAdmin
                .from('eth_treasury_approval_steps')
                .select('id')
                .eq('approval_request_id', input.request_id)
                .in('status', ['PENDING']);

            if (!pendingSteps || pendingSteps.length === 0) {
                newReqStatus = TreasuryApprovalStatus.APPROVED;
            } else {
                newReqStatus = TreasuryApprovalStatus.IN_REVIEW;
            }
        }

        // 5. Update Request Status if it changed
        if (newReqStatus !== requestRow.status) {
            await supabaseAdmin.from('eth_treasury_approval_requests').update({
                status: newReqStatus,
                updated_at: new Date().toISOString()
            }).eq('id', input.request_id);

            await this.logEvent(input.request_id, `REQUEST_${newReqStatus}`, requestRow.status, newReqStatus, ctx.user.userId, { comment: input.comment });

            // 6. IF APPROVED, Emit Domain Side Effects (E.g. trigger Intercompany Execution)
            // Note: For now, we are decoupling execution from approval. 
            // B0.3-04 deals with Governance. Intercompany Service would listen or query this state.
        } else {
            await this.logEvent(input.request_id, `STEP_DECIDED_${input.decision}`, requestRow.status, newReqStatus, ctx.user.userId, { step_id: step.id, comment: input.comment });
        }

        const { data: finalReq } = await supabaseAdmin.from('eth_treasury_approval_requests').select('*').eq('id', input.request_id).single();
        return toApprovalRequestDomain(finalReq);
    }

    static async getPendingRequests(companyId: EntityID): Promise<TreasuryApprovalRequest[]> {
        const { data, error } = await supabaseAdmin
            .from('eth_treasury_approval_requests')
            .select('*')
            .eq('company_id', companyId)
            .in('status', ['PENDING', 'IN_REVIEW'])
            .order('created_at', { ascending: false });

        if (error || !data) throw new Error("Failed to load pending requests.");
        return data.map(toApprovalRequestDomain);
    }

    private static async logEvent(
        requestId: string,
        eventType: string,
        fromStatus: TreasuryApprovalStatus | null,
        toStatus: TreasuryApprovalStatus,
        performedBy: string,
        payload?: Record<string, any>
    ): Promise<void> {
        await supabaseAdmin.from('eth_treasury_approval_events').insert({
            approval_request_id: requestId,
            event_type: eventType,
            from_status: fromStatus,
            to_status: toStatus,
            performed_by: performedBy,
            payload: payload
        });
    }
}

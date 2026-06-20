import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  IntercompanyOperation,
  IntercompanyProposalInput,
  IntercompanyApprovalInput,
  IntercompanyReversalInput,
  IntercompanyExposureRecord
} from "../contracts/intercompany";
import { IntercompanyStatus, IntercompanyPriority } from "../enums";
import { toIntercompanyOperationDomain, toIntercompanyExposureDomain } from "../mappers/intercompany";
import { EntityID } from "../types";
import { TreasurySessionContext } from "../contracts/session";

export class IntercompanyService {

  static async proposeOperation(
    input: IntercompanyProposalInput,
    ctx: TreasurySessionContext
  ): Promise<IntercompanyOperation> {

    if (input.source_company_id === input.target_company_id) {
      throw new Error("Source and target companies must be different.");
    }

    const { data: opData, error: opErr } = await supabaseAdmin
      .from('eth_intercompany_operations')
      .insert({
        source_company_id: input.source_company_id,
        target_company_id: input.target_company_id,
        operation_type: input.operation_type,
        status: IntercompanyStatus.PROPOSED,
        currency: input.currency,
        amount: input.amount,
        proposed_at: new Date().toISOString(),
        proposed_by: ctx.user.userId,
        reason: input.reason,
        notes: input.notes,
        reference_code: input.reference_code,
        priority: input.priority || IntercompanyPriority.NORMAL,
        metadata: input.metadata
      })
      .select('*')
      .single();

    if (opErr || !opData) {
      throw new Error("Failed to create intercompany proposal: " + opErr?.message);
    }

    await this.logEvent(opData.id, 'PROPOSAL_CREATED', null, IntercompanyStatus.PROPOSED, ctx.user.userId);

    return toIntercompanyOperationDomain(opData);
  }

  static async approveOperation(
    input: IntercompanyApprovalInput,
    ctx: TreasurySessionContext
  ): Promise<IntercompanyOperation> {

    const op = await this.getOperation(input.operation_id);
    if (!op) throw new Error("Operation not found");
    if (op.status !== IntercompanyStatus.PROPOSED) {
      throw new Error(`Cannot approve operation in status ${op.status}`);
    }

    const { data: updatedData, error } = await supabaseAdmin
      .from('eth_intercompany_operations')
      .update({
        status: IntercompanyStatus.APPROVED,
        approved_at: new Date().toISOString(),
        approved_by: ctx.user.userId,
        notes: input.notes ? `${op.notes || ''}\nApprove Note: ${input.notes}` : op.notes
      })
      .eq('id', input.operation_id)
      .select('*')
      .single();

    if (error || !updatedData) {
      throw new Error("Failed to approve intercompany operation: " + error?.message);
    }

    await this.logEvent(input.operation_id, 'OPERATION_APPROVED', IntercompanyStatus.PROPOSED, IntercompanyStatus.APPROVED, ctx.user.userId);

    return toIntercompanyOperationDomain(updatedData);
  }

  static async reverseOperation(
    input: IntercompanyReversalInput,
    ctx: TreasurySessionContext
  ): Promise<IntercompanyOperation> {
    const op = await this.getOperation(input.operation_id);
    if (!op) throw new Error("Operation not found");

    if (op.status !== IntercompanyStatus.EXECUTED && op.status !== IntercompanyStatus.APPROVED && op.status !== IntercompanyStatus.PROPOSED) {
      throw new Error(`Cannot reverse operation in status ${op.status}`);
    }

    const { data: updatedData, error } = await supabaseAdmin
      .from('eth_intercompany_operations')
      .update({
        status: IntercompanyStatus.REVERSED,
        notes: `${op.notes || ''}\nReverse Reason: ${input.reason}`
      })
      .eq('id', input.operation_id)
      .select('*')
      .single();

    if (error || !updatedData) throw new Error("Failed to reverse op: " + error.message);

    await this.logEvent(input.operation_id, 'OPERATION_REVERSED', op.status, IntercompanyStatus.REVERSED, ctx.user.userId, { reason: input.reason });

    return toIntercompanyOperationDomain(updatedData);
  }

  static async listOperations(companyId: EntityID, status?: IntercompanyStatus): Promise<IntercompanyOperation[]> {
    let query = supabaseAdmin
      .from('eth_intercompany_operations')
      .select('*')
      .or(`source_company_id.eq.${companyId},target_company_id.eq.${companyId}`)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error || !data) throw new Error("Failed to load operations: " + error?.message);

    return data.map(toIntercompanyOperationDomain);
  }

  static async getExposure(companyId: EntityID): Promise<IntercompanyExposureRecord[]> {
    const { data, error } = await supabaseAdmin
      .from('vw_intercompany_exposures')
      .select('*')
      .or(`creditor_company_id.eq.${companyId},debtor_company_id.eq.${companyId}`);

    if (error || !data) throw new Error("Failed to load exposures: " + error?.message);

    return data.map(toIntercompanyExposureDomain);
  }

  private static async getOperation(operationId: string): Promise<IntercompanyOperation | null> {
    const { data, error } = await supabaseAdmin
      .from('eth_intercompany_operations')
      .select('*')
      .eq('id', operationId)
      .single();

    if (error || !data) return null;
    return toIntercompanyOperationDomain(data);
  }

  private static async logEvent(
    operationId: string,
    eventType: string,
    fromStatus: IntercompanyStatus | null,
    toStatus: IntercompanyStatus,
    performedBy: string,
    payload?: Record<string, any>
  ): Promise<void> {
    await supabaseAdmin.from('eth_intercompany_events').insert({
      operation_id: operationId,
      event_type: eventType,
      from_status: fromStatus,
      to_status: toStatus,
      performed_by: performedBy,
      performed_at: new Date().toISOString(),
      payload: payload
    });
  }
}

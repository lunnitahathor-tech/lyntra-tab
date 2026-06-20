import { lyntraSupabase } from '@/lib/supabase';
import { 
    BrainPolicyDeployment, 
    BrainPolicyDeploymentStatus, 
    DeploymentTransitionResult,
    FederatedScopeType 
} from './contracts';
import { GovernanceAuditService } from './governance-audit.service';

/**
 * PolicyDeploymentService
 * Centralized orchestrator for Policy rollout and rollback.
 */
export class PolicyDeploymentService {
    
    private static VALID_TRANSITIONS: Record<BrainPolicyDeploymentStatus, BrainPolicyDeploymentStatus[]> = {
        'pending': ['simulated', 'pilot', 'cancelled'],
        'simulated': ['pilot', 'rolling_out', 'active', 'failed', 'cancelled'],
        'pilot': ['rolling_out', 'active', 'failed', 'paused', 'cancelled'],
        'rolling_out': ['active', 'failed', 'paused', 'cancelled'],
        'active': ['rollback_pending'],
        'paused': ['rolling_out', 'active', 'failed', 'cancelled'],
        'failed': ['rollback_pending', 'cancelled'],
        'rollback_pending': ['rolled_back'],
        'rolled_back': [],
        'cancelled': []
    };

    /**
     * Creates a new deployment for a policy version.
     */
    static async createDeployment(params: {
        versionId: string;
        scopeType: FederatedScopeType;
        scopeId: string;
        initialStatus?: BrainPolicyDeploymentStatus;
        deployedBy: string;
    }): Promise<string | null> {
        const deploymentScope = `${params.scopeType}:${params.scopeId}`;
        
        const { data, error } = await lyntraSupabase
            .from('brain_policy_deployments')
            .insert({
                version_id: params.versionId,
                deployment_scope: deploymentScope,
                deployment_status: params.initialStatus || 'pending',
                activated_by: params.deployedBy,
                created_at: new (globalThis as any).Date().toISOString()
            })
            .select('id')
            .single();

        if (error || !data) return null;

        await GovernanceAuditService.recordEvent({
            actor_id: params.deployedBy,
            actor_roles: [],
            action: 'POLICY_ACTIVATE',
            category: 'POLICY',
            target_type: 'POLICY_DEPLOYMENT',
            target_id: data.id,
            scope_id: params.scopeId,
            result: 'SUCCESS',
            message: `Deployment creado para versión ${params.versionId} en scope ${deploymentScope}`,
            severity: 'INFO'
        });

        return data.id;
    }

    /**
     * Updates deployment status following a strict state machine.
     */
    static async updateStatus(params: {
        deploymentId: string;
        newStatus: BrainPolicyDeploymentStatus;
        actorId: string;
        reason?: string;
        metadata?: any;
    }): Promise<DeploymentTransitionResult> {
        // 1. Get current status
        const { data: current, error: fetchError } = await lyntraSupabase
            .from('brain_policy_deployments')
            .select('deployment_status, deployment_scope')
            .eq('id', params.deploymentId)
            .single();

        if (fetchError || !current) {
            return { 
                success: false, 
                previous_status: 'pending', 
                new_status: params.newStatus, 
                transition_at: new (globalThis as any).Date().toISOString(),
                error: 'Deployment not found' 
            };
        }

        const prevStatus = current.deployment_status as BrainPolicyDeploymentStatus;

        // 2. Validate transition
        const allowed = this.VALID_TRANSITIONS[prevStatus] || [];
        if (!allowed.includes(params.newStatus)) {
            return {
                success: false,
                previous_status: prevStatus,
                new_status: params.newStatus,
                transition_at: new (globalThis as any).Date().toISOString(),
                error: `Invalid transition from ${prevStatus} to ${params.newStatus}`
            };
        }

        // 3. Update status
        const updateData: any = {
            deployment_status: params.newStatus,
            metadata: params.metadata || {}
        };

        if (params.newStatus === 'active') updateData.completed_at = new (globalThis as any).Date().toISOString();
        if (params.newStatus === 'failed') updateData.failed_at = new (globalThis as any).Date().toISOString();
        if (params.newStatus === 'paused') updateData.paused_at = new (globalThis as any).Date().toISOString();
        if (params.reason) updateData.rollback_reason = params.reason;

        const { error: updateError } = await lyntraSupabase
            .from('brain_policy_deployments')
            .update(updateData)
            .eq('id', params.deploymentId);

        if (updateError) {
            return {
                success: false,
                previous_status: prevStatus,
                new_status: params.newStatus,
                transition_at: new Date().toISOString(),
                error: updateError.message
            };
        }

        // 4. Record Audit
        await GovernanceAuditService.recordEvent({
            actor_id: params.actorId,
            actor_roles: [],
            action: 'POLICY_ACTIVATE',
            category: 'POLICY',
            target_type: 'POLICY_DEPLOYMENT',
            target_id: params.deploymentId,
            scope_id: current.deployment_scope,
            result: 'SUCCESS',
            message: `Deployment status cambiado: ${prevStatus} -> ${params.newStatus}`,
            metadata: { reason: params.reason },
            severity: params.newStatus === 'failed' ? 'CRITICAL' : 'INFO'
        });

        return {
            success: true,
            previous_status: prevStatus,
            new_status: params.newStatus,
            transition_at: new Date().toISOString()
        };
    }

    /**
     * Executes a formal rollback.
     */
    static async executeRollback(params: {
        deploymentId: string;
        reason: string;
        actorId: string;
    }): Promise<boolean> {
        // 1. Initiate rollback cycle
        const transition = await this.updateStatus({
            deploymentId: params.deploymentId,
            newStatus: 'rollback_pending',
            actorId: params.actorId,
            reason: params.reason
        });

        if (!transition.success) return false;

        // 2. Identify previous active deployment for the same scope
        const { data: currentDep } = await lyntraSupabase
            .from('brain_policy_deployments')
            .select('deployment_scope, version_id')
            .eq('id', params.deploymentId)
            .single();

        if (!currentDep) return false;

        // 3. Mark as rolled_back
        const finalStatus = await this.updateStatus({
            deploymentId: params.deploymentId,
            newStatus: 'rolled_back',
            actorId: params.actorId,
            reason: `Rollback completed: ${params.reason}`
        });

        return finalStatus.success;
    }
}



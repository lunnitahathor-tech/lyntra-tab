import { getTenantClient } from '@/lib/supabase-tenant';
import type { TenantContext } from '@/lib/tenant';

import {
    BrainPolicyDocument,
    BrainPolicyVersion,
    BrainPolicyStatus,
    BrainPolicyDeployment
} from './contracts';
import { PolicyValidationService } from './policy-validation.service';

/**
 * Policy Registry Service (V4.2B)
 * Manages the lifecycle of declarative policies.
 */

export async function proposePolicyVersion(
    tenant: TenantContext,
    params: {
        policyKey: string;
        label: string;
        type: string;
        document: BrainPolicyDocument;
        changeSummary: string;
        createdBy: string;
    }
): Promise<string | null> {
    const tenantClient = getTenantClient(tenant);

    // 1. Ensure registry entry exists

    let { data: registry, error: regError } = await tenantClient
        .from('brain_policy_registry')
        .select('id')
        .eq('policy_key', params.policyKey)
        .single();

    if (regError || !registry) {
        const { data: newReg, error: createError } = await tenantClient
            .from('brain_policy_registry')
            .insert([{
                policy_key: params.policyKey,
                label: params.label,
                policy_type: params.type,
                status: 'draft'
            }])
            .select()
            .single();

        if (createError) return null;
        registry = newReg;
    }

    // 2. Get next version number
    const { data: versions } = await tenantClient
        .from('brain_policy_versions')
        .select('version_number')
        .eq('registry_id', registry.id)
        .order('version_number', { ascending: false })
        .limit(1);

    const nextVersion = (versions?.[0]?.version_number || 0) + 1;

    // 3. Insert version
    const { data: version, error: vError } = await tenantClient
        .from('brain_policy_versions')
        .insert([{
            registry_id: registry.id,
            version_number: nextVersion,
            policy_document: params.document,
            status: 'proposed',
            change_summary: params.changeSummary,
            created_by: params.createdBy
        }])
        .select()
        .single();

    if (version) {
        // 4. Execute and persist validation (V4.2D)
        const validation = await PolicyValidationService.validateFull(params.document, {
            company_id: (params.document as any).company_id || 'global', // Assuming doc carries some context or use fallback
            user_id: params.createdBy,
            mode: 'review'
        });
        await PolicyValidationService.persistValidation(version.id, validation);

        const { GovernanceAuditService } = await import('./governance-audit.service');
        await GovernanceAuditService.recordEvent({
            actor_id: params.createdBy,
            actor_roles: [], // Will be resolved by service or passed if available
            action: 'POLICY_PROPOSE',
            category: 'POLICY',
            target_type: 'POLICY_VERSION',
            target_id: version.id,
            scope_id: 'global', // Or companyId if available in document
            result: 'SUCCESS',
            metadata: { policyKey: params.policyKey, version: nextVersion },
            severity: 'INFO'
        });
    }

    return version?.id || null;
}

export async function approvePolicyVersion(
    tenant: TenantContext,
    versionId: string,
    approvedBy: string
): Promise<{ success: boolean; error?: string }> {
    const tenantClient = getTenantClient(tenant);

    // 1. Fetch version

    const { data: version, error: fetchErr } = await tenantClient
        .from('brain_policy_versions')
        .select('created_by, status')
        .eq('id', versionId)
        .single();

    if (fetchErr || !version) return { success: false, error: 'Policy version not found' };
    if (version.status !== 'proposed') return { success: false, error: 'Only proposed versions can be approved' };

    // 2. SoD: Author cannot approve
    if (version.created_by === approvedBy) {
        return { 
            success: false, 
            error: 'SoD Violation: Policy creator cannot be the one to approve it.' 
        };
    }

    // 3. Role Check: Approver
    const { data: userRow } = await tenantClient.from('eth_users').select('powers, security_level').eq('id', approvedBy).single();
    const powers = userRow?.powers as any;
    const governanceRoles = powers?.governance_roles || [];
    const isSuperAdmin = (userRow?.security_level || 0) >= 9;

    if (!isSuperAdmin && !governanceRoles.includes('Approver')) {
        return { success: false, error: 'Role Violation: Requires "Approver" role.' };
    }

    // 4. Validation Gating
    const { data: validation } = await tenantClient
        .from('brain_policy_validations')
        .select('readiness')
        .eq('version_id', versionId)
        .order('validated_at', { ascending: false })
        .limit(1)
        .single();

    const allowedReadiness = ['valid_for_approval', 'valid_for_deployment'];
    if (!validation || !allowedReadiness.includes(validation.readiness)) {
        return { success: false, error: `Validation Gating: Current status ${validation?.readiness} does not allow approval.` };
    }

    // 5. Update status to approved
    const { error: updateErr } = await tenantClient
        .from('brain_policy_versions')
        .update({
            status: 'approved',
            approved_by: approvedBy,
            approved_at: new (globalThis as any).Date().toISOString()
        })
        .eq('id', versionId);

    if (!updateErr) {
        const { GovernanceAuditService } = await import('./governance-audit.service');
        await GovernanceAuditService.recordEvent({
            actor_id: approvedBy,
            actor_roles: governanceRoles,
            action: 'POLICY_APPROVE',
            category: 'POLICY',
            target_type: 'POLICY_VERSION',
            target_id: versionId,
            scope_id: 'global',
            result: 'SUCCESS',
            metadata: { step: 'approval' },
            severity: 'INFO'
        });
    }

    return { success: !updateErr, error: updateErr?.message };
}

export async function activatePolicyVersion(
    tenant: TenantContext,
    versionId: string,
    activatedBy: string
): Promise<{ success: boolean; error?: string }> {
    const tenantClient = getTenantClient(tenant);

    // 1. Fetch version

    const { data: version, error: fetchErr } = await tenantClient
        .from('brain_policy_versions')
        .select('created_by, status')
        .eq('id', versionId)
        .single();

    if (fetchErr || !version) return { success: false, error: 'Policy version not found' };
    if (version.status !== 'approved') return { success: false, error: 'Only approved versions can be activated' };

    // 2. SoD: Author cannot activate
    if (version.created_by === activatedBy) {
        return { 
            success: false, 
            error: 'SoD Violation: Policy creator cannot be the one to activate it.' 
        };
    }

    // 3. Role Check: DeployOperator
    const { data: userRow } = await tenantClient.from('eth_users').select('powers, security_level').eq('id', activatedBy).single();
    const powers = userRow?.powers as any;
    const governanceRoles = powers?.governance_roles || [];
    const isSuperAdmin = (userRow?.security_level || 0) >= 9;

    if (!isSuperAdmin && !governanceRoles.includes('DeployOperator')) {
        return { success: false, error: 'Role Violation: Requires "DeployOperator" role.' };
    }

    // 4. Validation Gating: MUST be valid_for_deployment
    const { data: validation } = await tenantClient
        .from('brain_policy_validations')
        .select('readiness')
        .eq('version_id', versionId)
        .order('validated_at', { ascending: false })
        .limit(1)
        .single();

    if (!validation || validation.readiness !== 'valid_for_deployment') {
        return { success: false, error: 'Validation Gating: Deployment requires "valid_for_deployment" status.' };
    }

    // 5. Update status to active
    const { error: updateErr } = await tenantClient
        .from('brain_policy_versions')
        .update({
            status: 'active',
            activated_at: new (globalThis as any).Date().toISOString()
        })
        .eq('id', versionId);

    if (!updateErr) {
        const { GovernanceAuditService } = await import('./governance-audit.service');
        await GovernanceAuditService.recordEvent({
            actor_id: activatedBy,
            actor_roles: governanceRoles,
            action: 'POLICY_ACTIVATE',
            category: 'POLICY',
            target_type: 'POLICY_VERSION',
            target_id: versionId,
            scope_id: 'global',
            result: 'SUCCESS',
            metadata: { step: 'activation' },
            severity: 'CRITICAL'
        });
    }

    return { success: !updateErr, error: updateErr?.message };
}

export async function rollbackPolicyVersion(
    tenant: TenantContext,
    policyKey: string,
    rolledBackBy: string
): Promise<boolean> {
    const tenantClient = getTenantClient(tenant);

    const { data: registry } = await tenantClient
        .from('brain_policy_registry')
        .select('id')
        .eq('policy_key', policyKey)
        .single();

    if (!registry) return false;

    // 1. Find the version just before the current active one
    const { data: versions } = await tenantClient
        .from('brain_policy_versions')
        .select('id, version_number')
        .eq('registry_id', registry.id)
        .eq('status', 'active')
        .order('version_number', { ascending: false })
        .limit(2);

    if (!versions || versions.length < 2) return false;

    const currentActive = versions[0];
    const previousVersion = versions[1];

    // 2. Deactivate current, activate previous
    await tenantClient.from('brain_policy_versions').update({ status: 'retired' }).eq('id', currentActive.id);
    const { error: activateErr } = await tenantClient.from('brain_policy_versions').update({ status: 'active' }).eq('id', previousVersion.id);

    if (!activateErr) {
        const { GovernanceAuditService } = await import('./governance-audit.service');
        await GovernanceAuditService.recordEvent({
            actor_id: rolledBackBy,
            actor_roles: [],
            action: 'POLICY_ROLLBACK',
            category: 'POLICY',
            target_type: 'POLICY_REGISTRY',
            target_id: policyKey,
            scope_id: 'global',
            result: 'SUCCESS',
            metadata: { from_version: currentActive.version_number, to_version: previousVersion.version_number },
            severity: 'CRITICAL'
        });
    }

    return !activateErr;
}

export async function getEffectivePolicies(
    tenant: TenantContext,
    params: {
        companyId: string,
        groupId?: string
    }
): Promise<BrainPolicyDocument[]> {
    const tenantClient = getTenantClient(tenant);

    // 1. Fetch deployments for relevant scopes
    const scopes = ['global'];
    if (params.groupId) scopes.push(params.groupId);
    scopes.push(params.companyId);

    const { data: deployments, error } = await tenantClient
        .from('brain_policy_deployments')
        .select(`
            id,
            deployment_scope,
            version:brain_policy_versions (
                id,
                policy_document,
                registry:brain_policy_registry (
                    policy_key
                )
            )
        `)
        .in('deployment_scope', scopes)
        .eq('deployment_status', 'active');

    if (error || !deployments) return [];

    // 2. Resolution Engine: Precedence by Scope
    // Precedence: Company Specific > Group > Global
    const policyMap = new Map<string, { doc: BrainPolicyDocument, scope: string }>();

    const scopePriority = (s: string) => {
        if (s === params.companyId) return 3;
        if (s === params.groupId) return 2;
        return 1;
    };

    for (const dep of (deployments as any[])) {
        const v = dep.version;
        if (!v) continue;
        const key = v.registry?.policy_key || v.policy_document?.policy_id;
        const currentScope = dep.deployment_scope;
        
        const existing = policyMap.get(key);
        if (!existing || scopePriority(currentScope) > scopePriority(existing.scope)) {
            policyMap.set(key, { doc: v.policy_document, scope: currentScope });
        }
    }

    return (globalThis as any).Array.from(policyMap.values()).map((v: any) => v.doc);
}

export async function deployProgressiveRollout(
    tenant: TenantContext,
    params: {
        versionId: string;
        pilotScopes: string[];
        rolloutPercentage?: number;
        deployedBy: string;
    }
): Promise<boolean> {
    const tenantClient = getTenantClient(tenant);

    // 1. Create deployment records for pilot scopes
    const deployments = params.pilotScopes.map(scope => ({
        version_id: params.versionId,
        deployment_scope: scope,
        deployment_status: 'active',
        activated_at: new (globalThis as any).Date().toISOString(),
        metadata: {
            rollout_type: 'progressive',
            rollout_percentage: params.rolloutPercentage || 100,
            pilot_mode: true
        }
    }));

    const { error } = await tenantClient
        .from('brain_policy_deployments')
        .insert(deployments);

    if (!error) {
        const { GovernanceAuditService } = await import('./governance-audit.service');
        await GovernanceAuditService.recordEvent({
            actor_id: params.deployedBy,
            actor_roles: [],
            action: 'POLICY_ACTIVATE',
            category: 'POLICY',
            target_type: 'POLICY_VERSION',
            target_id: params.versionId,
            scope_id: 'global',
            result: 'SUCCESS',
            message: `Despliegue progresivo iniciado (${params.pilotScopes.length} scopes)`,
            metadata: { 
                rollout: 'progressive', 
                pilot_count: params.pilotScopes.length 
            },
            severity: 'INFO'
        });
    }

    return !error;
}

/**
 * REMATE 4: Sandbox & Promotion
 * Initiates a simulation deployment for a policy version.
 */
export async function simulatePolicyVersion(
    tenant: TenantContext,
    params: {
        versionId: string;
        scope: string;
        simulatedBy: string;
    }
): Promise<{ success: boolean; deploymentId?: string; error?: string }> {
    const tenantClient = getTenantClient(tenant);

    // 1. Create simulated deployment
    const { data: deployment, error } = await tenantClient
        .from('brain_policy_deployments')
        .insert([{
            version_id: params.versionId,
            deployment_scope: params.scope,
            deployment_status: 'simulated',
            activated_by: params.simulatedBy,
            activated_at: new (globalThis as any).Date().toISOString(),
            metadata: { simulation_mode: true }
        }])
        .select()
        .single();

    if (error) return { success: false, error: error.message };

    // 2. Record Governance Event
    const { GovernanceAuditService } = await import('./governance-audit.service');
    await GovernanceAuditService.recordEvent({
        actor_id: params.simulatedBy,
        actor_roles: [],
        action: 'POLICY_ACTIVATE', // We use ACTIVATE with simulated status
        category: 'POLICY',
        target_type: 'POLICY_VERSION',
        target_id: params.versionId,
        scope_id: params.scope,
        result: 'SUCCESS',
        message: 'Simulación de Sandbox iniciada',
        metadata: { deployment_id: deployment.id, mode: 'sandbox' },
        severity: 'INFO'
    });

    return { success: true, deploymentId: deployment.id };
}

/**
 * Promotes a simulated deployment to active production status.
 */
export async function promoteSimulationToActive(
    tenant: TenantContext,
    params: {
        deploymentId: string;
        promotedBy: string;
    }
): Promise<{ success: boolean; error?: string }> {
    const tenantClient = getTenantClient(tenant);

    // 1. Fetch deployment
    const { data: deployment, error: fetchErr } = await tenantClient
        .from('brain_policy_deployments')
        .select('id, version_id, deployment_scope, deployment_status')
        .eq('id', params.deploymentId)
        .single();

    if (fetchErr || !deployment) return { success: false, error: 'Deployment not found' };
    if (deployment.deployment_status !== 'simulated') {
        return { success: false, error: 'Only simulated deployments can be promoted.' };
    }

    // 2. Role Check: Requires DeployOperator or similar (vía activatePolicyVersion logic)
    // For simplicity in this step, we assume the caller has rights or we delegate to activation
    const result = await activatePolicyVersion(tenant, deployment.version_id, params.promotedBy);

    
    if (result.success) {
        // 3. Update deployment record to active
        await tenantClient
            .from('brain_policy_deployments')
            .update({ 
                deployment_status: 'active',
                activated_at: new (globalThis as any).Date().toISOString()
            })
            .eq('id', params.deploymentId);

        const { GovernanceAuditService } = await import('./governance-audit.service');
        await GovernanceAuditService.recordEvent({
            actor_id: params.promotedBy,
            actor_roles: [],
            action: 'POLICY_ACTIVATE',
            category: 'POLICY',
            target_type: 'POLICY_DEPLOYMENT',
            target_id: params.deploymentId,
            scope_id: deployment.deployment_scope,
            result: 'SUCCESS',
            message: 'Promoción de Sandbox a Producción completada',
            metadata: { previous_status: 'simulated' },
            severity: 'CRITICAL'
        });
    }

    return result;
}




import { requireAuth, guardGovernanceRole } from '@/lib/rbac';
import { activatePolicyVersion } from '@/lib/brain/policy-registry';
import { GovernanceAuditService } from '@/lib/brain/governance-audit.service';
import { resolveTenant } from '@/lib/tenant';
import { NextResponse } from 'next/server';

/**
 * POST /api/policies/activate
 * Activates an approved policy version.
 * Restricted to users with 'DeployOperator' role.
 * Enforces Separation of Duties (SoD).
 */
export async function POST(req: Request) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        // 1. Check Governance Role (DeployOperator for activation)
        const roleErr = guardGovernanceRole(user, 'DeployOperator');
        if (roleErr) {
            await GovernanceAuditService.recordBlockedAction({
                actor_id: user.id,
                actor_roles: user.powers?.governance_roles || [],
                action: 'POLICY_ACTIVATE',
                target_type: 'POLICY_VERSION',
                target_id: 'unknown',
                scope_id: user.company_id || 'global',
                reason: 'Missing DeployOperator Role',
                reason_code: 'permission_denied'
            });
            return roleErr;
        }

        const body = await req.json();
        const versionId = body.versionId || body.version_id;
        
        if (!versionId) {
            return NextResponse.json({ error: 'versionId is required' }, { status: 400 });
        }

        const tenant = await resolveTenant(req);
        if (!tenant) {
            return NextResponse.json({ error: 'Tenant context not resolved' }, { status: 400 });
        }

        // 2. Execute activation in registry
        const result = await activatePolicyVersion(tenant, versionId, user.id);

        if (!result.success) {
            return NextResponse.json({ 
                error: result.error || 'Activation failed' 
            }, { status: 403 });
        }

        return NextResponse.json({ 
            success: true, 
            message: 'Policy version activated successfully' 
        });

    } catch (err: any) {
        console.error('[API][PolicyActivation] Error:', err.message);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

import { requireAuth, guardGovernanceRole } from '@/lib/rbac';
import { proposePolicyVersion } from '@/lib/brain/policy-registry';
import { resolveTenant } from '@/lib/tenant';
import { NextResponse } from 'next/server';


/**
 * POST /api/policies/propose
 * Proposes a new policy version for validation and approval.
 * Restricted to users with 'Author' role and level >= 5.
 */
export async function POST(req: Request) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        // Resolve Tenant for BYOD
        const tenant = await resolveTenant(req);
        if (!tenant) {
            return NextResponse.json({ error: 'Tenant context missing or invalid' }, { status: 403 });
        }


        // 1. Check Governance Role (Remate 2)
        const roleErr = guardGovernanceRole(user, 'Author');
        if (roleErr) return roleErr;

        const params = await req.json();
        
        // Validation of required fields
        if (!params.policyKey || !params.document || !params.changeSummary) {
            return NextResponse.json({ error: 'Missing required fields (policyKey, document, changeSummary)' }, { status: 400 });
        }

        // 2. Execute proposal in registry
        const versionId = await proposePolicyVersion(tenant, {
            policyKey: params.policyKey,
            label: params.label || params.policyKey,
            type: params.type || 'ai_policy',
            document: params.document,
            changeSummary: params.changeSummary,
            createdBy: user.id
        });


        if (!versionId) {
            return NextResponse.json({ error: 'Failed to propose policy version' }, { status: 500 });
        }

        return NextResponse.json({ 
            success: true, 
            version_id: versionId,
            message: 'Policy version proposed and validation initiated.'
        });

    } catch (err: any) {
        console.error('[API][PolicyProposal] Error:', err.message);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

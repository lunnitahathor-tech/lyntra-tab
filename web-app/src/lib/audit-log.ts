import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface AuditLogParams {
    tableName: string
    recordId?: string
    action: 'INSERT' | 'UPDATE' | 'DELETE'
    oldData?: any
    newData?: any
    userId?: string
    userEmail?: string
}

export async function createAuditLog({
    tableName,
    recordId,
    action,
    oldData,
    newData,
    userId,
    userEmail
}: AuditLogParams) {
    try {
        // Calculate changed fields for UPDATE operations
        const changedFields: string[] = []
        if (action === 'UPDATE' && oldData && newData) {
            Object.keys(newData).forEach(key => {
                if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
                    changedFields.push(key)
                }
            })
        }

        const { error } = await supabase
            .from('eth_audit_logs')
            .insert([{
                table_name: tableName,
                record_id: recordId,
                action,
                old_data: oldData,
                new_data: newData,
                changed_fields: changedFields.length > 0 ? changedFields : null,
                user_id: userId,
                user_email: userEmail
            }])

        if (error) {
            console.error('Error creating audit log:', error)
        }
    } catch (error) {
        console.error('Exception in createAuditLog:', error)
    }
}
export async function recordGovernanceAction(params: {
    companyId?: string;
    userId: string;
    actionType: 'POLICY_PROPOSE' | 'POLICY_APPROVE' | 'POLICY_ACTIVATE' | 'POLICY_ROLLBACK' | 'SANDBOX_PROMOTE' | 'FEDERATED_ACCESS';
    resourceKey: string;
    metadata: any;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
}) {
    try {
        const { error } = await supabase
            .from('eth_audit_logs')
            .insert([{
                table_name: 'governance_event',
                record_id: params.resourceKey,
                action: 'UPDATE', // Unified under UPDATE for governance state changes
                new_data: {
                    governance_action: params.actionType,
                    metadata: params.metadata,
                    severity: params.severity
                },
                user_id: params.userId,
                company_id: params.companyId
            }]);

        if (error) console.error('Error recording governance action:', error);
    } catch (error) {
        console.error('Exception in recordGovernanceAction:', error);
    }
}

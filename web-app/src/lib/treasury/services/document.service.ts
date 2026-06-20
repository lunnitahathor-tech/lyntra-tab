import { supabaseAdmin } from '@/lib/supabase-admin';
import { 
    DocumentRecord, 
    DocumentVersion, 
    DocumentStatus, 
    ExternalStorageProvider,
    DocumentType,
    DocumentTag,
    DocumentCaseFile,
    DocumentWorkflowHistory,
    DocumentInboxItem,
    CaseRequirementsStatus,
    AssignmentRole,
    DocumentAssignment,
    DocumentClassificationScope,
    DocumentRetentionPolicy,
    DocumentExpiryRecord,
    DocumentExplorerItem,
    DocumentViewerPayload,
    GError
} from '../contracts/documents';

export class DocumentService {
    // ─────────────────────────────────────────────────────────────────────────────
    // CORE REGISTRY OPERATIONS
    // ─────────────────────────────────────────────────────────────────────────────

    static async createDocument(payload: {
        tenant_id: string;
        company_id: string;
        title: string;
        document_type_id?: string;
        classification_scope_id?: string;
        owner_id: string;
        version: {
            external_file_ref: string;
            location_id: string;
            mime_type?: string;
            file_extension?: string;
            size_bytes?: number;
            metadata?: Record<string, any>;
            change_notes?: string;
            created_by: string;
        }
    }): Promise<DocumentRecord> {
        // 1. Insert Logical Document
        const { data: doc, error: docError } = await supabaseAdmin
            .from('documents')
            .insert({
                tenant_id: payload.tenant_id,
                company_id: payload.company_id,
                title: payload.title,
                document_type_id: payload.document_type_id,
                classification_scope_id: payload.classification_scope_id,
                owner_id: payload.owner_id,
                status: payload.document_type_id ? 'UPLOADED' : 'PENDING_CLASSIFICATION'
            })
            .select()
            .single();

        if (docError) throw new GError('DOC_CREATE_FAILED', 'Failed to create logical document registry', docError);

        // 2. Artifact Registry (First Version)
        const { data: version, error: vError } = await supabaseAdmin
            .from('document_versions')
            .insert({
                document_id: doc.id,
                version_number: 1,
                mime_type: payload.version.mime_type,
                file_extension: payload.version.file_extension,
                size_bytes: payload.version.size_bytes,
                metadata: payload.version.metadata || {},
                change_notes: payload.version.change_notes || 'Initial version',
                created_by: payload.version.created_by
            })
            .select()
            .single();

        if (vError) throw new GError('VERSION_CREATE_FAILED', 'Failed to create document version instance', vError);

        // 3. Physical Storage Binding
        const { data: location } = await supabaseAdmin
            .from('external_storage_locations')
            .select('connection_id')
            .eq('id', payload.version.location_id)
            .single();

        await supabaseAdmin.from('document_storage_bindings').insert({
            version_id: version.id,
            connection_id: location?.connection_id,
            location_id: payload.version.location_id,
            remote_object_id: payload.version.external_file_ref
        });

        // 4. Update Pointer
        await supabaseAdmin.from('documents').update({ current_version_id: version.id }).eq('id', doc.id);

        // 5. Audit
        await this.recordWorkflow(doc.id, null, doc.status as DocumentStatus, payload.version.created_by, 'Documento registrado e instanciado.');

        return { ...doc, current_version_id: version.id };
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // TAXONOMY OPERATIONS
    // ─────────────────────────────────────────────────────────────────────────────

    static async getClassificationScopes(tenant_id: string): Promise<DocumentClassificationScope[]> {
        const { data, error } = await supabaseAdmin
            .from('document_classification_scopes')
            .select('*')
            .eq('tenant_id', tenant_id);
        
        if (error) throw new GError('SCOPE_FETCH_FAILED', 'Failed to fetch classification scopes', error);
        return data || [];
    }

    static async getDocumentTypes(tenant_id: string, scope_id?: string): Promise<DocumentType[]> {
        let query = supabaseAdmin.from('document_types').select('*').eq('tenant_id', tenant_id);
        if (scope_id) query = query.eq('scope_id', scope_id);
        
        const { data, error } = await query;
        if (error) throw new GError('TYPE_FETCH_FAILED', 'Failed to fetch document types', error);
        return data || [];
    }

    static async classifyDocument(docId: string, typeId: string, scopeId: string, userId: string): Promise<void> {
        const { data: doc } = await supabaseAdmin.from('documents').select('status').eq('id', docId).single();
        
        await supabaseAdmin
            .from('documents')
            .update({ 
                document_type_id: typeId, 
                classification_scope_id: scopeId,
                status: 'UPLOADED',
                updated_at: new Date().toISOString()
            })
            .eq('id', docId);

        await this.recordWorkflow(docId, (doc?.status as DocumentStatus) || 'PENDING_CLASSIFICATION', 'UPLOADED', userId, 'Documento clasificado correctamente.');
    }

    static async addVersion(docId: string, payload: {
        external_file_ref: string;
        location_id: string;
        mime_type?: string;
        file_extension?: string;
        size_bytes?: number;
        metadata?: Record<string, any>;
        change_notes?: string;
        created_by: string;
        external_provider?: string;
    }): Promise<DocumentVersion> {
        // 1. Get current max version
        const { data: currentVersions } = await supabaseAdmin
            .from('document_versions')
            .select('version_number')
            .eq('document_id', docId)
            .order('version_number', { ascending: false })
            .limit(1);
        
        const nextVersion = (currentVersions?.[0]?.version_number || 0) + 1;

        // 2. Insert Artifact
        const { data: version, error: vError } = await supabaseAdmin
            .from('document_versions')
            .insert({
                document_id: docId,
                version_number: nextVersion,
                mime_type: payload.mime_type,
                file_extension: payload.file_extension,
                size_bytes: payload.size_bytes,
                metadata: payload.metadata || {},
                change_notes: payload.change_notes || `Version ${nextVersion}`,
                created_by: payload.created_by
            })
            .select()
            .single();

        if (vError) throw new GError('VERSION_CREATE_FAILED', 'Failed to create document version', vError);

        // 3. Physical Storage Binding
        const { data: location } = await supabaseAdmin
            .from('external_storage_locations')
            .select('connection_id')
            .eq('id', payload.location_id)
            .single();

        await supabaseAdmin.from('document_storage_bindings').insert({
            version_id: version.id,
            connection_id: location?.connection_id,
            location_id: payload.location_id,
            remote_object_id: payload.external_file_ref
        });

        // 4. Update Pointer
        await supabaseAdmin.from('documents').update({ current_version_id: version.id }).eq('id', docId);

        // 5. Audit
        await this.recordWorkflow(docId, null, null as any, payload.created_by, `Nueva versión (${nextVersion}) cargada.`);

        return version;
    }

    static async replaceCurrentVersion(docId: string, payload: Parameters<typeof DocumentService.addVersion>[1]): Promise<DocumentVersion> {
        return this.addVersion(docId, { ...payload, change_notes: payload.change_notes || 'Reemplazo de versión actual' });
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // CONTEXT: CASE FILE LINKING
    // ─────────────────────────────────────────────────────────────────────────────

    static async linkToCase(docId: string, caseId: string, userId: string): Promise<void> {
        const { error } = await supabaseAdmin
            .from('document_case_file_documents')
            .insert({ case_file_id: caseId, document_id: docId });
        
        if (error) throw new GError('LINK_FAILED', 'Failed to link document to case', error);

        await supabaseAdmin.from('documents').update({ case_file_id: caseId }).eq('id', docId);
        await this.recordWorkflow(docId, null, null as any, userId, `Vinculado al expediente: ${caseId}`);
    }

    static async unlinkFromCase(docId: string, caseId: string, userId: string): Promise<void> {
        await supabaseAdmin
            .from('document_case_file_documents')
            .delete()
            .match({ case_file_id: caseId, document_id: docId });

        await supabaseAdmin.from('documents').update({ case_file_id: null }).eq('id', docId);
        await this.recordWorkflow(docId, null, null as any, userId, `Desvinculado del expediente: ${caseId}`);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // COMPLIANCE: RETENTION & EXPIRY
    // ─────────────────────────────────────────────────────────────────────────────

    /**
     * Engine to scan for expired documents and trigger system alerts & records
     */
    static async checkExpirations(tenant_id: string): Promise<void> {
        const now = new Date().toISOString();
        const { data: docs, error } = await supabaseAdmin
            .from('documents')
            .select(`id, title, expires_at, company_id, document_type_id`)
            .eq('tenant_id', tenant_id)
            .lt('expires_at', now)
            .not('status', 'in', '("EXPIRED","ARCHIVED","REJECTED")');

        if (error) throw new GError('EXPIRY_CHECK_FAILED', 'Failed to scan for expired documents', error);

        for (const doc of docs || []) {
            await this.markExpired(doc.id, 'SYSTEM', 'Expiración detectada por el motor de cumplimiento.');
            
            // Register Expiry Record
            await supabaseAdmin.from('document_expiry_records').insert({
                document_id: doc.id,
                expiration_date: doc.expires_at,
                alert_triggered: true,
                alert_date: now,
                status: 'ACTIVE'
            });

            // Alerts integration (Legacy table system_alerts for now)
            await supabaseAdmin.from('system_alerts').insert({
                tenant_id,
                company_id: doc.company_id,
                alert_type: 'DOCUMENT_EXPIRED',
                title: `DOCUMENTO VENCIDO: ${doc.title}`,
                severity: 'HIGH',
                metadata: { document_id: doc.id, document_type: doc.document_type_id }
            });
        }
    }

    static async markExpired(docId: string, userId: string, comment?: string): Promise<void> {
        await this.transitionStatus(docId, 'EXPIRED', userId, comment || 'Marcado como expirado.');
    }

    static async registerRetentionPolicy(policy: Omit<DocumentRetentionPolicy, 'id' | 'created_at'>): Promise<void> {
        const { error } = await supabaseAdmin
            .from('document_retention_policies')
            .insert(policy);
        
        if (error) throw new GError('POLICY_REGISTER_FAILED', 'Failed to register retention policy', error);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // WORKFLOW STATE MACHINE
    // ─────────────────────────────────────────────────────────────────────────────

    static async submitForReview(docId: string, userId: string, comment?: string): Promise<void> {
        await this.transitionStatus(docId, 'PENDING_REVIEW', userId, comment || 'Enviado para revisión formal.');
    }

    static async approveDocument(docId: string, userId: string, comment?: string): Promise<void> {
        await this.transitionStatus(docId, 'APPROVED', userId, comment || 'Documento aprobado y validado.');
    }

    static async rejectDocument(docId: string, userId: string, comment: string): Promise<void> {
        await this.transitionStatus(docId, 'REJECTED', userId, comment);
    }

    static async requestMoreDocumentation(docId: string, userId: string, comment: string): Promise<void> {
        await this.transitionStatus(docId, 'INFORMATION_REQUESTED', userId, comment);
    }

    static async archiveDocument(docId: string, userId: string, comment?: string): Promise<void> {
        await supabaseAdmin.from('documents').update({ archived_at: new Date().toISOString() }).eq('id', docId);
        await this.transitionStatus(docId, 'ARCHIVED', userId, comment || 'Documento movido al archivo histórico.');
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // ASSIGNMENTS & OWNERSHIP
    // ─────────────────────────────────────────────────────────────────────────────

    static async assignDocument(docId: string, assignedTo: string, assignedBy: string, role: AssignmentRole, expiresAt?: string): Promise<void> {
        await supabaseAdmin.from('document_assignments').insert({
            document_id: docId,
            assigned_to: assignedTo,
            assigned_by: assignedBy,
            role_scope: role,
            expires_at: expiresAt,
            status: 'ACTIVE'
        });

        await this.recordWorkflow(docId, null, null as any, assignedBy, `Asignado a usuario como ${role}.`, { assigned_to: assignedTo });
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // INTERNAL UTILS
    // ─────────────────────────────────────────────────────────────────────────────

    private static async transitionStatus(docId: string, toStatus: DocumentStatus, userId: string, comment?: string): Promise<void> {
        const { data: doc } = await supabaseAdmin.from('documents').select('status').eq('id', docId).single();
        const fromStatus = doc?.status as DocumentStatus;

        const { error } = await supabaseAdmin
            .from('documents')
            .update({ status: toStatus, updated_at: new Date().toISOString() })
            .eq('id', docId);

        if (error) throw new GError('STATUS_UPDATE_FAILED', `Failed to transition to ${toStatus}`, error);

        await this.recordWorkflow(docId, fromStatus, toStatus, userId, comment);
    }

    private static async recordWorkflow(docId: string, from: DocumentStatus | null, to: DocumentStatus, by: string, comment?: string, metadata: Record<string, any> = {}): Promise<void> {
        await supabaseAdmin.from('document_workflow_history').insert({
            document_id: docId,
            from_status: from,
            to_status: to,
            performed_by: by,
            comment,
            metadata
        });
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // OPERATIONAL VIEWS
    // ─────────────────────────────────────────────────────────────────────────────

    static async getDocumentExplorer(tenant_id: string, company_id: string): Promise<DocumentExplorerItem[]> {
        const { data: docs, error } = await supabaseAdmin
            .from('documents')
            .select(`
                id, title, status, updated_at, owner_id, 
                document_types(label), 
                document_classification_scopes(label),
                document_versions(version_number)
            `)
            .eq('tenant_id', tenant_id)
            .eq('company_id', company_id);
        
        if (error) throw new GError('EXPLORER_FETCH_FAILED', 'Failed to fetch documents for explorer', error);

        return (docs || []).map(d => ({
            id: d.id,
            title: d.title,
            type_label: (d.document_types as any)?.label || 'Sin tipo',
            scope_label: (d.document_classification_scopes as any)?.label || 'Sin alcance',
            status: d.status as DocumentStatus,
            current_version_number: Math.max(...(d.document_versions as any[]).map(v => v.version_number), 0),
            updated_at: d.updated_at,
            owner_name: 'System Owner' // Placeholder for user join if needed
        }));
    }

    static async getDocumentViewerPayload(docId: string): Promise<DocumentViewerPayload> {
        const { data: doc, error } = await supabaseAdmin
            .from('documents')
            .select(`
                *,
                current_version:document_versions!documents_current_version_id_fkey(*),
                workflow_history:document_workflow_history(*),
                all_versions:document_versions(*)
            `)
            .eq('id', docId)
            .single();
        
        if (error) throw new GError('VIEWER_PAYLOAD_FAILED', 'Failed to fetch viewer payload', error);

        // Fetch signed URL or access link via Storage Service (Conceptually)
        // For now, we mock the URL or use a placeholder
        const access_url = '#'; 

        return {
            document: doc as DocumentRecord,
            current_version: doc.current_version as DocumentVersion,
            access_url,
            workflow_history: (doc.workflow_history || []) as DocumentWorkflowHistory[],
            recent_versions: (doc.all_versions || []) as DocumentVersion[]
        };
    }

    static async getDocumentInbox(tenant_id: string, company_id?: string): Promise<DocumentInboxItem[]> {
        return this.getInboxItems(tenant_id, company_id);
    }

    static async getInboxItems(tenant_id: string, company_id?: string): Promise<DocumentInboxItem[]> {
        let query = supabaseAdmin
            .from('documents')
            .select(`id, title, status, created_at, document_type_id, case_file_id, expires_at`)
            .eq('tenant_id', tenant_id);
        
        if (company_id) query = query.eq('company_id', company_id);

        const { data: docs, error } = await query;
        if (error) throw new GError('TRIAGE_FETCH_FAILED', 'Failed to fetch triage items', error);

        const now = new Date();
        
        // Fetch IDP Jobs requiring review to map them back to documents
        const { data: idpJobs } = await supabaseAdmin
            .from('eth_idp_jobs')
            .select('document_id, status')
            .in('status', ['REVIEW_REQUIRED', 'FAILED']);

        const idpReviewDocIds = new Set(idpJobs?.map(j => j.document_id).filter(Boolean));

        return (docs || []).map(doc => {
            if (idpReviewDocIds.has(doc.id)) return { id: doc.id, title: doc.title, status: doc.status as DocumentStatus, reason: 'IDP_REVIEW', severity: 'HIGH', created_at: doc.created_at } as DocumentInboxItem;
            if (!doc.document_type_id) return { id: doc.id, title: doc.title, status: doc.status as DocumentStatus, reason: 'UNCLASSIFIED', severity: 'HIGH', created_at: doc.created_at } as DocumentInboxItem;
            if (doc.status === 'PENDING_REVIEW') return { id: doc.id, title: doc.title, status: doc.status as DocumentStatus, reason: 'PENDING_REVIEW', severity: 'MEDIUM', created_at: doc.created_at } as DocumentInboxItem;
            if (doc.expires_at && new Date(doc.expires_at) < now) return { id: doc.id, title: doc.title, status: 'EXPIRED' as DocumentStatus, reason: 'EXPIRED', severity: 'CRITICAL', created_at: doc.created_at } as DocumentInboxItem;
            if (!doc.case_file_id) return { id: doc.id, title: doc.title, status: doc.status as DocumentStatus, reason: 'NO_CASE', severity: 'LOW', created_at: doc.created_at } as DocumentInboxItem;
            return null;
        }).filter(Boolean) as DocumentInboxItem[];
    }

    static async getCaseRequirementsStatus(case_file_id: string): Promise<CaseRequirementsStatus> {
        const { data: reqs } = await supabaseAdmin.from('document_case_file_requirements').select('document_type_id, is_mandatory, document_types(label)').eq('case_file_id', case_file_id);
        const { data: docs } = await supabaseAdmin.from('documents').select('id, document_type_id, status, expires_at').eq('case_file_id', case_file_id);
        
        const results = (reqs || []).map(r => {
            const doc = docs?.find(d => d.document_type_id === r.document_type_id);
            const status: any = !doc ? (r.is_mandatory ? 'MISSING' : 'OPTIONAL_MISSING') : (doc.expires_at && new Date(doc.expires_at) < new Date() ? 'EXPIRED' : 'PRESENT');
            return {
                document_type_id: r.document_type_id,
                label: (r.document_types as any)?.label || r.document_type_id,
                is_mandatory: r.is_mandatory,
                status,
                document_id: doc?.id
            };
        });

        return {
            case_file_id,
            total_requirements: results.length,
            present_count: results.filter(r => r.status === 'PRESENT').length,
            missing_count: results.filter(r => r.status === 'MISSING').length,
            expired_count: results.filter(r => r.status === 'EXPIRED').length,
            requirements: results as any
        };
    }
}

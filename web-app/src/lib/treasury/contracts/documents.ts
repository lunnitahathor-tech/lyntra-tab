/**
 * Lyntra OS: Document Management Contracts [CHAT 8 - DEFINITIVE ENTERPRISE FREEZE]
 */

// ─────────────────────────────────────────────────────────────────────────────
// 0. SHARED UTILS
// ─────────────────────────────────────────────────────────────────────────────

export type CaseFile = {
  id: string;
  caseId: string;
  documentId: string;
  uploadedAt: Date;
  uploadedBy: string;
  title?: string;
};

/**
 * Generic Error class for Treasury Domain
 */
export class GError extends Error {
    constructor(public code: string, message: string, public details?: any) {
        super(message);
        this.name = 'GError';
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. CORE LOGICAL REGISTRY
// ─────────────────────────────────────────────────────────────────────────────

export type DocumentStatus = 
    | 'UPLOADED' 
    | 'PENDING_CLASSIFICATION' 
    | 'PENDING_REVIEW' 
    | 'APPROVED' 
    | 'REJECTED' 
    | 'ARCHIVED' 
    | 'EXPIRED'
    | 'REPLACEMENT_PENDING'
    | 'INFORMATION_REQUESTED';

export interface DocumentRecord {
    id: string;
    tenant_id: string;
    company_id: string;
    title: string;
    document_type_id: string | null;
    classification_scope_id: string | null;
    status: DocumentStatus;
    case_file_id: string | null;
    owner_id: string;
    current_version_id: string | null;
    issued_at?: string;
    expires_at?: string;
    archived_at?: string;
    created_at: string;
    updated_at: string;
}

export interface DocumentLink {
    id: string;
    source_document_id: string;
    target_entity_type: string;
    target_entity_id: string;
    link_type: string;
    created_at: string;
}

export interface ExternalFileReference {
    provider: ExternalStorageProvider;
    remote_id: string;
    bucket?: string;
    path?: string;
}

export interface DocumentOwnership {
    owner_id: string;
    department_id?: string;
    access_level: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. ARTIFACT & VERSION REGISTRY
// ─────────────────────────────────────────────────────────────────────────────

export interface DocumentVersion {
    id: string;
    document_id: string;
    version_number: number;
    mime_type?: string;
    file_extension?: string;
    size_bytes?: number;
    checksum?: string;
    metadata: Record<string, any>;
    change_notes?: string;
    created_by: string;
    created_at: string;
}

export interface DocumentVersionHistory {
    document_id: string;
    versions: DocumentVersion[];
    total_versions: number;
}

export interface VersionChangeNote {
    version_id: string;
    author_id: string;
    note: string;
    created_at: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. STORAGE INFRASTRUCTURE
// ─────────────────────────────────────────────────────────────────────────────

export type ExternalStorageProvider = 
    | 'LOCAL_SUPABASE' 
    | 'GOOGLE_DRIVE' 
    | 'ONEDRIVE' 
    | 'SHAREPOINT' 
    | 'S3' 
    | 'DROPBOX' 
    | 'SYNOLOGY' 
    | 'SFTP';

export type ExternalStorageHealth = 'OK' | 'DEGRADED' | 'DISCONNECTED' | 'MAINTENANCE';

export interface ExternalStorageConnection {
    id: string;
    tenant_id: string;
    company_id: string | null;
    provider: ExternalStorageProvider;
    name: string;
    config: Record<string, any>;
    is_active: boolean;
    health_status: ExternalStorageHealth;
    last_check_at?: string;
    created_at: string;
    updated_at: string;
}

export interface ExternalStorageLocation {
    id: string;
    connection_id: string;
    tenant_id: string;
    company_id: string | null;
    path_root: string;
    friendly_name: string | null;
    is_default: boolean;
    created_at: string;
}

export interface DocumentStorageBinding {
    id: string;
    version_id: string;
    connection_id: string | null;
    location_id: string | null;
    remote_object_id: string;
    sync_status: string;
    last_sync_at: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. CONTEXT: CASE FILES
// ─────────────────────────────────────────────────────────────────────────────

export type CaseFileStatus = 'OPEN' | 'IN_REVIEW' | 'COMPLETED' | 'ARCHIVED';

export interface DocumentCaseFile {
    id: string;
    tenant_id: string;
    company_id: string;
    title: string;
    description: string | null;
    status: CaseFileStatus;
    owner_id: string;
    linked_entity_type?: string;
    linked_entity_id?: string;
    created_at: string;
    updated_at: string;
    closed_at?: string;
}

export interface CaseFileRequirement {
    id: string;
    case_file_id: string;
    document_type_id: string;
    is_mandatory: boolean;
    description?: string;
    status: 'PENDING' | 'FULFILLED' | 'EXPIRED';
}

export interface CaseFileDocumentLink {
    case_file_id: string;
    document_id: string;
    linked_at: string;
}

export interface CaseRequirementsStatus {
    case_file_id: string;
    total_requirements: number;
    present_count: number;
    missing_count: number;
    expired_count: number;
    requirements: Array<{
        document_type_id: string;
        label: string;
        is_mandatory: boolean;
        status: 'PRESENT' | 'MISSING' | 'EXPIRED' | 'OPTIONAL_MISSING';
        document_id?: string;
    }>;
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. TAXONOMY & GOVERNANCE
// ─────────────────────────────────────────────────────────────────────────────

export interface DocumentClassificationScope {
    id: string; // LEGAL, FINANCE, HR, etc.
    tenant_id: string;
    label: string;
    description: string | null;
    created_at: string;
}

export interface DocumentMetadataSchema {
    id: string;
    tenant_id: string;
    name: string;
    schema_definition: Record<string, any>;
    created_at: string;
}

export interface DocumentType {
    id: string;
    tenant_id: string;
    company_id: string | null;
    scope_id: string | null;
    label: string;
    description: string | null;
    is_required_globally: boolean;
    metadata_schema_id: string | null;
    created_at: string;
}

export interface DocumentTag {
    id: string;
    tenant_id: string;
    company_id: string | null;
    label: string;
    color_hex: string | null;
    created_at: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. OPS & UI LAYER
// ─────────────────────────────────────────────────────────────────────────────

export interface DocumentExplorerItem {
    id: string;
    title: string;
    type_label: string;
    scope_label: string;
    status: DocumentStatus;
    current_version_number: number;
    updated_at: string;
    owner_name: string;
}

export interface DocumentViewerPayload {
    document: DocumentRecord;
    current_version: DocumentVersion;
    access_url: string;
    workflow_history: DocumentWorkflowHistory[];
    recent_versions: DocumentVersion[];
}

export interface DocumentInboxItem {
    id: string;
    title: string;
    status: DocumentStatus;
    reason: 'UNCLASSIFIED' | 'PENDING_REVIEW' | 'NO_CASE' | 'EXPIRED' | 'INCOMPLETE_CASE' | 'INFORMATION_REQUESTED' | 'IDP_REVIEW';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    created_at: string;
}

export interface DocumentQuickAction {
    id: string;
    label: string;
    icon: string;
    action_type: 'WORKFLOW' | 'NAVIGATION' | 'STORAGE';
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. WORKFLOW & ASSIGNMENTS
// ─────────────────────────────────────────────────────────────────────────────

export type DocumentWorkflowStatus = DocumentStatus;

export type DocumentWorkflowAction = 
    | 'CLASSIFY' 
    | 'SUBMIT' 
    | 'APPROVE' 
    | 'REJECT' 
    | 'REQUEST_INFO' 
    | 'ARCHIVE' 
    | 'RESTORE';

export type DocumentReviewDecision = 'APPROVE' | 'REJECT' | 'NEEDS_WORK';

export type AssignmentRole = 'OWNER' | 'REVIEWER' | 'APPROVER' | 'EDITOR' | 'VIEWER';

export interface DocumentAssignment {
    id: string;
    document_id: string;
    assigned_to: string;
    assigned_by: string;
    role_scope: AssignmentRole;
    expires_at?: string;
    status: 'ACTIVE' | 'COMPLETED' | 'REVOKED';
    created_at: string;
    updated_at: string;
}

export interface DocumentWorkflowHistory {
    id: string;
    document_id: string;
    from_status: DocumentStatus | null;
    to_status: DocumentStatus;
    performed_by: string;
    comment: string | null;
    metadata: Record<string, any>;
    created_at: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. COMPLIANCE & RETENTION
// ─────────────────────────────────────────────────────────────────────────────

export type DocumentRetentionStatus = 'ACTIVE' | 'PENDING_DESTRUCTION' | 'EXTENDED' | 'PERMANENT';

export type RetentionAction = 'ARCHIVE' | 'DESTROY' | 'NOTIFY';

export interface DocumentRetentionPolicy {
    id: string;
    tenant_id: string;
    document_type_id: string;
    retention_period_years: number;
    action_after_period: RetentionAction;
    created_at: string;
}

export interface DocumentExpiryRecord {
    id: string;
    document_id: string;
    expiration_date: string;
    alert_triggered: boolean;
    alert_date: string | null;
    status: DocumentRetentionStatus;
    created_at: string;
}

export interface DocumentExpiryAlert {
    document_id: string;
    title: string;
    expiry_date: string;
    severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. INTELLIGENT DOCUMENT PROCESSING (IDP) - DEFINITIVE GRAMMAR
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Entrypoints: Formal Source Tracking
 */
export type DocumentIngestionSource = 
    | 'MANUAL_UPLOAD'     // Usuario sube archivo
    | 'OPERATIONAL_INBOX' // Bandeja de entrada de documentos
    | 'BATCH_IMPORT'      // Importación masiva
    | 'SOURCE_CONNECTOR'  // Drive, S3, etc.
    | 'BANK_FEED'         // Statement automated import
    | 'EMAIL_PIPELINE'    // Recepción vía email
    | 'MOBILE_SCAN';      // Captura desde App

/**
 * Job Taxonomy: Separation of Concerns
 */
export type IngestionJobStatus = 'INITIATED' | 'UPLOADING' | 'TRANSFERRED' | 'FAILED';
export type OCRProcessingStatus = 'QUEUED' | 'PROCESSING' | 'EXTRACTED' | 'FAILED';
export type ExtractionStatus = 'RAW' | 'STRUCTURED' | 'VALIDATING' | 'READY_FOR_REVIEW' | 'COMPLETED';

/**
 * 9.1 INGESTION: The entry job
 */
export interface DocumentIngestionJob {
    id: string;
    company_id: string;
    source: DocumentIngestionSource;
    external_reference?: string;
    owner_id: string;
    status: IngestionJobStatus;
    created_at: string;
}

/**
 * 9.2 OCR PROCESSING: The engine job
 */
export interface OCRProcessingJob {
    id: string;
    ingestion_job_id: string;
    document_id?: string;
    provider: 'TESSERACT' | 'TEXTRACT' | 'AZURE_DOC_AI' | 'INTERNAL_VISION';
    status: OCRProcessingStatus;
    raw_result_id?: string;
    created_at: string;
}

/**
 * 9.3 RESULTS: Raw and Classified
 */
export interface OCRRawResult {
    id: string;
    job_id: string;
    full_text: string;
    pages_count: number;
    language_detected?: string;
    created_at: string;
}

export interface DocumentClassificationResult {
    document_id: string;
    suggested_type_id: string;
    confidence: number;
    reasoning?: string;
    is_confirmed: boolean;
}

/**
 * 9.4 EXTRACTION: Structured Domain Data
 */
export interface ExtractedField {
    key: string;
    value: any;
    label: string;
    confidence: number;
    raw_value?: string;
    page_number?: number;
    bounding_box?: any;
    validation_status: 'SUCCESS' | 'WARNING' | 'ERROR';
    validation_message?: string;
}

export interface StructuredDocumentData {
    id: string;
    job_id: string;
    company_id: string;
    suggested_type: string;
    confirmed_type?: string;
    confidence_score: number;
    fields: ExtractedField[];
    raw_text?: string;
    is_human_reviewed: boolean;
    reviewed_at?: string;
    metadata: Record<string, any>;
}

/**
 * 9.5 VALIDATION: Rule Engine Results
 */
export interface DocumentValidationResult {
    extraction_id: string;
    overall_status: 'PASSED' | 'WARNING' | 'FAILED';
    issues: IDPValidationIssue[];
    validated_at: string;
}

export interface IDPValidationIssue {
    id: string;
    extraction_id: string;
    rule_code: string;
    severity: 'INFO' | 'WARN' | 'CRITICAL';
    message: string;
    field_key?: string;
    status: 'ACTIVE' | 'RESOLVED' | 'IGNORED';
}

/**
 * 9.6 REVIEW & AUDIT: Human-in-the-loop
 */
export type OCRReviewDecision = 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES' | 'MARK_AS_DUPLICATE';

export interface IDPFieldCorrection {
    id: string;
    extraction_id: string;
    field_key: string;
    old_value: any;
    new_value: any;
    changed_by: string;
    changed_at: string;
    change_reason?: string;
}

/**
 * 9.7 SPECIALIZED: Bank Statements / Financial
 */
export interface ExtractedBankStatement {
    account_number?: string;
    iban?: string;
    currency: string;
    period_start?: string;
    period_end?: string;
    opening_balance?: number;
    closing_balance?: number;
    total_credits?: number;
    total_debits?: number;
    movements_count?: number;
}

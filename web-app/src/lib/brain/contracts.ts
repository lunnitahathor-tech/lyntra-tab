// ==========================================
// BRAIN IA - FRONTEND CONTRACTS
// ==========================================

export type OrganizationalNode = {
  id: string;
  name: string;
  type: 'company' | 'department' | 'team' | 'project';
  parentId?: string;
  children?: OrganizationalNode[];
};

export type BudgetCostCenter = {
  id: string;
  name: string;
  code: string;
  department: string;
};

export type BudgetProject = {
  id: string;
  name: string;
  code: string;
  manager: string;
  budget: number;
};

export type BrainThreadType = 'DIRECT' | 'GROUP' | 'CHANNEL' | 'ENTITY_ROOM' | 'AI_SESSION' | 'HYBRID';
export type BrainMemberRole = 'OWNER' | 'ADMIN' | 'MODERATOR' | 'MEMBER' | 'READONLY';
export type BrainMessageType = 'TEXT' | 'FILE' | 'SYSTEM' | 'AI' | 'ALERT' | 'SNAPSHOT' | 'ACTION' | 'ENTITY_REF';
export type BrainDeliveryChannel = 'WHATSAPP' | 'TELEGRAM' | 'EMAIL' | 'WEBHOOK';
export type BrainDeliveryStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'CANCELLED';

export interface BrainThread {
    id: string;
    company_id: string;
    group_id?: string;
    thread_type: BrainThreadType;
    title?: string;
    slug?: string;
    description?: string;
    linked_entity_type?: string;
    linked_entity_id?: string;
    created_by: string;
    is_private: boolean;
    is_archived: boolean;
    is_locked: boolean;
    last_message_at?: string;
    archived_at?: string;
    locked_at?: string;
    created_at: string;
    updated_at: string;
}

export interface BrainThreadMember {
    id: string;
    thread_id: string;
    user_id: string;
    member_role: BrainMemberRole;
    joined_at: string;
    invited_by?: string;
    muted_until?: string;
    is_pinned: boolean;
    is_archived: boolean;
    archived_at?: string;
    last_read_message_id?: string;
    last_read_at?: string;
    can_post: boolean;
    can_upload: boolean;
    can_invite: boolean;
    is_active: boolean;
    removed_at?: string;
    created_at: string;
    updated_at: string;
}

export interface BrainMessage {
    id: string;
    thread_id: string;
    sender_user_id?: string;
    message_type: BrainMessageType;
    body?: string;
    body_plain?: string;
    parent_message_id?: string;
    reply_count: number;
    metadata: { [key: string]: any };
    is_edited: boolean;
    edited_at?: string;
    deleted_at?: string;
    created_at: string;
    updated_at: string;
}

export interface BrainExternalDelivery {
    id: string;
    company_id: string;
    snapshot_id?: string;
    ai_run_id?: string;
    source_thread_id?: string;
    delivery_channel: BrainDeliveryChannel;
    destination_label: string;
    destination_ref?: string;
    delivery_status: BrainDeliveryStatus;
    sent_by?: string;
    sent_at?: string;
    error_message?: string;
    payload: { [key: string]: any };
    created_at: string;
}

export interface BrainSnapshot {
    id: string;
    company_id: string;
    thread_id?: string;
    provider?: string;
    source_type?: string;
    source_ref?: string;
    snapshot_type: string;
    title: string;
    summary?: string;
    payload_raw?: { [key: string]: any };
    payload_normalized: { [key: string]: any };
    status: 'received' | 'normalized' | 'linked' | 'processed' | 'failed';
    captured_at?: string;
    received_at: string;
    processed_at?: string;
    error_message?: string;
    generated_by_user_id?: string;
    generated_by_ai_run_id?: string;
    date_scope_start?: string;
    date_scope_end?: string;
    created_at: string;
    updated_at: string;
}
export interface BrainAttachment {
    id: string;
    message_id: string;
    company_id: string;
    file_name: string;
    file_size: number;
    mime_type: string;
    storage_path: string;
    status: 'pending' | 'uploaded' | 'failed';
    created_at: string;
}

export type BrainIntegrationStatus = 'connected' | 'disconnected' | 'syncing' | 'error' | 'degraded';

export interface BrainIntegration {
    id: string;
    company_id: string;
    provider: string;
    name: string;
    integration_type: string;
    status: BrainIntegrationStatus;
    config_public: { [key: string]: any };
    last_sync_at?: string;
    last_error?: string;
    created_at: string;
    updated_at: string;
}

// ==========================================
// SEARCH CONTRACTS
// ==========================================

export type BrainSearchResultType = 'MESSAGE' | 'THREAD' | 'ATTACHMENT' | 'MENTION' | 'SNAPSHOT' | 'AI_RUN';

export interface BrainSearchNavigationTarget {
    thread_id: string;
    message_id?: string;
    view?: 'chat' | 'context' | 'integrations';
}

export interface BrainSearchResult {
    id: string;
    type: BrainSearchResultType;
    company_id: string;
    title: string;
    subtitle?: string;
    snippet?: string;
    matched_text?: string;
    created_at: string;
    created_by_name?: string;
    navigation: BrainSearchNavigationTarget;
    metadata: { [key: string]: any };
}

export interface BrainSearchFilters {
    types?: BrainSearchResultType[];
    thread_id?: string;
    date_from?: string;
    date_to?: string;
    sender_id?: string;
    has_attachments?: boolean;
}

export interface BrainSearchResponse {
    query: string;
    results: BrainSearchResult[];
    total_count: number;
    took_ms: number;
    is_hybrid?: boolean;
    semantic_matches?: number;
}

// ==========================================
// SEMANTIC SEARCH CONTRACTS (V2.6)
// ==========================================

export interface BrainSemanticSearchMatch {
    id: string;
    entity_type: string;
    entity_id: string;
    thread_id?: string;
    similarity: number;
    content_excerpt: string;
    metadata: { [key: string]: any };
}

export interface HybridSearchRequest {
    query: string;
    company_id: string;
    user_id: string;
    filters: BrainSearchFilters;
    limit?: number;
    threshold?: number;
}

// ==========================================
// ANALYTICS & OBSERVABILITY CONTRACTS
// ==========================================

export interface BrainAnalyticsEvent {
    id: string;
    company_id: string;
    user_id?: string;
    event_name: string;
    entity_type?: string;
    entity_id?: string;
    thread_id?: string;
    metadata: { [key: string]: any };
    occurred_at: string;
}

export interface BrainMetricSeries {
    label: string;
    value: number;
    timestamp: string;
}

export interface BrainUsageMetrics {
    active_users: number;
    active_threads: number;
    messages_sent: number;
    attachments_shared: number;
    message_volume_trend: BrainMetricSeries[];
}

export interface BrainHealthSignals {
    status: 'healthy' | 'warning' | 'critical';
    message_delivery_failure_rate: number;
    attachment_upload_failure_rate: number;
    ai_run_failure_rate: number;
    snapshot_processing_failure_rate: number;
    last_updated: string;
}

export interface BrainAiAnalytics {
    total_runs: number;
    success_rate: number;
    top_commands: { command: string; count: number }[];
    error_distribution: { error_type: string; count: number }[];
}

// ==========================================
// AUTOMATION & WORKFLOWS CONTRACTS (V2.10)
// ==========================================

export type AutomationStatus = 'draft' | 'active' | 'paused' | 'disabled' | 'archived';

export type AutomationExecutionStatus = 
    | 'queued' 
    | 'running' 
    | 'completed' 
    | 'failed' 
    | 'skipped' 
    | 'cancelled';

export type AutomationTriggerType = 
    | 'event_trigger'
    | 'schedule_trigger'
    | 'manual_trigger'
    | 'external_webhook'
    | 'message_sent';

export type AutomationEventName = 
    | 'bank_sync_failed'
    | 'reconciliation_unmatched'
    | 'forecast_deviation'
    | 'payment_status_changed'
    | 'alert_created'
    | 'alert_escalated'
    | 'document_uploaded'
    | 'document_pending_review'
    | 'ocr_failed'
    | 'ocr_validated'
    | 'case_overdue'
    | 'message_sent';

export type AutomationActionType = 
    | 'post_message'
    | 'create_alert'
    | 'update_entity_status'
    | 'assign_owner'
    | 'add_comment'
    | 'trigger_webhook'
    | 'enqueue_job'
    | 'ai_analyze';

export type ConditionOperator = 
    | 'eq' 
    | 'neq' 
    | 'gt' 
    | 'gte' 
    | 'lt' 
    | 'lte' 
    | 'in' 
    | 'not_in' 
    | 'contains' 
    | 'exists' 
    | 'is_empty';

export interface AutomationCondition {
    field: string;
    operator: ConditionOperator;
    value: any;
    logic?: 'AND' | 'OR';
}

export interface AutomationAction {
    type: AutomationActionType;
    params: Record<string, any>;
    is_async: boolean;
}

export interface AutomationRule {
    id: string;
    company_id: string;
    name: string;
    description?: string;
    status: AutomationStatus;
    trigger_type: AutomationTriggerType;
    event_name?: AutomationEventName;
    condition_payload: {
        conditions: AutomationCondition[];
        logic: 'AND' | 'OR';
    };
    action_payload: AutomationAction[];
    cooldown_seconds?: number;
    max_executions_per_window?: number;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface AutomationSchedule {
    id: string;
    company_id: string;
    rule_id: string;
    frequency_type: 'once' | 'daily' | 'weekly' | 'monthly' | 'cron';
    cron_expression?: string;
    next_run_at: string;
    last_run_at?: string;
    is_active: boolean;
    timezone: string;
}

export interface WebhookConfig {
    id: string;
    company_id: string;
    name: string;
    direction: 'inbound' | 'outbound';
    url: string;
    secret?: string;
    event_type?: string;
    is_active: boolean;
    auth_config?: Record<string, any>;
}

export interface AutomationExecution {
    id: string;
    company_id: string;
    rule_id: string;
    trigger_type: AutomationTriggerType;
    event_name?: string;
    entity_id?: string;
    entity_type?: string;
    status: AutomationExecutionStatus;
    started_at: string;
    completed_at?: string;
    error_message?: string;
    result_payload?: any;
}
// ==========================================
// AI GOVERNANCE CONTRACTS (V2.5)
// ==========================================

export type AiCommandRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface BrainAiCommand {
    id: string;
    command_key: string;
    label: string;
    description?: string;
    status: 'ACTIVE' | 'DEPRECATED' | 'IN_DEVELOPMENT';
    risk_level: AiCommandRiskLevel;
    default_model: string;
    default_prompt_version?: string;
    supports_attachments: boolean;
    supports_snapshots: boolean;
    required_security_level: number;
    created_at: string;
    updated_at: string;
}

export interface BrainAiPolicy {
    id: string;
    company_id: string;
    policy_name: string;
    is_active: boolean;
    allowed_commands: string[];
    blocked_commands: string[];
    max_runs_per_user_day: number;
    max_runs_per_company_day: number;
    max_attachment_size_mb: number;
    allow_snapshot_analysis: boolean;
    allow_sensitive_analysis: boolean;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface BrainAiPromptVersion {
    id: string;
    command_key: string;
    version_tag: string;
    prompt_template: string;
    is_active: boolean;
    notes?: string;
    created_by: string;
    created_at: string;
}

export interface AiPolicyEvaluationResult {
    allowed: boolean;
    blocked_reason?: string;
    applied_policy_id?: string;
    resolved_prompt_version_id?: string;
    resolved_model?: string;
    estimated_cost?: number;
    risk_flags: string[];
}

// Extension for existing AI Run tracking
export type BrainAiRunStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'BLOCKED';
export type BrainAiRunResultType = 'summary' | 'task_list' | 'decisions_list' | 'risks_list' | 'draft_reply' | 'classification_result' | 'attachment_analysis' | 'snapshot_analysis';

export interface BrainAiRun {
    id: string;
    company_id: string;
    thread_id?: string;
    user_id: string;
    command_key: string;
    prompt_version_id: string;
    model_used: string;
    status: BrainAiRunStatus;
    input_payload: any;
    output_result?: any;
    result_type?: BrainAiRunResultType;
    cost_estimated?: number;
    policy_id?: string;
    error_message?: string;
    took_ms?: number;
    created_at: string;
    completed_at?: string;
}

// ==========================================
// SLASH COMMANDS & CONTEXT
// ==========================================

export type BrainSlashCommandKey = 'summary' | 'tasks' | 'decisions' | 'risks' | 'draft-reply' | 'classify' | 'analyze-attachments' | 'analyze-snapshot';

export interface BrainSlashCommand {
    id: BrainSlashCommandKey;
    name: string;
    description: string;
    icon: string;
    requiresArgs: boolean;
    category?: 'general' | 'analysis' | 'action';
}

export interface BrainAiContextLimits {
    max_messages: number;
    max_tokens: number;
    include_attachments: boolean;
    max_snapshots: number;
}

export interface BrainAiContextSource {
    type: 'message' | 'attachment' | 'snapshot' | 'thread_state';
    id: string;
    content: string;
    metadata?: any;
}

// ==========================================
// AI STRUCTURED RESPONSES (CARDS)
// ==========================================

export interface BrainAiAction {
    label: string;
    command?: string;
    params?: { [key: string]: any };
    risk_level?: AiCommandRiskLevel;
}

export interface BrainAiStructuredResult {
    run_id: string;
    result_type: BrainAiRunResultType;
    title: string;
    summary?: string;
    items?: any[]; 
    actions?: BrainAiAction[];
    metadata?: { [key: string]: any };
}

export interface BrainAiCard {
    id: string;
    message_id: string;
    run_id: string;
    card_type: BrainAiRunResultType;
    payload: BrainAiStructuredResult;
    created_at: string;
}
// ==========================================
// EXECUTIVE REPORTING CONTRACTS (V2.7)
// ==========================================

export interface BrainExecutiveKpi {
    label: string;
    value: number | string;
    trend?: 'up' | 'down' | 'stable';
    trend_value?: string;
    description?: string;
}

export interface BrainExecutiveSummary {
    total_tenants: number;
    active_users: number;
    total_messages: number;
    ai_runs_total: number;
    ai_estimated_cost: number;
    operational_success_rate: number;
    kpis: BrainExecutiveKpi[];
}

export interface BrainTenantHealthRank {
    company_id: string;
    company_name: string;
    health_score: number; // 0-100
    status: 'healthy' | 'warning' | 'critical';
    active_users: number;
    ai_runs: number;
    error_count: number;
    trend: 'improving' | 'declining' | 'stable';
}

export interface BrainRiskSignal {
    id: string;
    level: 'info' | 'warning' | 'critical';
    category: 'IA' | 'DELIVERY' | 'SNAPSHOT' | 'ADOPTION';
    message: string;
    tenant_id?: string;
    tenant_name?: string;
    occurred_at: string;
    metadata: { [key: string]: any };
}

export interface BrainExecutiveFilters {
    date_from?: string;
    date_to?: string;
    tenant_ids?: string[];
    risk_levels?: string[];
}

// ==========================================
// CROSS-MODULE & TRANSVERSAL CONTRACTS (V3.0+)
// ==========================================

export type LyntraModule =
    | 'treasury'
    | 'banking'
    | 'reconciliation'
    | 'forecast'
    | 'payments'
    | 'risk_compliance'
    | 'document_management'
    | 'automation'
    | 'brain'
    | 'workflow';

export type EventSeverity = 'info' | 'warning' | 'critical' | 'success';

export interface BrainCrossModuleEvent {
    id: string;
    company_id: string;
    source_module: LyntraModule;
    event_type: string;
    severity: EventSeverity;

    // Entity Link
    entity_type: string;
    entity_id: string;
    entity_label: string;

    // Context
    thread_id?: string;
    workroom_id?: string;
    payload_normalized: { [key: string]: any };
    occurred_at: string;
    created_by?: string;

    // Navigation
    navigation_target?: string;
    visibility_scope: 'private' | 'tenant' | 'global';
}

export type WorkroomType =
    | 'entity_focus'
    | 'case_focus'
    | 'alert_focus'
    | 'process_focus'
    | 'document_focus';

export interface BrainWorkroom {
    id: string;
    company_id: string;
    name: string;
    workroom_type: WorkroomType;
    status: 'active' | 'archived' | 'closed';

    linked_entity_type: string;
    linked_entity_id: string;
    source_module: LyntraModule;

    owner_id?: string;
    active_incidents_count?: number;
    last_activity_at: string;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export interface OperationalContextSummary {
    entityType: string;
    entityId: string;
    status: string;
    mainMetrics: Array<{ label: string, value: string, trend?: 'up' | 'down' | 'neutral' }>;
    pendingTasks: number;
    active_risks: number;
    linked_documents: number;
    navigation_target: string;
}

// ==========================================
// KNOWLEDGE GRAPH CONTRACTS
// ==========================================

export interface BrainGraphNode {
    id: string;
    company_id: string;
    node_type: string;
    entity_type: string;
    entity_id: string;
    canonical_label: string;
    metadata: { [key: string]: any };
    last_seen_at: string;
    created_at: string;
}

export interface BrainGraphEdge {
    id: string;
    company_id: string;
    source_node_id: string;
    target_node_id: string;
    edge_type: string;
    strength: number;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export interface BrainGraphNeighborhood {
    center_node: BrainGraphNode;
    edges: BrainGraphEdge[];
    related_nodes: BrainGraphNode[];
}

// ==========================================
// IMPACT & RECOMMENDATION CONTRACTS
// ==========================================

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type CriticalityLevel = 'minor' | 'important' | 'business_critical';

export interface BrainImpactScore {
    score: number;
    severity: SeverityLevel;
    criticality: CriticalityLevel;
    factors: Array<{ signal: string, weight: number, description: string }>;
}

export interface BrainImpactAssessment {
    id: string;
    company_id: string;
    source_entity_type: string;
    source_entity_id: string;
    source_workroom_id?: string;
    impact_type: 'block' | 'delay' | 'risk' | 'escalation';
    impact_score: BrainImpactScore;
    propagation_paths: Array<{
        path: string[],
        description: string,
        affected_entities: number
    }>;
    created_at: string;
}

// ==========================================
// ADVANCED RECOMMENDATION ENGINE V2 (Chat 19)
// ==========================================

export type RecommendationType = 'action' | 'review' | 'alert' | 'task' | 'escalation' | 'playbook_suggest' | 'evidence_request';
export type RecommendationStatus = 
    | 'pending' 
    | 'accepted' 
    | 'accepted_with_mod'
    | 'dismissed' 
    | 'resolved' 
    | 'superseded' 
    | 'blocked_by_policy'
    | 'snoozed'
    | 'escalated';

export type RecommendationPriorityBand = 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface PriorityFactor {
    factor: string;
    weight: number;
    contribution: number;
    description: string;
}

export interface PriorityScore {
    score: number;
    band: RecommendationPriorityBand;
    factors: PriorityFactor[];
    calculated_at: string;
}

export interface RecommendationRationale {
    short_reason: string;
    extended_explanation: string;
    source_signals: string[];
    risk_impact_summary: string;
    outcome_precedence?: string;
}

export interface OperationalRecommendation {
    id: string;
    company_id: string;
    assessment_id?: string;
    domain: LyntraModule;
    recommendation_type: RecommendationType;
    priority: RecommendationPriorityBand;
    priority_score?: PriorityScore;
    title: string;
    description: string;
    rationale: RecommendationRationale;
    action_payload?: { [key: string]: any };
    recommended_owner_id?: string;
    recommended_playbook_id?: string;
    status: RecommendationStatus;
    review_required: boolean;
    policy_gate_result?: any;
    expires_at?: string;
    superseded_by?: string;
    created_at: string;
    updated_at: string;
}

export interface RecommendationSignal {
    recommendation_id: string;
    signal_key: string;
    signal_type: 'graph' | 'memory' | 'risk' | 'policy' | 'manual';
    weight: number;
    payload: any;
    occurred_at: string;
}

export interface DecisionSuggestion {
    recommendation_id: string;
    suggestion_type: 'next_best_action' | 'owner' | 'playbook' | 'escalate';
    payload: any;
    confidence: number;
    rationale: string;
}

// ==========================================
// PLAYBOOKS & DECISION LAYER CONTRACTS
// ==========================================

export type PlaybookStatus = 'draft' | 'active' | 'paused' | 'archived';
export type PlaybookRunStatus = 'suggested' | 'started' | 'in_progress' | 'blocked' | 'completed' | 'cancelled' | 'escalated';
export type PlaybookStepType =
    | 'review_context'
    | 'check_evidence'
    | 'open_related_entity'
    | 'request_document'
    | 'run_ai_analysis'
    | 'notify_or_escalate'
    | 'create_task'
    | 'retry_operation'
    | 'approve_or_reject'
    | 'record_decision'
    | 'close_case';

export interface BrainPlaybookStep {
    id: string;
    playbook_id: string;
    step_key: string;
    title: string;
    description: string;
    step_type: PlaybookStepType;
    is_required: boolean;
    order_index: number;
    action_payload?: { [key: string]: any };
    evidence_required?: string;
    completion_rules?: { [key: string]: any };
}

export interface BrainPlaybook {
    id: string;
    company_id?: string;
    playbook_key: string;
    label: string;
    domain: LyntraModule;
    description: string;
    status: PlaybookStatus;
    trigger_patterns: string[];
    applicable_entity_types: string[];
    severity_scope: SeverityLevel[];
    steps: BrainPlaybookStep[];
}

export interface BrainPlaybookRun {
    id: string;
    company_id: string;
    playbook_id: string;
    workroom_id?: string;
    entity_type: string;
    entity_id: string;
    status: PlaybookRunStatus;
    current_step_id?: string;
    started_by?: string;
    started_at?: string;
    completed_at?: string;
    outcome?: string;
    context_snapshot: { [key: string]: any };
}

export interface BrainPlaybookStepRun {
    id: string;
    playbook_run_id: string;
    step_id: string;
    status: 'pending' | 'completed' | 'skipped' | 'blocked';
    started_at?: string;
    completed_at?: string;
    evidence_ref?: string;
    result_payload?: any;
    error_message?: string;
}

// ==========================================
// POST-GO-LIVE EVOLUTION CONTRACTS (V16)
// ==========================================

export interface BrainCopilotSkill {
    id: string;
    copilot_key: string;
    skill_key: string;
    label: string;
    description: string;
    required_context?: string[];
    input_schema: { [key: string]: any };
    output_schema?: Record<string, any>;
    output_format: 'text' | 'card' | 'table' | 'json';
    is_active: boolean;
}

export interface BrainCopilotProfile {
    id: string;
    company_id: string | null;
    copilot_key: string;
    label: string;
    domain: LyntraModule;
    description: string;
    supported_commands: string[];
    supported_actions: string[];
    risk_level: AiCommandRiskLevel | 'low' | 'medium' | 'high';
    context_strategy: 'shallow' | 'deep' | 'enriched' | 'cross_module';
    ui_mode: 'chat' | 'guided' | 'embedded' | 'expert_panel' | 'hidden';
    status: 'active' | 'beta' | 'disabled';
    metadata?: { [key: string]: any };
    skills?: BrainCopilotSkill[];
}

export interface ContextSourcePriority {
    source_type: string;
    priority: number;
    required: boolean;
    max_items?: number;
}

export interface BrainEnrichedContextPack {
    id: string;
    company_id: string;
    copilot_key: string;
    domain: string;
    sources: ContextSourcePriority[];
    graph_depth: number;
    include_history: boolean;
    limits: BrainAiContextLimits;
}

export interface LearningSignal {
    id: string;
    company_id: string;
    signal_type: 'feedback_positive' | 'feedback_negative' | 'outcome_success' | 'outcome_failure' | 'usage_high' | 'usage_low';
    entity_type: string;
    entity_id: string;
    recommendation_id?: string;
    playbook_id?: string;
    copilot_key: string;
    weight: number;
    payload: Record<string, any>;
    processed_at: string | null;
    created_at: string;
}

export interface CopilotEffectivenessReport {
    id: string;
    company_id: string;
    report_date: string;
    copilot_key: string;
    total_runs: number;
    success_rate: number;
    avg_resolution_time_ms: number;
    accepted_recommendations: number;
    dismissed_recommendations: number;
    estimated_roi_value: number;
    ai_cost_total: number;
}

export interface PostGoLiveEvolutionItem {
    id: string;
    title: string;
    domain: string;
    affected_module: LyntraModule;
    evidence_type: 'error' | 'feedback' | 'metric' | 'user_request';
    impact_level: 'low' | 'medium' | 'high' | 'critical';
    priority: 'P0' | 'P1' | 'P2' | 'P3';
    status: 'pending' | 'in_progress' | 'completed' | 'deferred';
}

// ==========================================
// EXECUTIVE COPILOT & ROI CONTRACTS (REMATE V16)
// ==========================================

export interface ExecutiveInsightSection {
    title: string;
    value: string | number;
    trend?: 'up' | 'down' | 'stable';
    sentiment?: 'positive' | 'negative' | 'neutral';
    details?: string[];
}

export interface ExecutiveCopilotPayload {
    run_id: string;
    timestamp: string;
    summary: string;
    insights: ExecutiveInsightSection[];
    top_issues: Array<{ id: string; label: string; severity: SeverityLevel }>;
    decisions_needed: Array<{ id: string; action: string; impact: string }>;
    confidence_score: number;
}

export interface OutcomeEvidenceLink {
    signal_id: string;
    recommendation_id?: string;
    playbook_run_id?: string;
    outcome_type: 'accepted' | 'rejected' | 'dismissed' | 'resolved';
    impact_value: number;
    evidence_ref: string;
}

export interface EffectivenessScoreBreakdown {
    acceptance_rate: number;
    useful_rate: number;
    dismissed_rate: number;
    reverted_rate: number;
    contribution_score: number;
    quality_signals: Array<{ signal: string; weight: number }>;
}

export interface RoiMetricRecord {
    id: string;
    company_id: string;
    period: string;
    copilot_key: string;
    actual_roi: number;
    estimated_savings: number;
    ai_investment: number;
    efficiency_gain_pct: number;
    is_confirmed: boolean;
}

// ==========================================
// TREASURY GRAPH CONTEXT CONTRACTS (REMATE V16)
// ==========================================

export interface TreasuryGraphContextCandidate {
    node_id: string;
    entity_type: string;
    relation_type: string;
    relevance_score: number;
    source: 'graph' | 'history' | 'memory' | 'alert';
    content_summary: string;
}

export interface ContextSelectionDecision {
    source_id: string;
    source_type: string;
    decision: 'included' | 'excluded' | 'truncated';
    reason: string;
    priority: number;
}

export interface TreasuryContextExplanation {
    run_id: string;
    selected_sources: ContextSelectionDecision[];
    discarded_count: number;
    primary_rel_path: string[];
    token_usage_breakdown: Record<string, number>;
}

export interface BrainDecisionRecord {
    id: string;
    company_id: string;
    run_id?: string;
    step_run_id?: string;
    actor_id: string;
    decision: string;
    reason: string;
    evidence_summary: string;
    impact_mitigated_score?: number;
    created_at: string;
}

export interface BrainSuggestedPlaybook {
    playbook: BrainPlaybook;
    confidence: number;
    reasoning: string;
}

// ==========================================
// MEMORY & LEARNING CONTRACTS
// ==========================================

export type MemoryType = 'case' | 'entity' | 'playbook' | 'tenant';
export type ResolutionOutcome = 'resolved' | 'resolved_with_escalation' | 'blocked' | 'reopened' | 'deferred' | 'false_positive' | 'insufficient_evidence';

export interface BrainOperationalMemoryRecord {
    id: string;
    company_id: string;
    memory_type: MemoryType;
    entity_type: string;
    entity_id: string;
    workroom_id?: string;
    source_playbook_run_id?: string;
    source_ai_run_id?: string;
    summary: string;
    memory_payload: { [key: string]: any };
    outcome: ResolutionOutcome;
    resolution_score?: number;
    created_at: string;
    updated_at: string;
}

export interface BrainSimilarCaseMatch {
    memory_record: BrainOperationalMemoryRecord;
    similarity_score: number;
    matching_factors: string[];
}

export interface BrainResolutionOutcome {
    id: string;
    company_id: string;
    case_type: string;
    entity_type: string;
    entity_id: string;
    playbook_id?: string;
    playbook_run_id?: string;
    outcome: ResolutionOutcome;
    time_to_resolution?: number;
    escalated: boolean;
    resolution_notes?: string;
    created_by: string;
    created_at: string;
}

export interface BrainRecommendationFeedback {
    id: string;
    company_id: string;
    recommendation_id?: string;
    ai_run_id?: string;
    copilot_key?: string;
    feedback_type: 'helpful' | 'not_helpful' | 'irrelevant' | 'inaccurate';
    feedback_score: number;
    feedback_notes?: string;
    created_by: string;
    created_at: string;
}

export interface BrainLearningSignal {
    id: string;
    company_id: string;
    signal_key: string;
    domain: LyntraModule;
    context_patterns: { [key: string]: any };
    weight_adjustment: number;
    reasoning: string;
    created_at: string;
}

// ==========================================
// ORCHESTRATION & GOVERNANCE CONTRACTS
// ==========================================

export type OrchestrationStatus = 'open' | 'active' | 'blocked' | 'escalated' | 'resolved' | 'closed';
export type OperationalRiskSeverity = 'low' | 'medium' | 'high' | 'critical';
export type PolicyEffect = 'prioritize' | 'block_autos' | 'activate_playbook' | 'route_to_command' | 'mark_degraded';

export interface BrainOrchestrationCase {
    id: string;
    company_id: string;
    case_key: string;
    title: string;
    description: string;
    modules_involved: LyntraModule[];
    entities_involved: { type: string, id: string }[];
    status: OrchestrationStatus;
    priority: number;
    severity: OperationalRiskSeverity;
    owner_id?: string;
    created_at: string;
    updated_at: string;
    metadata: { [key: string]: any };
}

export interface BrainOrchestrationStep {
    id: string;
    orchestration_case_id: string;
    target_module: LyntraModule;
    title: string;
    status: 'pending' | 'in_progress' | 'completed' | 'blocked' | 'failed';
    dependencies: string[];
    action_payload: { [key: string]: any };
    result_payload?: { [key: string]: any };
    completed_at?: string;
}

export interface BrainGovernancePolicy {
    id: string;
    company_id?: string;
    policy_key: string;
    domain: LyntraModule | 'global';
    title: string;
    description: string;
    trigger_conditions: { [key: string]: any };
    effect_type: PolicyEffect;
    effect_payload: { [key: string]: any };
    priority: number;
    is_active: boolean;
    created_by: string;
    created_at: string;
}

export interface BrainEscalationRoute {
    id: string;
    company_id: string;
    condition_type: string;
    target_group_id: string;
    sla_seconds?: number;
    is_active: boolean;
    metadata: { [key: string]: any };
}

export interface EnterpriseHealthScore {
    domain: LyntraModule | 'global';
    score: number;
    trend: 'improving' | 'stable' | 'degrading';
    critical_signals: string[];
    last_updated: string;
}

// ==========================================
// FEDERATED OPERATING MODEL CONTRACTS
// ==========================================

export type FederatedScopeType = 'group' | 'company' | 'unit' | 'domain' | 'exception';

export interface BrainFederatedScope {
    id: string;
    type: FederatedScopeType;
    label: string;
    parent_id?: string;
    company_ids: string[];
    metadata: { [key: string]: any };
}

export interface BrainGroupEntity {
    id: string;
    name: string;
    companies: { id: string, label: string, tier: number }[];
    visibility_profile: string;
}

export interface BrainFederatedIncident {
    id: string;
    group_id: string;
    title: string;
    description: string;
    affected_companies: string[];
    affected_domains: LyntraModule[];
    severity: OperationalRiskSeverity;
    status: 'open' | 'mitigating' | 'resolved' | 'closed';
    federated_owner_id?: string;
    created_at: string;
    updated_at: string;
}

export interface BrainFederatedVisibilityRule {
    id: string;
    group_id: string;
    subject_role: string;
    target_company_id: string;
    visibility_level: 'none' | 'aggregated' | 'executive' | 'operational' | 'full';
    is_audit_required: boolean;
}

export interface BrainFederatedPolicy {
    id: string;
    group_id: string;
    policy_key: string;
    base_payload: any;
    is_mandatory: boolean;
    allowed_overrides: string[];
}

export interface FederatedCompanyHealth {
    company_id: string;
    company_label: string;
    overall_health: number;
    risk_level: OperationalRiskSeverity;
    active_incidents: number;
    last_signal: string;
}

// ==========================================
// POLICY-AS-CODE (DECLARATIVE) CONTRACTS
// ==========================================

export type BrainPolicyType =
    | 'visibility_policy'
    | 'escalation_policy'
    | 'automation_policy'
    | 'ai_policy'
    | 'federation_policy'
    | 'priority_policy'
    | 'exception_policy'
    | 'governance_guardrail';

export type BrainPolicyStatus = 'draft' | 'proposed' | 'validated' | 'approved' | 'active' | 'paused' | 'retired' | 'rejected';
export type BrainPolicyDeploymentStatus = 
    | 'pending' 
    | 'simulated' 
    | 'pilot' 
    | 'rolling_out' 
    | 'active' 
    | 'paused' 
    | 'failed' 
    | 'rollback_pending' 
    | 'rolled_back'
    | 'cancelled';

export interface PolicyRolloutStep {
    id: string;
    deployment_id: string;
    scope_id: string;
    scope_type: FederatedScopeType;
    status: 'pending' | 'active' | 'failed';
    activated_at?: string;
    error_message?: string;
}

export interface DeploymentTransitionResult {
    success: boolean;
    previous_status: BrainPolicyDeploymentStatus;
    new_status: BrainPolicyDeploymentStatus;
    transition_at: string;
    error?: string;
}

export interface PolicyRollbackRecord {
    id: string;
    deployment_id: string;
    rollback_of_deployment_id: string;
    reason: string;
    restored_version_id: string;
    executed_by: string;
    executed_at: string;
}

export interface BrainPolicyDocument {
    policy_key: string;
    label: string;
    description: string;
    type: BrainPolicyType;
    priority: number;
    scope: {
        type: FederatedScopeType;
        target_ids: string[];
    };
    target_selector: {
        domain?: string;
        severity_min?: OperationalRiskSeverity;
        provider?: string;
        incident_type?: string;
        copilot_key?: string;
    };
    conditions: {
        operator: 'AND' | 'OR';
        rules: {
            field: string;
            op: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains';
            value: any;
        }[];
    };
    effects: {
        action: string;
        params: { [key: string]: any };
    }[];
}

export interface BrainPolicyVersion {
    id: string;
    registry_id: string;
    version_number: number;
    document: BrainPolicyDocument;
    status: BrainPolicyStatus;
    change_summary: string;
    created_by: string;
    approved_by?: string;
    activated_at?: string;
    created_at: string;
}

export interface BrainPolicyDeployment {
    id: string;
    version_id: string;
    deployment_scope: string; // scope_type:scope_id
    deployment_status: BrainPolicyDeploymentStatus;
    dry_run_result?: any;
    rollback_of?: string; // id of deployment being reverted
    rollback_reason?: string;
    activated_by?: string;
    activated_at?: string;
    completed_at?: string;
    failed_at?: string;
    paused_at?: string;
    created_at: string;
    metadata?: { [key: string]: any };
}
// ==========================================
// ADVANCED COPILOTS V2 CONTRACTS (Chat 18)
// ==========================================

export type AdvancedCopilotMode = 'SUMMARY' | 'RECOMMENDATION' | 'INVESTIGATION' | 'REVIEW' | 'ESCALATION';

export interface AdvancedCopilotProfile extends BrainCopilotProfile {
    modes: AdvancedCopilotMode[];
    capabilities: string[];
    evidence_requirements: Record<AdvancedCopilotMode, string[]>;
}

export type ConfidenceBand = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN';

export interface ConfidenceSignal {
    signal: string;
    weight: number;
    description: string;
    impact: 'positive' | 'negative';
}

export interface CopilotConfidenceScore {
    score: number;
    band: ConfidenceBand;
    signals: ConfidenceSignal[];
    explanation: string;
    calibrated_at: string;
}

export type ResponseRoute = 
    | 'direct_answer' 
    | 'cautious_answer' 
    | 'requires_human_review' 
    | 'blocked_by_policy' 
    | 'escalate_to_owner' 
    | 'suggest_playbook';

export interface ConfidenceRoutingDecision {
    route: ResponseRoute;
    reason: string;
    criticality_score: number;
    requires_approval: boolean;
    escalation_target?: { type: 'owner' | 'role' | 'workroom' | 'case'; id: string };
}

export type HumanReviewStatus = 'PENDING' | 'APPROVED' | 'CORRECTED' | 'REJECTED' | 'ESCALATED';

export interface HumanReviewRequest {
    id: string;
    company_id: string;
    ai_run_id: string;
    status: HumanReviewStatus;
    priority: 'normal' | 'urgent' | 'blocker';
    assigned_role_id?: string;
    assigned_user_id?: string;
    request_payload: {
        envelope: AiResponseEnvelope;
        confidence: CopilotConfidenceScore;
        context_preview: string;
        suggested_actions: any[];
    };
    decision_payload?: {
        decision: HumanReviewStatus;
        correction_notes?: string;
        result_override?: any;
    };
    decided_by?: string;
    decided_at?: string;
    created_at: string;
}

export type ResponseEnvelopeType = 
    | 'info_only' 
    | 'recommendation' 
    | 'strong_recommendation' 
    | 'requires_review' 
    | 'blocked_action' 
    | 'escalation_recommended';

export interface AiResponseEnvelope {
    type: ResponseEnvelopeType;
    title: string;
    body: string;
    confidence?: CopilotConfidenceScore;
    routing?: ConfidenceRoutingDecision;
    safety_flags: string[];
    evidence_refs: string[];
    metadata: Record<string, any>;
}

export interface AdvancedContextPlan {
    run_id: string;
    sources: Array<{
        type: string;
        id: string;
        relevance: number;
        budget_used: number;
    }>;
    total_tokens: number;
    cost_estimated: number;
    strategy: string;
}

export interface CopilotQualityMetric {
    copilot_key: string;
    acceptance_rate: number;
    calibration_error: number;
    review_latency_avg: number;
    policy_false_positives: number;
}

// ==========================================
// BUDGETS CORE CONTRACTS
// ==========================================

export type BudgetPlanStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export interface BudgetPlan {
    id: string;
    company_id: string;
    name: string;
    description?: string;
    fiscal_year: number;
    currency: string;
    status: BudgetPlanStatus;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export type BudgetVersionStatus = 'DRAFT' | 'REVIEW' | 'APPROVED' | 'REJECTED' | 'ARCHIVED';
export type BudgetVersionType = 'BUDGET' | 'FORECAST';

export interface BudgetVersion {
    id: string;
    plan_id: string;
    company_id: string;
    label: string;
    status: BudgetVersionStatus;
    is_locked: boolean;
    version_number: number;
    version_type: BudgetVersionType;
    parent_version_id?: string;
    forecast_month?: number;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export interface BudgetScenario {
    id: string;
    version_id: string;
    company_id: string;
    label: string;
    code: string;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export interface BudgetPeriod {
    id: string;
    version_id: string;
    company_id: string;
    label: string;
    start_date: string;
    end_date: string;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export type BudgetLineType = 'CAPEX' | 'OPEX' | 'RESERVE';

export interface BudgetLine {
    id: string;
    version_id: string;
    company_id: string;
    category?: string;
    cost_center_id?: string;
    project_id?: string;
    name: string;
    code?: string;
    line_type: BudgetLineType;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export type BudgetAssumptionValueType = 'NUMBER' | 'PERCENT' | 'TEXT';

export interface BudgetAssumption {
    id: string;
    version_id: string;
    company_id: string;
    label: string;
    description?: string;
    value_type: BudgetAssumptionValueType;
    value: string;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export interface BudgetAllocation {
    id: string;
    line_id: string;
    period_id: string;
    scenario_id: string;
    company_id: string;
    amount: number;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export interface BudgetWorkflowLog {
    id: string;
    version_id: string;
    company_id: string;
    from_status?: BudgetVersionStatus;
    to_status: BudgetVersionStatus;
    actor_id?: string;
    comment?: string;
    metadata: { [key: string]: any };
    created_at: string;
}

export type BudgetConsumptionType = 'COMMITTED' | 'ACCRUED' | 'PAID';

export interface BudgetConsumptionLink {
    id: string;
    company_id: string;
    line_id: string;
    period_id: string;
    consumption_type: BudgetConsumptionType;
    amount: number;
    currency: string;
    entity_type: 'INVOICE' | 'ORDER' | 'TRANSACTION' | 'CONTRACT';
    entity_id: string;
    reference_label?: string;
    metadata: { [key: string]: any };
    created_at: string;
    updated_at: string;
}

export interface BudgetLineConsumptionSummary {
    line_id: string;
    period_id: string;
    committed: number;
    accrued: number;
    paid: number;
    funding_boost: number;
    intercompany_impact: number; // Impacto por cargos intercompany (espejo o recibidos)
}

export interface BudgetControlPolicy {
    warning_threshold: number;      // e.g. 0.8 (80%)
    critical_threshold: number;     // e.g. 0.95 (95%)
    hard_stop_enabled: boolean;     // Block operations at 100%
    allow_over_budget_requests: boolean; // Allow exception requests
}

export type AvailabilityStatus = 'ALLOWED' | 'WARNING' | 'CRITICAL' | 'BLOCKED';

export interface AvailabilityResult {
    status: AvailabilityStatus;
    available_amount: number;
    impact_amount: number;
    policy: BudgetControlPolicy;
    message?: string;
}

/**
 * Estado de la variación presupuestaria
 */
export type BudgetVarianceStatus = 'FAVORABLE' | 'NEUTRAL' | 'CRITICAL';

/**
 * Resumen de variación para una línea o agregación
 */
export interface BudgetVarianceSummary {
    absolute_delta: number;
    percentage_delta: number;
    status: BudgetVarianceStatus;
}

/**
 * Resultado completo de comparativa para analítica
 */
export interface BudgetComparisonResult {
    line_id: string;
    planned: number;
    actual: number;
    variance: BudgetVarianceSummary;
}

/**
 * Tipos de transacciones de reserva
 */
export type BudgetReserveTransactionType = 'ALLOCATION' | 'RELEASE' | 'ADJUSTMENT';

/**
 * Registro de movimiento de fondos desde/hacia reserva
 */
export interface BudgetReserveTransaction {
    id: string;
    company_id: string;
    reserve_line_id: string;
    target_line_id: string;
    period_id: string;
    transaction_type: BudgetReserveTransactionType;
    amount: number;
    reason?: string;
    actor_id?: string;
    metadata: { [key: string]: any };
    created_at: string;
}

/**
 * Resumen de estado de una reserva
 */
export interface BudgetReserveSummary {
    line_id: string;
    total_capacity: number;
    allocated_amount: number;
    available_amount: number;
    transaction_count: number;
}

/**
 * Llaves de reparto intercompany (ej: % por Headcount, % por Ingresos)
 */
export interface IntercompanyAllocationKey {
    id: string;
    company_id: string; // Empresa holding/propietaria de la llave
    name: string;
    description?: string;
    key_type: 'PERCENTAGE' | 'FLAT_SPLIT' | 'METRIC_BASED';
    splits: {
        target_company_id: string;
        weight: number; // Porcentaje o peso
    }[];
    metadata: { [key: string]: any };
    created_at: string;
}

/**
 * Modelos de consumo intercompany
 */
export type IntercompanyConsumptionModel = 'RECEPTOR' | 'EMISOR' | 'DUAL' | 'NONE';

/**
 * Reglas de reparto entre líneas de presupuesto
 */
export interface IntercompanyRule {
    id: string;
    company_id: string;
    source_line_id: string; // Línea que emite el gasto (ej: IT Corporate)
    allocation_key_id: string;
    consumption_model: IntercompanyConsumptionModel;
    is_active: boolean;
    metadata: { [key: string]: any };
    created_at: string;
}

/**
 * Cargo generado por el reparto intercompany
 */
export interface IntercompanyCharge {
    id: string;
    rule_id: string;
    source_line_id: string;
    target_company_id: string;
    target_line_id?: string; // Línea receptora en la empresa destino
    period_id: string;
    amount: number;
    status: 'PENDING' | 'POSTED' | 'REJECTED';
    metadata: {
        source_allocation_id?: string;
        weight_applied?: number;
        [key: string]: any 
    };
    created_at: string;
}

/**
 * Resumen ejecutivo consolidado
 */
export interface BudgetExecutiveSummary {
    total_planned: number;
    total_committed: number;
    total_accrued: number;
    total_paid: number;
    total_available: number;
    intercompany_net: number;
    reserves_usage: number;
    forecast_gap: number;
    capex_total: number;
    opex_total: number;
    critical_alerts_count: number;
}

/**
 * Punto de datos para análisis de tendencia
 */
export interface BudgetTrendPoint {
    period_id: string;
    period_label: string;
    start_date: string;
    planned: number;
    accrued: number;
    intercompany: number;
    forecast: number;
}

/**
 * Alerta de riesgo ejecutivo
 */
export interface BudgetRiskAlert {
    entity_id: string;
    entity_name: string;
    entity_type: 'DEPARTMENT' | 'LINE';
    planned: number;
    real: number;
    variance_pct: number;
    risk_level: 'NORMAL' | 'WARNING' | 'CRITICAL';
}

/**
 * Filtros de ámbito para el dashboard
 */
export type BudgetDashboardScope = 'GROUP' | 'COMPANY' | 'DEPARTMENT' | 'COST_CENTER' | 'PROJECT';

// ==========================================
// OPERATING INTELLIGENCE FABRIC (V17 - V5+)
// ==========================================

export interface LyntraOperatingIntelligenceCapability {
    id: string;
    version: 'V5+';
    layers: {
        operational: boolean;
        contextual: boolean;
        governance: boolean;
        intelligence: boolean;
        coordination: boolean;
        decision: boolean;
        execution_controlled: boolean;
    };
    maturity_score: number;
}

export interface ConfidenceRoutedRecommendation {
    recommendation_id: string;
    confidence_level: number; // 0-1
    reasoning_source: 'graph' | 'memory' | 'policy' | 'hybrid';
    context_quality_score: number;
    requires_human_verification: boolean;
    verification_reason?: string;
    suggested_gate_id?: string;
}

export interface GovernanceGuardrailRule {
    rule_id: string;
    domain: LyntraModule;
    severity: 'low' | 'medium' | 'high' | 'critical';
    matching_pattern: { [key: string]: any };
    action: PolicyEffect;
    override_authority_level: number;
}

export interface RiskAwareExecutionGate {
    id: string;
    gate_key: string;
    trigger_risk_level: OperationalRiskSeverity;
    required_approvals: number;
    allowed_roles: string[];
    sandbox_session_required: boolean;
    evidence_request_patterns: string[];
}

export interface StrategicPriorityScore {
    initiative_id: string;
    business_value: number;
    operational_value: number;
    technical_complexity: number;
    data_readiness: number;
    adoption_potential: number;
    final_score: number;
    status: 'bet' | 'prepare' | 'defer' | 'experimental';
}

export interface OperationalRoiSignal {
    id: string;
    metric_key: string;
    target_value: number;
    recorded_value: number;
    saving_type: 'time' | 'cost' | 'risk_reduction' | 'accuracy';
    attribution_id: string; // Copilot or Automation ID
}

// ==========================================
// V5+ OPERATING INTELLIGENCE FABRIC (STRATEGIC)
// ==========================================

export type FabricMaturityLevel = 'emergent' | 'operational' | 'integrated' | 'autonomous';

export interface LyntraOperatingIntelligenceCapability {
    id: string;
    key: string;
    domain: LyntraModule | 'strategy';
    maturity: FabricMaturityLevel;
    dependencies: {
        data: string[];
        governance: string[];
        context: string[];
    };
    monitors: {
        adoptionMetric: string;
        accuracyThreshold: number;
        roiSignal: string;
    };
}

export interface AdvancedAiDecisionEnvelope {
    recommendationId: string;
    rationale: string;
    confidenceScore: number;
    impactAnalysis: {
        monetary: number;
        riskChange: 'neutral' | 'improved' | 'deteriorated';
        policyAlignment: 'strict' | 'relaxed' | 'exception_needed';
    };
    routing: 'automated' | 'require_human_review' | 'require_executive_approval';
    suggestedGates: string[];
}

export interface AdvancedCopilotCapability extends LyntraOperatingIntelligenceCapability {
    reasoningMode: 'linear' | 'graph_aware' | 'predictive' | 'prescriptive';
    explainabilityRequirement: 'none' | 'basic' | 'evidence_linked';
    learningLoop: {
        signalTypes: string[];
        minConfidenceToAct: number;
    };
}

export type TrustLevel = 'unverified' | 'low' | 'medium' | 'high' | 'certified';

export interface TrustScore {
    entityId: string;
    level: TrustLevel;
    score: number;
    factors: {
        historicalAccuracy: number;
        sourceReliability: number;
        policyCompliance: number;
    };
    updatedAt: string;
}

export interface StrategicReadinessGate {
    initiativeId: string;
    criteria: {
        dataQualityScore: number;
        adoptionBase: number;
        policyCoverage: boolean;
        ownershipAssigned: boolean;
    };
    isUnlocked: boolean;
    blockers: string[];
}

export interface InitiativeKillSignal {
    initiativeId: string;
    triggerReason: string;
    thresholdValue: number;
    actualValue: number;
    timestamp: string;
}




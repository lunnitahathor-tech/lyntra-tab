import { EthCompany, EthGroup } from './foundation';

export type User = {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
    preferred_language: string
    theme_preference: 'light' | 'dark' | 'system'
    is_active: boolean
    is_super_admin?: boolean
    role_id?: string | null
}

export type Role = {
    id: string
    name: string
    description: string | null
    permissions: Record<string, boolean>
}

export type BusinessGroup = EthGroup;
export type Company = EthCompany;

export type BankAccount = {
    id: string
    company_id: string | null
    bank_id: string | null
    bank_name: string // Keep for backward compatibility or display
    iban: string
    account_number: string
    currency: string
    is_active: boolean
    company?: EthCompany
}



export type BankContact = {
    id: string
    bank_id: string
    name: string
    role: string | null
    email: string | null
    phone: string | null
    notes: string | null
    is_primary: boolean
    created_at: string
}

export type Bank = {
    id: string
    name: string
    country?: string
    swift_bic?: string
    address?: string
    notes?: string
    created_at: string
    contacts?: BankContact[]
}

export type Connector = {
    id: string
    name: string
    connector_type: 'N8N' | 'GENERIC_API'
    base_url: string
    auth_config: Record<string, any>
    is_active: boolean
    last_health_check?: string
    last_health_status?: 'OK' | 'ERROR'
    created_at: string
}

export type Webhook = {
    id: string
    connector_id: string
    name: string
    description?: string
    url_path: string
    http_method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    event_type: 'MOVEMENT_CREATED' | 'LIQUIDITY_ALERT' | 'CREDIT_LIMIT_WARNING' | 'OTHER'
    is_active: boolean
    created_at: string
    connector?: Connector
}

export type AIPolicy = {
    id: string
    name: string
    description: string | null
    allowed_fields: string[]
    allowed_areas?: string[]
    access_level?: 'READ_ONLY' | 'READ_WRITE' | 'SUGGEST_ONLY'
    filters?: Record<string, any>
    is_active: boolean
    created_at: string
    updated_at: string
}

export type AIProvider = {
    id: string
    name: string
    provider_type: 'OPENAI' | 'GEMINI' | 'ANTHROPIC' | 'LOCAL' | 'GROQ'
    base_url?: string
    is_active: boolean
    created_at: string
}

export type Assistant = {
    id: string
    name: string
    model: string
    provider_id?: string
    system_prompt: string | null
    policy_id?: string
    is_active: boolean
    created_at: string
    policy?: AIPolicy
    provider?: AIProvider
    temperature_enabled?: boolean
    temperature?: number | null
    use_ocr_for_documents?: boolean
    config?: {
        // Temperature used to be here, keeping config for other potential settings
        max_tokens?: number
        [key: string]: any
    }
}

export type AILog = {
    id: string
    movement_id: string | null
    request_payload: any
    response_payload: any
    status: 'SUCCESS' | 'ERROR'
    error_message: string | null
    created_at: string
    action: string
    assistant?: { name: string }
    execution_time_ms?: number
    tokens_used?: number
    input_summary?: string
    output_summary?: string
}

export type AISuggestion = {
    id: string
    movement_id: string
    suggested_category: string | null
    suggested_tags: string[] | null
    suggested_changes?: Record<string, any> | null
    confidence_score: number | null
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
    applied_at: string | null
    created_at: string
}

export type Category = {
    id: string
    company_id: string
    name: string
    description: string | null
    type: 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'TAX' | 'PAYROLL' | 'FEES' | 'OTHER'
    code?: string
    is_active: boolean
    created_at: string
}

export type Tag = {
    id: string
    company_id: string
    name: string
    description: string | null
    color: string
    is_active: boolean
    created_at: string
}

export type BankBranch = {
    id: string
    bank_id: string
    name: string
    code: string | null
    address: string | null
    phone: string | null
    email: string | null
    manager_name: string | null
    is_active: boolean
    created_at: string
    bank?: { name: string }
}

export type Contact = {
    id: string
    name: string
    email: string | null
    phone: string | null
    type_id: string | null
    company_id: string | null
    branch_id: string | null
    notes: string | null
    is_active: boolean
    created_at: string
    contact_type?: { name: string }
    company?: { name: string }
    branch?: {
        name: string,
        bank?: { name: string }
    }
}

export type Attachment = {
    id: string
    entity_type: 'MOVEMENT' | 'COMPANY' | 'BANK' | 'BANK_ACCOUNT' | 'PRODUCT'
    entity_id: string
    file_name: string
    content_type?: string
    file_size?: number
    file_path: string
    uploaded_by?: string
    created_at: string
    description?: string
}


export type AccountBalance = {
    id: string
    account_id: string
    balance_date: string
    balance_amount: number
    available_balance?: number
    currency: string
    created_at: string
}

export type CardType = {
    id: string
    name: string
    type: 'CREDIT' | 'DEBIT'
    description: string | null
    is_active: boolean
    created_at: string
}

export type BankCard = {
    id: string
    account_id: string
    type_id: string
    card_number: string // Masked or partial
    holder_name: string | null
    credit_limit: number | null
    expiration_date: string | null
    alias: string | null
    is_active: boolean
    created_at: string
    card_type?: { name: string, type: 'CREDIT' | 'DEBIT' }
    account?: { bank_name: string, iban: string }
}

export type PaymentMethod = {
    id: string
    name: string
    description: string | null
    is_active: boolean
    created_at: string
    updated_at: string
}


export type FinancialProductType = 'CREDIT_LINE' | 'LOAN' | 'LEASING' | 'DEPOSIT' | 'OTHER'

export type FinancialProduct = {
    id: string
    name: string
    type_id: string | null
    bank_account_id: string | null
    currency: string
    amount: number | null
    start_date: string | null
    end_date: string | null
    interest_rate: number | null
    status: string
    created_at: string
    product_type?: { name: string }
    bank_account?: { iban: string, bank_name: string, bank?: { name: string } }
}

export type MovementType = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'INTERCOMPANY'
export type MovementStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED'

export type TreasuryMovement = {
    id: string
    company_id: string | null
    account_id: string | null
    date_value: string
    amount: number
    movement_date: string
    currency: string
    type: 'INCOME' | 'EXPENSE' | 'LOAN' | 'REPAYMENT' | 'TRANSFER'
    status: 'PENDING' | 'COMPLETED' | 'CANCELLED'
    reconciliation_status: 'PENDING' | 'RECONCILED'
    reconciliation_date?: string
    reconciliation_reference?: string
    description: string | null

    category_id?: string
    payment_method?: string | null
    created_at: string

    ETH_ai_suggestions?: AISuggestion[]
    ai_suggestion?: {
        category_id?: string
        tag_ids?: string[]
        confidence: number
        reason?: string
    } | null
    tags?: Tag[]
}

export type IntercompanyMovement = {
    id: string
    origin_company_id: string
    destination_company_id: string
    movement_date: string
    amount: number
    currency: string
    type: 'TRANSFER' | 'LOAN' | 'REPAYMENT'
    status: 'PENDING' | 'SETTLED'
    description: string | null
    created_at: string
    origin?: { name: string }
    destination?: { name: string }
}

export type UserAccess = {
    user_id: string
    company_ids: string[]
    group_ids: string[]
}

export type ExternalConnector = Connector

export type Country = {
    id: string
    name: string
    iso_code: string
    is_active: boolean
    created_at: string
}



export type TreasuryKPI = {
    id: string
    code: string
    name: string
    formula_description: string | null
    cash_impact: 'INFLOW' | 'OUTFLOW' | 'NEUTRAL' | null
    source_view: string | null
    is_active: boolean
    created_at: string
}

// ── Tipos canónicos FASE 1 — coexisten con los tipos anteriores ───────────────
// Se migrarán incrementalmente en BLOQUE B sin romper compatibilidad.
export type { LyntraUser, LyntraUserStatus, LyntraUserFull, LyntraUserLegacy } from './user';
export { isLyntraUser, isUserAccessible, isSystemSuperAdmin, getDisplayName, getUserInitials } from './user';

// ── Tipos organizativos FASE 2 ───────────────
export type {
    CompanyMembershipRole,
    LyntraDepartment,
    LyntraUserCompanyMembership,
    LyntraUserDeptMembership,
    MembershipStatus,
    UserWithOrg
} from './organization';

// ── Tipos de RBAC FASE 3 ───────────────
export type {
    LyntraRole,
    LyntraPermission,
    LyntraPermissionOverride,
    LyntraAuditLog,
    EffectivePermission,
    PermissionEffect,
    RoleScope
} from './rbac';
export { resolveEffectivePermissions } from './rbac';

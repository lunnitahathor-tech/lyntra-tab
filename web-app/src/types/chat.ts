/**
 * LYNTRA OS — Chat Interno Operativo — Tipos Canónicos v2
 * 2026-03-22 — Hardening: author_type, last_read_message_id, participantes, roles
 */

// ── ENUMS ────────────────────────────────────────────────────

export type ConversationType = "channel" | "direct" | "entity";

export type EntityType =
  | "invoice"
  | "kanban_task"
  | "document"
  | "company"
  | "incident"
  | "bank_account"
  | "forecast"
  | "workflow"
  | "contract"
  | "expense"
  | "risk";

export type MessageType = "text" | "action" | "attachment" | "ai_response";

/**
 * Origen explícito del mensaje — fundamental para auditoría, render y permisos.
 * - human: mensaje de usuario interno
 * - ai: respuesta del Copiloto Lyntra Brain
 * - system: evento automático (cambio de estado, integración, workflow)
 */
export type AuthorType = "human" | "ai" | "system";

export type ParticipantRole = "owner" | "admin" | "member" | "watcher";

// ── MODELOS DE DATOS CANÓNICOS ───────────────────────────────

export interface LyntraConversation {
  id: string;
  company_id: string;           // NUNCA null en el modelo canónico
  conversation_type: ConversationType;

  // Vínculo a objeto interno (OBLIGATORIO cuando conversation_type = 'entity')
  entity_type?: EntityType | null;
  entity_id?: string | null;
  entity_label?: string | null; // Desnormalizado para UI, evita N+1

  title?: string | null;
  description?: string | null;

  created_by?: string | null;
  is_archived: boolean;
  is_resolved: boolean;
  last_message_at?: string | null;
  last_message_preview?: string | null;

  // Calculado en el API layer — no persistido
  unread_count?: number;

  created_at: string;
  updated_at: string;

  // Relaciones expandidas (JOINs opcionales)
  participants?: LyntraParticipant[];
  last_message?: LyntraMessage | null;
}

export interface LyntraParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  role: ParticipantRole;
  joined_at: string;
  is_muted: boolean;

  user?: {
    id: string;
    full_name?: string | null;
    email?: string | null;
    avatar_url?: string | null;
  };
}

export interface LyntraMessage {
  id: string;
  conversation_id: string;
  sender_id?: string | null;     // null solo cuando author_type != 'human'

  /**
   * Origen canónico del mensaje.
   * Mapeado desde BD, nunca inferido en UI.
   * Determina el render (burbuja humana vs panel IA vs banner sistema).
   */
  author_type: AuthorType;

  message_type: MessageType;
  body: string;
  parent_id?: string | null;

  attachments: LyntraAttachment[];
  metadata: Record<string, unknown>;

  is_edited: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;

  // Relaciones expandidas
  sender?: {
    id: string;
    full_name?: string | null;
    email?: string | null;
    avatar_url?: string | null;
  };
  parent?: Pick<LyntraMessage, "id" | "body" | "sender" | "author_type"> | null;
  mentions?: LyntraMention[];
}

export interface LyntraAttachment {
  name: string;
  url: string;
  mime_type: string;
  size_bytes: number;
}

export interface LyntraReadState {
  id: string;
  conversation_id: string;
  user_id: string;
  last_read_at: string;
  last_read_message_id?: string | null; // Cursor de mensaje — más estable que timestamp
}

export interface LyntraMention {
  id: string;
  message_id: string;
  mentioned_id: string;
  read_at?: string | null;
}

// ── PAYLOADS DE API ──────────────────────────────────────────

/** POST /api/chat/conversations */
export interface CreateConversationPayload {
  company_id: string;
  conversation_type: ConversationType;
  title?: string;
  // Requerido cuando conversation_type = 'entity'
  entity_type?: EntityType;
  entity_id?: string;
  entity_label?: string;
  participant_ids?: string[];
}

/** POST /api/chat/messages */
export interface SendMessagePayload {
  conversation_id: string;
  sender_id?: string;              // Opcional: se sobreescribe con el usuario autenticado
  author_type?: AuthorType;        // Default: 'human'
  body: string;
  message_type?: MessageType;
  parent_id?: string;
  attachments?: LyntraAttachment[];
  metadata?: Record<string, unknown>;
}

/** PATCH /api/chat/read-state */
export interface MarkReadPayload {
  conversation_id: string;
  user_id: string;
  last_read_message_id: string;    // Cursor de mensaje (no timestamp)
}

/** POST /api/chat/conversations — para abrir chat desde un objeto Lyntra */
export interface OpenEntityChatPayload {
  company_id: string;
  entity_type: EntityType;
  entity_id: string;
  entity_label: string;
  /** Si se pasa, se invita automáticamente al usuario al abrir */
  open_for_user_id?: string;
}

// ── HELPERS DE LABEL ────────────────────────────────────────

export const ENTITY_TYPE_LABELS: Record<EntityType, string> = {
  invoice:      "Factura",
  kanban_task:  "Tarea Kanban",
  document:     "Documento",
  company:      "Empresa",
  incident:     "Incidencia",
  bank_account: "Cuenta Bancaria",
  forecast:     "Previsión",
  workflow:     "Workflow",
  contract:     "Contrato",
  expense:      "Gasto",
  risk:         "Riesgo",
};

export const ENTITY_TYPE_ICONS: Record<EntityType, string> = {
  invoice:      "FileText",
  kanban_task:  "Layers",
  document:     "File",
  company:      "Building2",
  incident:     "AlertTriangle",
  bank_account: "Banknote",
  forecast:     "TrendingUp",
  workflow:     "GitBranch",
  contract:     "Scroll",
  expense:      "Receipt",
  risk:         "ShieldAlert",
};

// ── GUARDS DE TIPO ───────────────────────────────────────────

/** Verifica que una conversación es contextual (entity) con campos completos */
export function isEntityConversation(
  conv: LyntraConversation
): conv is LyntraConversation & { entity_type: EntityType; entity_id: string } {
  return (
    conv.conversation_type === "entity" &&
    conv.entity_type != null &&
    conv.entity_id != null
  );
}

/** Verifica que un mensaje fue enviado por IA */
export function isAIMessage(msg: LyntraMessage): boolean {
  return msg.author_type === "ai";
}

/** Verifica que un mensaje fue enviado por el sistema */
export function isSystemMessage(msg: LyntraMessage): boolean {
  return msg.author_type === "system";
}

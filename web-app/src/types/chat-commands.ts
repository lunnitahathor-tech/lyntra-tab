/**
 * LYNTRA OS — Type System: Global Chat + Commands + Time Tracking
 * v17.0 "Commands + Global Chat Brain"
 */

// ─── CHAT ─────────────────────────────────────────────────────────────────

export type ChatThreadType = 'GLOBAL' | 'CHANNEL' | 'TASK' | 'BANK_ENTRY' | 'DOCUMENT' | 'DM';

export interface ChatThread {
    id: string;
    company_id: string;
    thread_type: ChatThreadType;
    title: string | null;
    context_table: string | null;
    context_id: string | null;
    is_archived: boolean;
    created_by: string | null;
    created_at: string;
    updated_at: string;
    // Enriched (joined)
    messages_count?: number;
    last_message?: ChatMessage | null;
    unread_mentions?: number;
}

export interface ChatMessage {
    id: string;
    company_id: string;
    thread_id: string;
    sender_id: string | null;
    body: string;
    reply_to_id: string | null;
    created_at: string;
    updated_at: string;
    // Enriched
    sender?: ChatSender | null;
    reply_to?: ChatMessage | null;
    mentions?: ChatMention[];
    attachments?: ChatAttachment[];
}

export interface ChatSender {
    id: string;
    full_name: string;
    email: string;
    avatar_url?: string | null;
}

export interface ChatMention {
    id: string;
    company_id: string;
    message_id: string;
    mentioned_user_id: string;
    is_read: boolean;
    created_at: string;
    // Enriched
    user?: ChatSender | null;
}

export type ChatAttachmentType = 'DOCUMENT' | 'BANK_ENTRY' | 'TASK' | 'FILE' | 'LINK';

export interface ChatAttachment {
    id: string;
    company_id: string;
    message_id: string;
    attachment_type: ChatAttachmentType;
    ref_table: string | null;
    ref_id: string | null;
    file_name: string | null;
    mime_type: string | null;
    file_size_bytes: number | null;
    storage_bucket: string | null;
    storage_path: string | null;
    url: string | null;
    preview_url: string | null;
    created_at: string;
}

// ─── COMMAND SEARCH ───────────────────────────────────────────────────────

export type CommandItemType = 'TASK' | 'BANK_ENTRY' | 'DOCUMENT';

export interface CommandSearchResult {
    item_type: CommandItemType;
    item_id: string;
    title: string;
    subtitle: string;
    amount: number | null;
    currency: string | null;
    is_pdf: boolean;
    preview_url: string | null;
    created_at: string;
}

// ─── TIME TRACKING ────────────────────────────────────────────────────────

export interface TimeTrackingSession {
    id: string;
    company_id: string;
    task_id: string;
    user_id: string;
    started_at: string;
    stopped_at: string | null;
    seconds_total: number | null;
    created_at: string;
    // Enriched
    is_active: boolean; // computed: stopped_at === null
    elapsed_display?: string; // UI-computed "1h 23m"
}

// ─── WORKLOAD ─────────────────────────────────────────────────────────────

export interface UserWorkload {
    company_id: string;
    user_id: string;
    open_tasks: number;
    done_tasks: number;
    last_activity_at: string | null;
}

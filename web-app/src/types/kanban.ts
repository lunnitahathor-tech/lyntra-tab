/**
 * LYNTRA CORE - KANBAN TYPE SYSTEM
 * Fusión de lógica Monday (Tiempos/Progreso) + Trello (Tarjetas/Adjuntos)
 */

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface KanbanUser {
    id: string;
    name: string | null;
    email: string;
    image?: string | null;
}

export interface KanbanComment {
    id: string;
    content: string;
    created_at: Date | string;
    user: KanbanUser;
}

export interface KanbanAttachment {
    id: string;
    name: string;
    url: string;
    type: string;
    size: number;
}

export interface KanbanCard {
    id: string;
    title: string;
    description: string | null;
    position: number;
    priority: Priority;
    progress: number; // 0-100 (Monday Style)
    is_private: boolean; // Seguridad Granular
    is_waiting: boolean; // Estado táctico de bloqueo

    // Gestión Temporal (Gantt Engine)
    start_date: Date | string | null;
    due_date: Date | string | null;

    // Relaciones
    column_id: string;
    board_id: string;
    company_id: string;

    column?: KanbanColumn;
    assignee?: KanbanUser | null;

    // Contadores para badges de Trello
    _count?: {
        comments: number;
        attachments: number;
    };

    comments?: KanbanComment[];
    attachments?: KanbanAttachment[];
}

export interface KanbanColumn {
    id: string;
    name: string;
    position: number;
    board_id: string;
    wip_limit?: number | null;
    cards?: KanbanCard[];
}

export interface KanbanBoard {
    id: string;
    name: string;
    company_id: string;
    is_active: boolean;
    color?: string | null;
    created_at: Date | string;
    columns: KanbanColumn[];
    cards?: KanbanCard[];
}

/**
 * Estado Global del Tablero para el Contexto
 */
export interface KanbanState {
    view: "kanban" | "gantt" | "list";
    selectedCardId: string | null;
    isSearching: boolean;
    filters: {
        priority: Priority[] | "all";
        assignee: string | "all";
        search: string;
    };
}
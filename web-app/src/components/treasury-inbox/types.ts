"use client";

export type AlertSeverity = "CRITICAL" | "WARNING" | "OPERATIVE" | "INFO";
export type AlertCategory = "LIQUIDITY" | "TAX" | "PAYMENT" | "COLLECTION" | "GENERAL" | "COMPLIANCE" | "RECONCILIATION";
export type AlertStatus = "OPEN" | "SNOOZED" | "RESOLVED" | "IN_PROGRESS" | "POSTPONED" | "ESCALATED";
export type WorkItemType = "alert" | "task" | "approval" | "review";

export interface AlertHistoryEvent {
    id: string;
    type: "CREATE" | "SNOOZE" | "NOTE" | "RESOLVE" | "ESCALATE" | "ASSIGN" | "STATUS_CHANGE";
    user_name: string;
    user_avatar?: string;
    content: string;
    timestamp: string;
}

export interface TreasuryAlert {
    id: string;
    title: string;
    description?: string;
    severity: AlertSeverity;
    category: AlertCategory;
    type?: WorkItemType;
    domain?: string;
    amount?: number;
    currency: string;
    company_id: string;
    company_name: string;
    bank_account?: string;
    due_date?: string;
    created_at: string;
    created_by_ai: boolean;
    status: AlertStatus;
    user_assigned_id?: string | null;
    assigned_to_me?: boolean;
    history?: AlertHistoryEvent[];
    kanban_board_id?: string;
    kanban_column_id?: string;
}

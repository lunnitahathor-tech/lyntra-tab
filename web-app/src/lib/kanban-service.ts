import { prismaAdmin } from "@/lib/db";
import type { Priority } from "@/types/kanban";

/**
 * Servicio Centralizado para Operaciones Kanban Lyntra OS (Elite V2)
 * Maneja lógica compleja, transacciones y RBAC checks.
 * Refactorizado para usar el schema real (eth_*) detectado tras introspección.
 */

type UpdateCardInput = {
    title?: string;
    description?: string;
    priority?: Priority;
    progress?: number;
    is_private?: boolean;
    is_waiting?: boolean;
    due_date?: string | null;
    assignee_id?: string | null;
    is_archived?: boolean;
    column_id?: string;
    position?: number;
    completed_at?: string | null;
};

export const KanbanService = {
    // --- CARDS / TASKS ---

    async createCard(data: {
        title: string;
        column_id: string;
        board_id: string;
        company_id: string;
        creator_id: string;
        priority?: Priority;
        description?: string;
        ai_metadata?: Record<string, unknown>;
    }) {
        const maxPos = await (prismaAdmin as any).eth_kanban_tasks.findFirst({
            where: { column_id: data.column_id },
            orderBy: { position: "desc" },
            select: { position: true },
        });

        const position = (maxPos?.position ?? -1) + 1;

        return await (prismaAdmin as any).eth_kanban_tasks.create({
            data: {
                ...data,
                position,
                priority: data.priority || "MEDIUM",
                ai_metadata: data.ai_metadata || {},
            },
            include: {
                eth_kanban_task_assignees: true,
            },
        });
    },

    async updateCard(cardId: string, data: UpdateCardInput, userLevel: number = 3) {
        if (data.is_archived === true && userLevel < 9) {
            throw new Error("Security Level 9 required for destructive actions");
        }

        return await (prismaAdmin as any).eth_kanban_tasks.update({
            where: { id: cardId },
            data,
            include: {
                eth_kanban_task_assignees: true,
                eth_kanban_columns: true
            },
        });
    },

    /**
     * Lógica de Movimiento Atómico (Elite V2)
     */
    async updateTaskPosition(cardId: string, targetColumnId: string, newPosition: number) {
        const card = await (prismaAdmin as any).eth_kanban_tasks.findUnique({ where: { id: cardId } });
        if (!card) throw new Error("Card not found");

        const oldColumnId = card.column_id;
        const oldPosition = card.position;

        return await prismaAdmin.$transaction(async (txScoped: any) => {
            if (oldColumnId === targetColumnId) {
                // Movimiento vertical en la misma columna
                if (oldPosition < newPosition) {
                    await txScoped.eth_kanban_tasks.updateMany({
                        where: { column_id: oldColumnId, position: { gt: oldPosition, lte: newPosition } },
                        data: { position: { decrement: 1 } },
                    });
                } else if (oldPosition > newPosition) {
                    await txScoped.eth_kanban_tasks.updateMany({
                        where: { column_id: oldColumnId, position: { gte: newPosition, lt: oldPosition } },
                        data: { position: { increment: 1 } },
                    });
                }
            } else {
                // Movimiento horizontal a otra columna
                await txScoped.eth_kanban_tasks.updateMany({
                    where: { column_id: oldColumnId, position: { gt: oldPosition } },
                    data: { position: { decrement: 1 } },
                });
                await txScoped.eth_kanban_tasks.updateMany({
                    where: { column_id: targetColumnId, position: { gte: newPosition } },
                    data: { position: { increment: 1 } },
                });
            }

            return await txScoped.eth_kanban_tasks.update({
                where: { id: cardId },
                data: { column_id: targetColumnId, position: newPosition },
            });
        });
    },

    async deleteCard(cardId: string, userLevel: number) {
        if (userLevel < 9) throw new Error("RBAC Error: Level 9 Required");
        return await (prismaAdmin as any).eth_kanban_tasks.delete({ where: { id: cardId } });
    },

    // --- USER NOTES (Checklists en Page Kanban) ---

    async getUserNotes(userId: string, companyId: string) {
        return await prismaAdmin.$queryRaw`
            SELECT id, title, body as content, is_done as is_completed, created_at, category
            FROM eth_user_notes 
            WHERE user_id = ${userId}::uuid AND company_id = ${companyId}::uuid
            ORDER BY created_at DESC
        `;
    },

    async adminSuperviseNotes(targetUserId: string, companyId: string, adminLevel: number) {
        if (adminLevel < 9) throw new Error("Audit Privilege Required");
        return await prismaAdmin.$queryRaw`
            SELECT id, title, body as content, is_done as is_completed, created_at, category
            FROM eth_user_notes 
            WHERE user_id = ${targetUserId}::uuid AND company_id = ${companyId}::uuid
            ORDER BY created_at DESC
        `;
    },

    async createUserNote(data: { userId: string, companyId: string, title: string, category: string }) {
        // En schema es title, body, user_id, company_id
        return await (prismaAdmin as any).eth_user_notes.create({
            data: {
                user_id: data.userId,
                company_id: data.companyId,
                title: data.title,
                category: data.category,
                body: ""
            }
        });
    }
};

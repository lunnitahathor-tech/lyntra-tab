"use client";

import React, { useMemo } from "react";
import { TaskDetailSheet } from "@/components/kanban/task-detail-sheet";

type TaskCardShape = {
    id: string;
    title: string;
    progress?: number;
    is_waiting: boolean;
    is_private: boolean;
    is_archived?: boolean | null;
    calendar_meta?: any;
    column?: { name?: string | null } | null;
    [key: string]: any;
};

interface TaskDetailModalProps {
    /** La tarea seleccionada (o null si no hay) */
    card: TaskCardShape | null;

    /** Control externo opcional */
    isOpen?: boolean;

    /** Se dispara al cerrar */
    onClose?: () => void;

    /** Se dispara cuando se actualiza la tarea desde dentro */
    onUpdate?: (updated: TaskCardShape) => void;

    /** Se dispara cuando se elimina la tarea */
    onDelete?: (cardId: string) => void;
}

/**
 * TaskDetailModal
 * Wrapper para TaskDetailSheet (mantiene compatibilidad con el nombre "Modal")
 */
export function TaskDetailModal({ card, isOpen, onClose, onUpdate, onDelete }: TaskDetailModalProps) {
    const controlled = typeof isOpen === "boolean";
    const computedOpen = useMemo(() => (controlled ? !!isOpen : !!card), [controlled, isOpen, card]);

    const handleClose = () => {
        onClose?.();
    };

    const handleUpdate = (updated: TaskCardShape) => {
        onUpdate?.(updated);
    };

    const handleDelete = (cardId: string) => {
        onDelete?.(cardId);
    };

    return (
        <TaskDetailSheet
            card={card}
            isOpen={computedOpen}
            onClose={handleClose}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
        />
    );
}
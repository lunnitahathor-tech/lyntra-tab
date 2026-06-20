'use client';

import React from 'react';
import { GanttChart } from './gantt-chart';

interface GanttViewProps {
    cards: any[];
    columns?: any[];
}

/**
 * GanttView — wrapper that delegates to GanttChart (Monday.com–style split view).
 * Normalises the card data from the Kanban page into the shape GanttChart expects.
 */
export function GanttView({ cards, columns = [] }: GanttViewProps) {
    // Normalize cards — guarantee the shape GanttChart needs
    const normalizedCards = React.useMemo(() => {
        return cards.map((c: any) => ({
            id: c.id,
            title: c.title,
            start_date: c.start_date,
            due_date: c.due_date,
            priority: c.priority,
            progress: c.progress,
            assignee_name: c.assignee_name || c.assignee?.name || null,
            assignee_avatar: c.assignee_avatar || c.assignee?.image || null,
            column: c.column || (c.column_name ? { name: c.column_name } : null),
        }));
    }, [cards]);

    return (
        <GanttChart
            cards={normalizedCards}
            columns={columns}
        />
    );
}
import {
    differenceInDays,
    startOfDay,
    isPast,
    addDays,
    format
} from "date-fns";
import { es } from "date-fns/locale";

/**
 * Filtra las tarjetas basándose en la lógica de privacidad táctica de Lyntra.
 * Una tarjeta es visible si: No es privada, o el usuario es Admin, o es el asignado.
 */
export const filterCardsByPrivacy = (
    cards: any[],
    userId: string,
    isAuthorized: boolean
) => {
    return cards.filter(card => {
        const isOwner = card.assignee_id === userId;
        const isPublic = !card.is_private;
        return isPublic || isAuthorized || isOwner;
    });
};

/**
 * Calcula la posición y ancho de una barra en el Gantt Chart.
 * Devuelve valores en píxeles basados en un ancho de columna predefinido.
 */
export const calculateGanttPosition = (
    startDate: Date,
    dueDate: Date | null,
    baseDate: Date,
    columnWidth: number = 56
) => {
    const start = startOfDay(new Date(startDate));
    const end = dueDate ? startOfDay(new Date(dueDate)) : addDays(start, 1);

    const leftOffset = Math.max(0, differenceInDays(start, baseDate) * columnWidth);
    const duration = Math.max(1, differenceInDays(end, start) + 1);
    const width = duration * columnWidth;

    return { leftOffset, width };
};

/**
 * Determina el estado de salud de una tarea (Health Check).
 * Detecta si está vencida o si el progreso es insuficiente para la fecha actual.
 */
export const getTaskHealth = (dueDate: string | Date | null, progress: number) => {
    if (!dueDate) return "stable";

    const date = new Date(dueDate);
    if (isPast(date) && progress < 100) return "critical";
    if (progress < 20 && isPast(addDays(date, -2))) return "warning";

    return "stable";
};

/**
 * Formateador de fechas profesional para la UI de Lyntra.
 */
export const formatLyntraDate = (date: string | Date | null) => {
    if (!date) return "Sin fecha";
    return format(new Date(date), "dd MMM, yyyy", { locale: es });
};

/**
 * Configuración de colores semánticos para prioridades.
 */
export const PRIORITY_THEME = {
    LOW: {
        color: "#10b981", // Emerald
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
        text: "text-emerald-500"
    },
    MEDIUM: {
        color: "#6366f1", // Indigo
        bg: "bg-indigo-500/10",
        border: "border-indigo-500/20",
        text: "text-indigo-500"
    },
    HIGH: {
        color: "#f59e0b", // Amber
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
        text: "text-amber-500"
    },
    URGENT: {
        color: "#f43f5e", // Rose
        bg: "bg-rose-500/10",
        border: "border-rose-500/20",
        text: "text-rose-500"
    }
};
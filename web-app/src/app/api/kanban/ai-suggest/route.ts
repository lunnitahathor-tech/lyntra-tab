export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";

type AiSuggestResponse = {
    description: string;
    subtasks: {
        id: string;
        title: string;
        completed: boolean;
    }[];
    complexity: number;
};

function sanitizeText(input: string) {
    return input.trim().replace(/\s+/g, " ").slice(0, 200);
}

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json().catch(() => null);
        const rawTitle = typeof body?.title === "string" ? body.title : "";

        const title = sanitizeText(rawTitle);

        if (!title || title.length < 4) {
            return NextResponse.json(
                { error: "context_too_short" },
                { status: 400 }
            );
        }

        // 🔒 Seguridad: límite duro
        if (title.length > 200) {
            return NextResponse.json(
                { error: "context_too_long" },
                { status: 400 }
            );
        }

        // --- MOCK ENGINE (estructura preparada para IA real) ---
        const response: AiSuggestResponse = {
            description: `Implementación técnica de ${title} siguiendo los protocolos de seguridad de Lyntra OS. Esta tarea requiere validación estricta de entrada, trazabilidad y persistencia atómica en base de datos.`,

            subtasks: [
                {
                    id: crypto.randomUUID(),
                    title: `Analizar requerimientos de ${title}`,
                    completed: false,
                },
                {
                    id: crypto.randomUUID(),
                    title: "Definir validación de esquema",
                    completed: false,
                },
                {
                    id: crypto.randomUUID(),
                    title: "Diseñar flujo de estados",
                    completed: false,
                },
                {
                    id: crypto.randomUUID(),
                    title: "Implementar pruebas unitarias",
                    completed: false,
                },
                {
                    id: crypto.randomUUID(),
                    title: "Validación por QA",
                    completed: false,
                },
            ],

            complexity: Math.floor(Math.random() * 3) + 3, // 3-5
        };

        return NextResponse.json(response, { status: 200 });
    } catch (error) {
        console.error("[KANBAN][AI-SUGGEST] ❌", error);

        return NextResponse.json(
            { error: "internal_error" },
            { status: 500 }
        );
    }
}

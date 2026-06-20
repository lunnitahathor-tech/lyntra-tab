
import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const { title } = await req.json();

        if (!title || title.length < 5) {
            return NextResponse.json(
                { error: "Insufficient context" },
                { status: 400 }
            );
        }

        // Context-aware mocking
        let suggestions = [
            `Analizar requisitos específicos para: ${title}`,
            `Documentar criterios de aceptación`,
            `Validar propuesta con el equipo técnico`
        ];

        if (title.toLowerCase().includes("vpa") || title.toLowerCase().includes("pago")) {
            suggestions = [
                "Verificar fondos en cuenta de origen",
                "Autorizar firma electrónica de doble factor",
                "Conciliar transferencia en extracto bancario",
                "Notificar a tesorería sobre la ejecución"
            ];
        } else if (title.toLowerCase().includes("auditoria") || title.toLowerCase().includes("revisar")) {
            suggestions = [
                "Recopilar evidencias del periodo Q1",
                "Cruzar datos de ERP con extractos reales",
                "Identificar discrepancias mayores a 0.01%",
                "Generar reporte de hallazgos para dirección"
            ];
        } else if (title.toLowerCase().includes("bug") || title.toLowerCase().includes("error")) {
            suggestions = [
                "Reproducir el fallo en entorno de STAGING",
                "Revisar logs de eth_activity_log",
                "Debuggear traza de error en Supabase Edge Functions",
                "Implementar guardas de seguridad y tests unitarios"
            ];
        }

        return NextResponse.json({ suggestions });
    } catch (error) {
        return NextResponse.json(
            { error: "AI Service Unavailable" },
            { status: 500 }
        );
    }
}

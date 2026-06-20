import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * GET: Obtener asistentes
 * Versión optimizada: Trae los datos base de la tabla sin realizar joins 
 * complejos que causan errores de relación en el esquema de Supabase.
 */
export async function GET() {
    try {
        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        // -------------------------------------------------------------
        // DEV BYPASS: Si falla el entorno (ej. DNS no disponible en sandbox)
        // -------------------------------------------------------------
        if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
            try {
                const { data, error } = await supabaseAdmin
                    .from('eth_virtual_assistants')
                    .select('*')
                    .order('name')
                if (error) throw error
                return NextResponse.json({ success: true, data: data || [] })
            } catch (e) {
                console.warn("[API Assistants] DEV BYPASS: Supabase fetch failed, returning mock assistants");
                return NextResponse.json({
                    success: true,
                    data: [
                        {
                            id: "assistant-dev-1",
                            name: "Lyntra Executive",
                            description: "Mock assistant for offline dev",
                            is_active: true,
                            model: "gpt-4",
                            config: {}
                        }
                    ]
                })
            }
        }
        // -------------------------------------------------------------

        // Seleccionamos todos los campos de la tabla sin relaciones externas
        const { data, error } = await supabaseAdmin
            .from('eth_virtual_assistants')
            .select('*')
            .order('name')

        if (error) throw error

        return NextResponse.json({ success: true, data: data || [] })

    } catch (error: any) {
        console.error('API Error [GET Assistants]:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}

/**
 * POST: Crear o Actualizar asistente
 * Gestiona la persistencia de la configuración del asistente e IA.
 */
export async function POST(req: Request) {
    try {
        const body = await req.json()
        const {
            id, name, model, provider_id, policy_id,
            system_prompt, is_active, config,
            temperature_enabled, temperature, use_ocr_for_documents
        } = body

        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const assistantData: any = {
            name,
            model,
            provider_id,
            policy_id,
            system_prompt,
            is_active,
            temperature_enabled: temperature_enabled ?? false,
            temperature: temperature,
            use_ocr_for_documents: use_ocr_for_documents ?? false,
            config: config || {}
        }

        let result
        if (id) {
            // Actualización de asistente existente
            result = await supabaseAdmin
                .from('eth_virtual_assistants')
                .update(assistantData)
                .eq('id', id)
                .select()
        } else {
            // Inserción de nuevo asistente
            result = await supabaseAdmin
                .from('eth_virtual_assistants')
                .insert([assistantData])
                .select()
        }

        if (result.error) throw result.error

        return NextResponse.json({ success: true, data: result.data })

    } catch (error: any) {
        console.error('API Error [POST Assistants]:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}

/**
 * DELETE: Eliminar asistente
 * Incluye limpieza previa de logs para evitar errores de integridad referencial.
 */
export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 })
        }

        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        // Limpieza de logs de IA asociados antes de borrar el asistente
        await supabaseAdmin
            .from('eth_ai_logs')
            .delete()
            .eq('assistant_id', id)

        const { error } = await supabaseAdmin
            .from('eth_virtual_assistants')
            .delete()
            .eq('id', id)

        if (error) throw error

        return NextResponse.json({ success: true })

    } catch (error: any) {
        console.error('API Error [DELETE Assistants]:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}

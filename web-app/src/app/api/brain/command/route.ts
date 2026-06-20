import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// We need a server-side client with Service Role to bypass RLS for AI inserts
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: Request) {
    try {
        const { threadId, authorId, commandId, args, processingMessageId } = await req.json();

        // 1. Simulate AI processing time (1-3 seconds)
        await new Promise(r => setTimeout(r, 1500));

        // 2. Generate response based on command
        let aiResponse = "";
        switch (commandId) {
            case 'ask':
                aiResponse = `<p>He analizado tu consulta sobre "<strong>${args}</strong>".</p><p>Basado en nuestra base de conocimientos, esta operación es viable, pero sugiero revisar los límites diarios de la cuenta.</p>`;
                break;
            case 'summarize':
                aiResponse = `<p>📋 <strong>Resumen del hilo:</strong><br/>- Se han discutido múltiples transferencias.<br/>- Pendiente confirmación de tesorería.<br/>- Riesgo clasificado como <strong>BAJO</strong>.</p>`;
                break;
            case 'risk':
                aiResponse = `<div class="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm"><strong>ALERTA DE RIESGO:</strong> Exposición alta detectada en divisas LATAM. Se recomienda cobertura (hedge).</div>`;
                break;
            case 'treasury':
                aiResponse = `<p>💰 <strong>Posición de Tesorería actual:</strong></p><ul><li>USD: $12.5M</li><li>EUR: €4.2M</li><li>MXN: $45.0M</li></ul><p><em>Actualizado hace 2 minutos.</em></p>`;
                break;
            case 'help':
                aiResponse = `<p>Comandos disponibles:</p><ul><li><code>/ask [consulta]</code></li><li><code>/summarize</code></li><li><code>/risk</code></li><li><code>/treasury</code></li></ul>`;
                break;
            default:
                aiResponse = `<p>Comando procesado genéricamente.</p>`;
        }

        // 3. Delete the "Processing..." system message
        if (processingMessageId) {
            await supabase.from("brain_messages").delete().eq("id", processingMessageId);
        }

        // 4. Insert the new AI message (This will trigger realtime to UI)
        const { error } = await supabase.from("brain_messages").insert({
            thread_id: threadId,
            sender_user_id: authorId, // In reality, we'd have a specific "AI User" or just mark message_type AI
            message_type: 'AI',
            body: aiResponse,
            body_plain: aiResponse.replace(/<[^>]*>?/gm, '') // Crude HTML strip for plain text
        });

        if (error) {
            console.error("Failed to insert AI response:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true });

    } catch (e: any) {
        console.error("API error:", e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

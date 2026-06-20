import { createClient } from "@/lib/supabase/client";
import { BrainSlashCommand, BrainSlashCommandKey } from "./contracts";

export const BRAIN_COMMANDS: BrainSlashCommand[] = [
    { id: 'summary', name: 'summary', description: 'Resume el hilo actual o los documentos adjuntos.', icon: 'FileText', requiresArgs: false, category: 'analysis' },
    { id: 'tasks', name: 'tasks', description: 'Extrae tareas del contexto actual.', icon: 'CheckSquare', requiresArgs: false, category: 'action' },
    { id: 'decisions', name: 'decisions', description: 'Lista decisiones tomadas en el hilo.', icon: 'Gavel', requiresArgs: false, category: 'analysis' },
    { id: 'risks', name: 'risks', description: 'Analiza el riesgo de las operaciones mencionadas.', icon: 'ShieldAlert', requiresArgs: false, category: 'analysis' },
    { id: 'draft-reply', name: 'draft-reply', description: 'Redacta un borrador de respuesta.', icon: 'MessageSquarePlus', requiresArgs: true, category: 'action' },
    { id: 'classify', name: 'classify', description: 'Clasifica el hilo actual.', icon: 'Tag', requiresArgs: false, category: 'analysis' },
    { id: 'analyze-attachments', name: 'analyze-attachments', description: 'Analiza los documentos adjuntos.', icon: 'FileSearch', requiresArgs: false, category: 'analysis' },
    { id: 'analyze-snapshot', name: 'analyze-snapshot', description: 'Analiza el snapshot actual.', icon: 'Camera', requiresArgs: false, category: 'analysis' }
];

export interface ParsedCommand {
    isCommand: boolean;
    commandId?: BrainSlashCommandKey;
    commandName?: string;
    args?: string;
    rawText: string;
    isValid: boolean;
    error?: string;
}

export function parseBrainCommand(text: string): ParsedCommand {
    const trimmed = text.trim();
    if (!trimmed.startsWith('/')) {
        return { isCommand: false, rawText: trimmed, isValid: true };
    }

    const firstSpaceIdx = trimmed.indexOf(' ');
    const hasSpace = firstSpaceIdx !== -1;

    const commandPart = hasSpace ? trimmed.substring(1, firstSpaceIdx) : trimmed.substring(1);
    const argsPart = hasSpace ? trimmed.substring(firstSpaceIdx + 1).trim() : '';

    const normalizedCmd = commandPart.toLowerCase();
    const cmdDef = BRAIN_COMMANDS.find(c => c.name === normalizedCmd);

    if (!cmdDef) {
        return {
            isCommand: true,
            rawText: trimmed,
            isValid: false,
            commandName: normalizedCmd,
            error: `Comando desconocido: /${normalizedCmd}`
        };
    }

    if (cmdDef.requiresArgs && !argsPart) {
        return {
            isCommand: true,
            commandId: cmdDef.id,
            commandName: cmdDef.name,
            rawText: trimmed,
            isValid: false,
            error: `El comando /${cmdDef.name} requiere argumentos.`
        };
    }

    return {
        isCommand: true,
        commandId: cmdDef.id,
        commandName: cmdDef.name,
        args: argsPart,
        rawText: trimmed,
        isValid: true
    };
}

/**
 * Dispatcher: takes a validated command, inserts user message, and delegates to AI backend
 */
export async function dispatchBrainCommand(
    threadId: string,
    authorId: string,
    parsed: ParsedCommand
): Promise<void> {
    if (!parsed.isCommand || !parsed.isValid) {
        throw new Error("Invalid command dispatch");
    }

    const lyntraSupabase = createClient();

    // 1. Insert user's command message
    const { error: insertErr } = await lyntraSupabase
        .from("brain_messages")
        .insert({
            thread_id: threadId,
            sender_user_id: authorId,
            message_type: 'TEXT',
            body_plain: parsed.rawText
        });

    if (insertErr) throw new Error("Failed to insert user command: " + insertErr.message);

    // 2. Insert "Processing..." system message to give immediate UX feedback
    // The backend will later update or delete this, or add the actual response.
    const { data: sysMsg, error: sysErr } = await lyntraSupabase
        .from("brain_messages")
        .insert({
            thread_id: threadId,
            sender_user_id: null, // System
            message_type: 'SYSTEM',
            body_plain: `Executing /${parsed.commandName}...`
        })
        .select()
        .single();

    if (sysErr) console.error("Could not insert processing state:", sysErr);

    // 3. Call external API route to handle the actual AI logic
    // We pass the processing message id so the backend can delete/update it when done
    fetch('/api/brain/command', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            threadId,
            authorId,
            commandId: parsed.commandId,
            args: parsed.args,
            processingMessageId: sysMsg?.id
        })
    }).catch(err => {
        console.error("Failed to trigger AI backend:", err);
    });
}



import { createClient } from "@/lib/supabase/client";

import { BrainAttachment } from "./contracts";
export type { BrainAttachment };

export interface AttachmentAccess {
    kind: 'preview' | 'download';
    signedUrl: string;
    expiresAt: string;
    fileName: string;
    mimeType: string;
    isPreviewable: boolean;
}

export async function uploadBrainAttachment(
    file: File,
    companyId: string,
    threadId: string,
    messageId: string,
    authorId: string
): Promise<BrainAttachment> {
    // Validation
    if (!file.name) throw new globalThis.Error("File name is missing");
    if (file.size > 50 * 1024 * 1024) throw new globalThis.Error("File size exceeds 50MB limit");

    const lyntraSupabase = createClient();
    const fileName = (file.name as any);
    const splitArr = (fileName as any).split('.');
    const ext = (splitArr as any).length > 1 ? (splitArr as any)[(splitArr as any).length - 1] : '';
    const safeName = `${globalThis.Date.now()}_${(globalThis.Math.random() as any).toString(36).substring(7)}${ext ? '.' + ext : ''}`;
    const storagePath = `${companyId}/${threadId}/${safeName}`;

    // 1. Persist initial 'pending' record in the database
    const { data: dbRecord, error: dbError } = await lyntraSupabase
        .from("brain_message_attachments")
        .insert({
            company_id: companyId,
            message_id: messageId,
            file_name: file.name,
            file_size: file.size,
            mime_type: file.type,
            storage_path: storagePath,
            upload_status: 'pending', // maps to status
            created_by: authorId
        })
        .select()
        .single();

    if (dbError) {
        throw new globalThis.Error("Failed to create attachment record: " + (dbError as any).message);
    }

    // 2. Perform actual bucket upload (Assuming bucket 'brain_attachments' exists)
    const { error: uploadError } = await lyntraSupabase.storage
        .from("brain_attachments")
        .upload(storagePath, file);

    if (uploadError) {
        // Mark as failed
        await lyntraSupabase
            .from("brain_message_attachments")
            .update({ upload_status: 'failed' })
            .eq("id", dbRecord.id);
        throw new globalThis.Error("Failed to upload file to storage: " + (uploadError as any).message);
    }

    // 3. Mark as uploaded
    const { data: finalRecord, error: updateError } = await lyntraSupabase
        .from("brain_message_attachments")
        .update({ upload_status: 'uploaded' })
        .eq("id", dbRecord.id)
        .select()
        .single();

    if (updateError) {
        throw new globalThis.Error("Failed to finalize attachment status: " + (updateError as any).message);
    }

    return {
        id: finalRecord.id,
        message_id: finalRecord.message_id,
        company_id: finalRecord.company_id,
        file_name: finalRecord.file_name,
        file_size: finalRecord.file_size,
        mime_type: finalRecord.mime_type,
        storage_path: finalRecord.storage_path,
        status: finalRecord.upload_status,
        created_at: finalRecord.created_at
    };
}

export async function getAttachmentAccess(attachment: BrainAttachment): Promise<AttachmentAccess> {
    const lyntraSupabase = createClient();

    // Validating presence in storage could be done but here we assume if record exists and status is uploaded, we sign.
    // In a full enterprise pass, we might use a HEAD request to verify object exists.

    const { data, error } = await lyntraSupabase.storage
        .from("brain_attachments")
        .createSignedUrl(attachment.storage_path, 60 * 60); // 1 hour valid

    if (error) {
        throw new globalThis.Error("Could not generate access URL: " + (error as any).message);
    }

    const previewableMimes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'video/mp4'];
    const isPreviewable = previewableMimes.includes(attachment.mime_type);

    return {
        kind: isPreviewable ? 'preview' : 'download' as 'preview' | 'download',
        signedUrl: data.signedUrl,
        expiresAt: new globalThis.Date(globalThis.Date.now() + 60 * 60 * 1000).toISOString(),
        fileName: attachment.file_name,
        mimeType: attachment.mime_type,
        isPreviewable
    };
}

export async function retryUploadAttachment(attachmentId: string, file: File): Promise<BrainAttachment> {
    const lyntraSupabase = createClient();

    // 1. Mark as pending again
    const { error: resetError } = await lyntraSupabase
        .from("brain_message_attachments")
        .update({ upload_status: 'pending' })
        .eq("id", attachmentId);

    if (resetError) throw new globalThis.Error("Failed to reset attachment status: " + (resetError as any).message);

    // 2. Fetch record to get storage path
    const { data: record, error: fetchError } = await lyntraSupabase
        .from("brain_message_attachments")
        .select("*")
        .eq("id", attachmentId)
        .single();

    if (fetchError || !record) throw new globalThis.Error("Failed to fetch attachment record for retry");

    // 3. Re-upload to storage (using upsert: true if it already partially existed)
    const { error: uploadError } = await lyntraSupabase.storage
        .from("brain_attachments")
        .upload((record as any).storage_path, file, { upsert: true });

    if (uploadError) {
        await lyntraSupabase.from("brain_message_attachments").update({ upload_status: 'failed' }).eq("id", attachmentId);
        throw new globalThis.Error("Retry upload failed: " + (uploadError as any).message);
    }

    // 4. Mark as uploaded
    const { data: finalRecord, error: updateError } = await lyntraSupabase
        .from("brain_message_attachments")
        .update({ upload_status: 'uploaded' })
        .eq("id", attachmentId)
        .select()
        .single();

    if (updateError) throw new globalThis.Error("Failed to finalize retry status");

    return {
        id: finalRecord.id,
        message_id: finalRecord.message_id,
        company_id: finalRecord.company_id,
        file_name: finalRecord.file_name,
        file_size: finalRecord.file_size,
        mime_type: finalRecord.mime_type,
        storage_path: finalRecord.storage_path,
        status: finalRecord.upload_status,
        created_at: finalRecord.created_at
    };
}

export function getAttachmentIcon(mimeType: string): string {
    if (mimeType.startsWith('image/')) return 'Image';
    if (mimeType.startsWith('video/')) return 'Film';
    if (mimeType === 'application/pdf') return 'FileText';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || mimeType.includes('csv')) return 'Table';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return 'Archive';
    return 'File';
}

export async function fetchThreadAttachments(threadId: string): Promise<BrainAttachment[]> {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from("brain_message_attachments")
        .select("*")
        .in("message_id", (
            lyntraSupabase.from("brain_messages").select("id").eq("thread_id", threadId)
        ) as any);

    if (error) {
        throw new globalThis.Error("fetchThreadAttachments error: " + (error as any).message);
    }
    return (data || []) as any[];
}



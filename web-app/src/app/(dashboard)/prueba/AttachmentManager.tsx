'use client'

import { useState, useEffect } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { FileText, Upload, X, Download, Plus, Check, Loader2 } from "lucide-react"
import { useToast } from '@/contexts/ToastContext'
import { useLanguage } from '@/contexts/LanguageContext'

interface Attachment {
    id: string
    file_name: string
    file_path: string
    file_type: string
    file_size: number
    created_at: string
}

interface AttachmentManagerProps {
    entityType: 'MOVEMENT' | 'COMPANY' | 'BANK_ACCOUNT' | 'LOAN' | 'INVESTMENT'
    entityId: string
    onUploadSuccess?: () => void
}

export function AttachmentManager({ entityType, entityId, onUploadSuccess }: AttachmentManagerProps) {
    const { t } = useLanguage()
    const { toast } = useToast()
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)

    useEffect(() => {
        if (entityId) {
            fetchAttachments()
        }
    }, [entityId])

    async function fetchAttachments() {
        try {
            setLoading(true)
            const { data, error } = await lyntraSupabase
                .from('eth_attachments')
                .select('*')
                .eq('entity_type', entityType)
                .eq('entity_id', entityId)
                .order('created_at', { ascending: false })

            if (error) throw error
            setAttachments(data || [])
        } catch (error) {
            console.error('Error fetching attachments:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const files = e.target.files
        if (!files || files.length === 0) return

        try {
            setUploading(true)
            for (const file of Array.from(files)) {
                // 1. Upload to lyntraSupabase Storage
                const fileExt = file.name.split('.').pop()
                const fileName = `${entityType}/${entityId}/${Math.random().toString(36).substring(2)}.${fileExt}`
                const filePath = `attachments/${fileName}`

                const { error: uploadError } = await lyntraSupabase.storage
                    .from('treasury-docs')
                    .upload(filePath, file)

                if (uploadError) throw uploadError

                // 2. Register in Database
                const { error: dbError } = await lyntraSupabase
                    .from('eth_attachments')
                    .insert([{
                        entity_type: entityType,
                        entity_id: entityId,
                        file_name: file.name,
                        file_path: filePath,
                        file_type: file.type,
                        file_size: file.size
                    }])

                if (dbError) throw dbError
            }

            toast(t.common.uploaded, 'success')
            fetchAttachments()
            if (onUploadSuccess) onUploadSuccess()
        } catch (error: any) {
            console.error('Upload error:', error)
            toast(error.message || t.common.error, 'error')
        } finally {
            setUploading(false)
        }
    }

    async function handleDelete(id: string, filePath: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            // 1. Delete from Storage
            const { error: storageError } = await lyntraSupabase.storage
                .from('treasury-docs')
                .remove([filePath])

            if (storageError) throw storageError

            // 2. Delete from DB
            const { error: dbError } = await lyntraSupabase
                .from('eth_attachments')
                .delete()
                .eq('id', id)

            if (dbError) throw dbError

            setAttachments(attachments.filter(a => a.id !== id))
            toast(t.common.deleted, 'success')
        } catch (error: any) {
            console.error('Delete error:', error)
            toast(error.message || t.common.error, 'error')
        }
    }

    async function handleDownload(filePath: string, fileName: string) {
        try {
            const { data, error } = await lyntraSupabase.storage
                .from('treasury-docs')
                .download(filePath)

            if (error) throw error

            const url = URL.createObjectURL(data)
            const a = document.createElement('a')
            a.href = url
            a.download = fileName
            a.click()
            URL.revokeObjectURL(url)
        } catch (error: any) {
            console.error('Download error:', error)
            toast(error.message || t.common.error, 'error')
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    {t.treasury.attachments || 'Adjuntos'}
                </h3>
                <div className="relative">
                    <input
                        type="file"
                        multiple
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleUpload}
                        disabled={uploading}
                    />
                    <Button variant="outline" size="sm" disabled={uploading}>
                        {uploading ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Plus className="w-4 h-4 mr-2" />
                        )}
                        {uploading ? t.common.uploading : t.common.upload}
                    </Button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
            ) : attachments.length === 0 ? (
                <div className="text-center p-8 border-2 border-dashed rounded-lg text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>{t.treasury.noAttachments || 'No hay archivos adjuntos'}</p>
                </div>
            ) : (
                <div className="grid gap-2">
                    {attachments.map((file) => (
                        <div
                            key={file.id}
                            className="flex items-center justify-between p-3 rounded-md bg-muted/50 border hover:bg-muted transition-colors"
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                                <div className="bg-primary/10 p-2 rounded text-primary">
                                    <FileText className="w-4 h-4" />
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-sm font-medium truncate">{file.file_name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {(file.file_size / 1024).toFixed(1)} KB • {new Date(file.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDownload(file.file_path, file.file_name)}
                                >
                                    <Download className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => handleDelete(file.id, file.file_path)}
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

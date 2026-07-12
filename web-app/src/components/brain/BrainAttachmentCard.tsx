"use client";

import React, { useState } from "react";
import { FileText, Download, Loader2, AlertCircle, Eye, Archive, Image, Film, Table, File } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainAttachment, getAttachmentAccess, getAttachmentIcon, retryUploadAttachment } from "@/lib/brain/uploads";

interface BrainAttachmentCardProps {
    attachment: BrainAttachment;
    onRetry?: (file: File) => Promise<void>;
    isMobile?: boolean;
}

export function BrainAttachmentCard({ attachment, isMobile }: BrainAttachmentCardProps) {
    const [isAccessing, setIsAccessing] = useState(false);
    const [accessError, setAccessError] = useState<string | null>(null);

    const handleAccess = async (mode: 'preview' | 'download') => {
        setIsAccessing(true);
        setAccessError(null);
        try {
            const access = await getAttachmentAccess(attachment);
            // Open in new tab for both since one triggers download header and other is viewable
            (globalThis as any).window?.open(access.signedUrl, "_blank");
        } catch (e: any) {
            setAccessError(e.message);
        } finally {
            setIsAccessing(false);
        }
    };

    const status = attachment.status;
    const IconComponent = getIconComponent(getAttachmentIcon(attachment.mime_type));

    return (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.03] border border-slate-300 dark:border-white/10 hover:bg-white/[0.05] transition-colors group w-fit min-w-[200px] max-w-sm pr-4">
            <div className={cn(
                "h-9 w-9 rounded flex items-center justify-center shrink-0 border transition-colors",
                status === 'failed' ? "bg-red-400/10 text-red-400 border-red-400/20" :
                    status === 'pending' ? "bg-amber-400/10 text-amber-400 border-amber-400/20" :
                        "bg-[#C448FA]/10 text-[#C448FA] border-[#C448FA]/20"
            )}>
                {status === 'pending' ? <Loader2 className="h-4 w-4 animate-spin" /> : React.createElement(IconComponent, { className: "h-4 w-4" })}
            </div>

            <div className="flex-1 flex flex-col min-w-0 mr-2">
                <span className="text-xs text-slate-700 dark:text-white/90 font-medium truncate" title={attachment.file_name}>
                    {attachment.file_name}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-white/40 font-mono flex items-center gap-2">
                    {(globalThis as any).Number(attachment.file_size / 1024).toFixed(1)} KB
                    {status === 'failed' && <span className="text-red-400 font-bold uppercase tracking-tighter">Failed</span>}
                </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
                {status === 'uploaded' && (
                    <>
                        <button
                            onClick={() => handleAccess('download')}
                            disabled={isAccessing}
                            className={cn(
                                "h-7 w-7 rounded bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 dark:text-white/30 hover:text-white hover:bg-slate-200 dark:bg-white/10 transition-all",
                                !isMobile && "opacity-0 group-hover:opacity-100"
                            )}
                            title="Download"
                        >
                            {isAccessing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
                        </button>
                    </>
                )}

                {status === 'failed' && (
                    <button
                        className="text-[9px] font-bold uppercase py-1 px-2 rounded bg-red-400/20 text-red-400 border border-red-400/30 hover:bg-red-400/30 transition-colors"
                        onClick={() => {/* Parent should handle re-selection and retryRoot */ }}
                    >
                        Retry
                    </button>
                )}
            </div>

            {accessError && (
                <div className="absolute top-full left-0 mt-1 z-20 bg-red-950 border border-red-500 text-red-200 text-[10px] p-1 rounded shadow-xl whitespace-nowrap">
                    {accessError}
                </div>
            )}
        </div>
    );
}

function getIconComponent(name: string) {
    switch (name) {
        case 'Image': return Image;
        case 'Film': return Film;
        case 'FileText': return FileText;
        case 'Table': return Table;
        case 'Archive': return Archive;
        default: return File;
    }
}

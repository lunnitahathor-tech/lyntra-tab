/**
 * LYNTRA OS — ChatButton (Transversal)
 *
 * Componente para abrir el chat contextual vinculado a un objeto de negocio
 * desde cualquier parte de Lyntra OS (facturas, tareas, documentos, cuentas...).
 *
 * Uso:
 *   <ChatButton
 *     entityType="invoice"
 *     entityId="INV-2024-001"
 *     entityLabel="Factura F-2024-001"
 *     companyId={company.id}
 *   />
 *
 * - Si ya existe conversación canónica → redirige a ella
 * - Si no existe → la crea y redirige
 * - Muestra badge de no leídos si los hay
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { EntityType, CreateConversationPayload } from "@/types/chat";

interface ChatButtonProps {
  entityType:   EntityType;
  entityId:     string;
  entityLabel:  string;
  companyId:    string;
  unreadCount?: number;
  variant?:     "default" | "ghost" | "outline" | "compact";
  className?:   string;
}

export function ChatButton({
  entityType,
  entityId,
  entityLabel,
  companyId,
  unreadCount  = 0,
  variant      = "ghost",
  className,
}: ChatButtonProps) {
  const router   = useRouter();
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    setLoading(true);
    try {
      const payload: CreateConversationPayload = {
        company_id:        companyId,
        conversation_type: "entity",
        entity_type:       entityType,
        entity_id:         entityId,
        entity_label:      entityLabel,
        title:             entityLabel,
      };

      const res = await fetch("/api/chat/conversations", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `HTTP ${res.status}`);
      }

      const { data } = await res.json();

      // Navegar al chat con la conversación seleccionada
      router.push(`/operativa/chat?conversationId=${data.id}`);
    } catch (err: any) {
      console.error("[ChatButton] handleOpen:", err.message);
      toast.error("No se pudo abrir el chat: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (variant === "compact") {
    return (
      <button
        onClick={handleOpen}
        disabled={loading}
        className={cn(
          "relative inline-flex items-center justify-center w-9 h-9 rounded-xl",
          "bg-slate-100 dark:bg-white/5 hover:bg-[#BC13FE]/10",
          "border border-slate-200 dark:border-white/10 hover:border-[#BC13FE]/30",
          "text-slate-400 hover:text-[#BC13FE] transition-all",
          "disabled:opacity-50 cursor-pointer",
          className
        )}
        title={`Abrir chat: ${entityLabel}`}
      >
        {loading
          ? <Loader2 size={15} className="animate-spin" />
          : <MessageSquare size={15} />
        }
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#BC13FE] text-white text-[7px] font-black flex items-center justify-center shadow-md animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <Button
      variant={variant}
      size="sm"
      disabled={loading}
      onClick={handleOpen}
      className={cn(
        "gap-2 text-[10px] font-black uppercase tracking-widest relative",
        "rounded-xl h-9 px-4",
        "hover:bg-[#BC13FE]/10 hover:text-[#BC13FE] hover:border-[#BC13FE]/30",
        "transition-all border border-slate-200 dark:border-white/10",
        className
      )}
    >
      {loading
        ? <Loader2 size={14} className="animate-spin" />
        : <MessageSquare size={14} />
      }
      Chat
      {unreadCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#BC13FE] text-white text-[7px] font-black flex items-center justify-center shadow-md animate-pulse">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </Button>
  );
}

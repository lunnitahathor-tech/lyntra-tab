"use client";

import React from "react";
import {
    LayoutDashboard,
    Calendar,
    MessageSquare,
    CheckSquare,
    FileText,
    PieChart,
} from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "kanban",      label: "Kanban Board",       icon: LayoutDashboard, href: "/operativa/kanban"      },
    { id: "calendar",    label: "Calendario",         icon: Calendar,        href: "/operativa/calendar"    },
    { id: "chat",        label: "Chat Interno",       icon: MessageSquare,   href: "/operativa/chat"        },
    { id: "tasks",       label: "Tareas",             icon: CheckSquare,     href: "/operativa/tareas"      },
    { id: "documental",  label: "Archivo Documental", icon: FileText,        href: "/operativa/documental"  },
    { id: "presupuestos",label: "Presupuestos",       icon: PieChart,        href: "/operativa/presupuestos"},
];

import { PermissionGuard } from "@/shared/ui/guards/PermissionGuard";

export default function OperativaLayout({ children }: { children: React.ReactNode }) {
    return (
        <PermissionGuard module="chat" action="chat.view">
            <div className="lyntra-base min-h-full flex flex-col">
                <ModuleSubNav tabs={tabs} />
                <div className="flex-1">
                    {children}
                </div>
            </div>
        </PermissionGuard>
    );
}

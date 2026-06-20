
'use client'

import React, { useState, useEffect } from 'react'
import { 
    LayoutDashboard, 
    Calendar, 
    MessageSquare, 
    CheckSquare, 
    TrendingUp, 
    Clock, 
    Users,
    ArrowRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EnterprisePageTemplate } from '@/shared/ui/states/EnterprisePageTemplate'
import { useCompany } from '@/contexts/CompanyContext'
import { useRouter } from 'next/navigation'
import { format, formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export default function OperativaDashboard() {
    const router = useRouter();
    const { activeCompanyId, activeCompany } = useCompany();
    const [stats, setStats] = useState({
        pendingTasks: 0,
        todayEvents: 0,
        unreadChats: 0
    });
    const [loading, setLoading] = useState(true);
    const [logs, setLogs] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const urlSuffix = activeCompanyId && activeCompanyId !== "all" 
                    ? `?companyId=${activeCompanyId}` : "";
                
                // Fetch stats and logs
                const [tasksRes, eventsRes, chatsRes, logsRes] = await Promise.all([
                    fetch(`/api/kanban/all-cards${urlSuffix}`),
                    fetch(`/api/operativa/calendar/events${urlSuffix}`),
                    fetch(`/api/chat/read-state`),
                    fetch(`/api/operativa/activity-log${urlSuffix ? `${urlSuffix}&limit=5` : "?limit=5"}`)
                ]);

                const tasks = await tasksRes.json();
                const events = await eventsRes.json();
                const chats = await chatsRes.json();
                const activity = await logsRes.json();

                setStats({
                    pendingTasks: (tasks.data || []).filter((t: any) => t.status !== 'DONE').length,
                    todayEvents: (events.data || []).length, 
                    unreadChats: chats.total_unread || 0
                });
                setLogs(activity.data || []);
            } catch (e) {
                console.error("Dashboard stats fetch error:", e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [activeCompanyId]);

    const items = [
        {
            title: "Flujo Kanban",
            description: "Gestión de tareas y pipeline operativo.",
            icon: LayoutDashboard,
            href: "/operativa/kanban",
            color: "text-indigo-500",
            bg: "bg-indigo-500/10",
            count: stats.pendingTasks,
            label: "Tareas"
        },
        {
            title: "Calendario",
            description: "Hitos, vencimientos y reuniones.",
            icon: Calendar,
            href: "/operativa/calendar",
            color: "text-[#BC13FE]",
            bg: "bg-[#BC13FE]/10",
            count: stats.todayEvents,
            label: "Hoy"
        },
        {
            title: "Chat Interno",
            description: "Comunicación corporativa y hilos contextuales.",
            icon: MessageSquare,
            href: "/operativa/chat",
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            count: stats.unreadChats,
            label: "Mensajes"
        },
        {
            title: "Inbox Unificado",
            description: "Bandeja de entrada de tareas y alertas.",
            icon: CheckSquare,
            href: "/operativa/tareas",
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            count: stats.pendingTasks,
            label: "Pendientes"
        }
    ];

    return (
        <EnterprisePageTemplate
            title="Centro Operativo"
            description={`Gobernanza y ejecución de ${activeCompany?.name || 'Lyntra OS'} · Operativa Real`}
            breadcrumb={["Operativa"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-slate-500">Carga Operativa</div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                                {loading ? "..." : stats.pendingTasks}
                            </span>
                            <Badge className="bg-emerald-500/10 text-emerald-500 text-[8px] border-none font-black italic">+2%</Badge>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Contexto</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase truncate max-w-[150px]">
                            {activeCompany?.name || 'Holding'}
                        </div>
                    </div>
                </div>
            }
        >
            <div className="flex flex-col space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                
                {/* ── GRID DE ACCESOS DIRECTOS ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {items.map((item, i) => (
                        <Card 
                            key={i}
                            onClick={() => router.push(item.href)}
                            className="p-8 border-slate-200 dark:border-white/5 bg-white dark:bg-black/20 rounded-[2rem] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group relative overflow-hidden flex flex-col justify-between"
                        >
                            <div className="space-y-6">
                                <div className={`p-4 rounded-2xl w-fit ${item.bg} ${item.color}`}>
                                    <item.icon size={28} />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-800 dark:text-white group-hover:text-indigo-500 transition-colors">
                                        {item.title}
                                    </h3>
                                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase leading-relaxed max-w-[180px]">
                                        {item.description}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <span className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white">{item.count}</span>
                                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">{item.label}</span>
                                </div>
                                <div className="p-3 bg-slate-100 dark:bg-white/5 rounded-full group-hover:bg-indigo-500 group-hover:text-white transition-all">
                                    <ArrowRight size={20} />
                                </div>
                            </div>

                            <div className={`absolute -right-8 -bottom-8 ${item.color} opacity-[0.03] scale-[4] rotate-12 pointer-events-none transition-transform group-hover:rotate-0`}>
                                <item.icon size={48} />
                            </div>
                        </Card>
                    ))}
                </div>

                {/* ── SECCIÓN CENTRAL: ACTIVIDAD Y VENCIMIENTOS ── */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    
                    {/* ACTIVIDAD RECIENTE (Fake list for now, ideally linked to logs) */}
                    <div className="xl:col-span-2 p-10 border border-slate-200 dark:border-white/5 bg-card/20 backdrop-blur-3xl rounded-[3rem] space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 dark:text-white flex items-center gap-2">
                                <TrendingUp size={18} className="text-[#BC13FE]" /> Bitácora Operativa
                            </h3>
                            <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-slate-400">Ver Historial</Button>
                        </div>

                        <div className="space-y-4">
                            {logs.length > 0 ? logs.map((log, i) => (
                                <div key={i} className="flex items-center justify-between p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-[10px] font-black text-indigo-500 uppercase">
                                            {log.actor?.full_name?.[0] || 'S'}
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-black uppercase tracking-tighter text-slate-800 dark:text-white">
                                                {log.action.replace(/_/g, ' ')}: <span className="text-indigo-500">{log.details}</span>
                                            </div>
                                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{log.actor?.full_name || 'Sistema'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-[8px] font-bold text-slate-400">
                                        <Clock size={12} /> {formatDistanceToNow(new Date(log.created_at), { locale: es, addSuffix: true })}
                                    </div>
                                </div>
                            )) : (
                                <div className="py-12 text-center text-[10px] font-black uppercase tracking-widest text-slate-400">Sin actividad registrada</div>
                            )}
                        </div>
                    </div>

                    {/* PRÓXIMOS EVENTOS */}
                    <div className="p-10 border border-slate-200 dark:border-white/5 bg-slate-900/40 backdrop-blur-3xl rounded-[3rem] space-y-8 text-white relative overflow-hidden">
                        <div className="flex items-center justify-between relative z-10">
                            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
                                <Calendar size={18} className="text-indigo-400" /> Agenda Próxima
                            </h3>
                        </div>

                        <div className="space-y-6 relative z-10">
                            {[
                                { title: "Cierre Mensual", date: "Mañana", type: "meeting" },
                                { title: "Vencimiento SII", date: "En 3 días", type: "deadline" },
                                { title: "Review Inversores", date: "Próx. Lunes", type: "meeting" }
                            ].map((ev, i) => (
                                <div key={i} className="group cursor-pointer">
                                    <div className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1 group-hover:text-indigo-400 transition-colors">{ev.date}</div>
                                    <div className="flex items-center gap-3">
                                        <div className={`h-2 w-2 rounded-full ${ev.type === 'deadline' ? 'bg-rose-500' : 'bg-indigo-500'}`} />
                                        <div className="text-sm font-black uppercase italic tracking-tighter">{ev.title}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Button className="w-full mt-4 h-14 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest z-10">
                            Ir al Calendario
                        </Button>

                        <div className="absolute -right-20 -bottom-20 scale-[2.5] opacity-20 pointer-events-none">
                            <Calendar size={160} className="text-indigo-500 stroke-[0.5]" />
                        </div>
                    </div>

                </div>

            </div>
        </EnterprisePageTemplate>
    )
}

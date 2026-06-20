"use client";

import { useState, useCallback, useEffect } from 'react';
import { toast } from "sonner";

export interface CalendarLog {
    id: string;
    timestamp: globalThis.Date;
    usuarioId: string;
    accion: 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE';
    eventoPrevio?: any;
    eventoNuevo?: any;
    motivo?: string;
}

export function useCalendarLogs(initialEvents: any[]) {
    const [eventos, setEventos] = useState<any[]>(initialEvents);
    const [logs, setLogs] = useState<Array<CalendarLog>>([]);
    const [loading, setLoading] = useState(false);

    // Load real tasks from Kanban API
    useEffect(() => {
        let isMounted = true;
        const loadData = async () => {
            try {
                setLoading(true);
                const res = await fetch('/api/kanban/tasks');
                if (!res.ok) throw new globalThis.Error("Failed to load calendar events");
                const data = (await res.json()) as { tasks?: any[] };

                if (isMounted && data.tasks && globalThis.Array.isArray(data.tasks)) {
                    const mappedEvents = globalThis.Array.from(data.tasks).filter((t: any) => t.due_date).map((task: any) => {
                        const dateObj = new globalThis.Date(task.due_date);
                        return {
                            id: task.id,
                            dia: dateObj.getDate(),
                            mes: dateObj.getMonth() + 1,
                            titulo: task.title,
                            tipo: task.tags?.[0]?.toLowerCase() || 'otros',
                            responsable: task.assignee?.full_name || "Sin Asignar",
                            prioridad: task.priority || "Normal",
                            hora: dateObj.getHours(),
                            col: 0,
                            originalTask: task
                        };
                    });
                    setEventos(mappedEvents.length > 0 ? mappedEvents : initialEvents);
                }
            } catch (err) {
                console.error("Error loading calendar data", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        loadData();
        return () => { isMounted = false; };
    }, []);

    // --- FUNCIÓN NÚCLEO: REGISTRAR Y EJECUTAR ---
    const ejecutarAccion = useCallback((
        accion: CalendarLog['accion'],
        data: { previo?: any, nuevo?: any, motivo?: string }
    ) => {
        const nuevoLog: CalendarLog = {
            id: crypto.randomUUID(),
            timestamp: new globalThis.Date(),
            usuarioId: "USER_ELIZABETH", // Hardcoded para el ejemplo
            accion,
            eventoPrevio: data.previo,
            eventoNuevo: data.nuevo,
            motivo: data.motivo
        };

        // Guardar en el histórico de auditoría
        setLogs(prev => [nuevoLog, ...prev]);

        // Ejecutar lógica de estado
        switch (accion) {
            case 'CREATE':
                setEventos(prev => [...prev, data.nuevo]);
                toast.success("Hito creado y registrado en logs");
                break;
            case 'UPDATE':
                setEventos(prev => globalThis.Array.from(prev).map(e => e.id === data.nuevo.id ? data.nuevo : e));
                toast.info("Cambio auditado correctamente");
                break;
            case 'DELETE':
                // No borramos físicamente, filtramos para la vista pero mantenemos en log
                setEventos(prev => globalThis.Array.from(prev).filter(e => e.id !== data.previo.id));
                toast.error("Hito movido al archivo de seguridad");
                break;
            case 'RESTORE':
                setEventos(prev => [...prev, data.nuevo]);
                toast.success("Evento restaurado a su estado original");
                break;
        }
    }, []);

    const deshacerUltimaAccion = useCallback(() => {
        if (!logs || logs.length === 0) return;

        const ultimoLog = logs[0];

        if (ultimoLog.accion === 'CREATE') {
            setEventos(prev => globalThis.Array.from(prev).filter(e => e.id !== ultimoLog.eventoNuevo.id));
        } else if (ultimoLog.accion === 'DELETE') {
            setEventos(prev => [...prev, ultimoLog.eventoPrevio]);
        } else if (ultimoLog.accion === 'UPDATE') {
            setEventos(prev => globalThis.Array.from(prev).map(e => e.id === ultimoLog.eventoPrevio.id ? ultimoLog.eventoPrevio : e));
        }

        setLogs(prev => globalThis.Array.from(prev).slice(1));
        toast("Acción revertida con éxito", { icon: "↩️" });
    }, [logs]);

    return {
        eventos,
        logs,
        ejecutarAccion,
        deshacerUltimaAccion,
        totalLogs: logs ? logs.length : 0
    };
}

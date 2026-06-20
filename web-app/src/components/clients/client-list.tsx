'use client'

import React from 'react'
// Corregido: 'Clients' con 't' y unificado en un solo import
import { ClientCard, type Client } from '@/components/clients/client-card'

interface ClientListProps {
    clients: Client[];
}

export function ClientList({ clients }: ClientListProps) {
    // Validación de seguridad para evitar errores de renderizado
    if (!clients || clients.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] opacity-40">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                    Sin registros detectados
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
            {clients.map((client) => (
                <ClientCard key={client.id} client={client} />
            ))}
        </div>
    )
}
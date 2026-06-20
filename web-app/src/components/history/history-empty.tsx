'use client'

import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export function HistoryEmpty() {
    const router = useRouter();

    return (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-6 opacity-60">
            <div className="relative">
                <div className="h-20 w-20 rounded-[2rem] bg-slate-100 dark:bg-white/5 flex items-center justify-center border border-dashed border-slate-300 dark:border-white/10">
                    <MessageSquare className="h-8 w-8 text-slate-800" />
                </div>
            </div>
            <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter italic">Archivo Vacío</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                    No se han encontrado registros en la base de datos de auditoría.
                </p>
            </div>
            <Button
                onClick={() => router.push('/assistant/chat')}
                className="bg-white text-black hover:bg-indigo-500 hover:text-white transition-all rounded-full px-10 h-12 font-black uppercase text-[10px] tracking-widest"
            >
                Iniciar Nueva Consulta
            </Button>
        </div>
    )
}
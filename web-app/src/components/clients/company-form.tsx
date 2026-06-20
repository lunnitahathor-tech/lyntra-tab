'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Building2, Globe, Fingerprint, MapPin, Save } from 'lucide-react'

export function CompanyForm({ onSubmit }: { onSubmit: (data: any) => void }) {
    return (
        <div className="space-y-8 p-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Razón Social */}
                <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Nombre de la Entidad</label>
                    <div className="relative group">
                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-indigo-500" />
                        <Input placeholder="EJ: LYNTRA SOLUTIONS S.L." className="bg-slate-50 dark:bg-white/[0.02] border-slate-300 dark:border-white/10 h-12 pl-12 rounded-xl text-[11px] font-bold" />
                    </div>
                </div>

                {/* CIF/ID Fiscal */}
                <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">ID Fiscal / CIF</label>
                    <div className="relative group">
                        <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-indigo-500" />
                        <Input placeholder="B-00000000" className="bg-slate-50 dark:bg-white/[0.02] border-slate-300 dark:border-white/10 h-12 pl-12 rounded-xl text-[11px] font-bold" />
                    </div>
                </div>

                {/* Sede */}
                <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Sede Principal</label>
                    <div className="relative group">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-indigo-500" />
                        <Input placeholder="CIUDAD, PAÍS" className="bg-slate-50 dark:bg-white/[0.02] border-slate-300 dark:border-white/10 h-12 pl-12 rounded-xl text-[11px] font-bold" />
                    </div>
                </div>

                {/* Tipo de Entidad */}
                <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Arquitectura de Entidad</label>
                    <div className="relative group">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-indigo-500" />
                        <select className="w-full bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 h-12 pl-12 rounded-xl text-[11px] font-bold text-slate-500 dark:text-white/70 appearance-none outline-none focus:border-indigo-500/50">
                            <option>Headquarters (Matriz)</option>
                            <option>Branch (Sucursal)</option>
                            <option>Subsidiary (Subsidiaria)</option>
                        </select>
                    </div>
                </div>
            </div>

            <Button className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.3em] gap-3 shadow-xl shadow-indigo-600/20 transition-all active:scale-[0.98]">
                <Save size={18} /> Consolidar Entidad en el Sistema
            </Button>
        </div>
    )
}
'use client'

import React from 'react'
import { X, Save, UploadCloud, Euro, Tag, Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface ExpenseFormProps {
    onClose: () => void;
}

export function ExpenseForm({ onClose }: ExpenseFormProps) {
    return (
        <div className="bg-card border border-border rounded-[2.5rem] p-8 w-full max-w-xl shadow-sm backdrop-blur-xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-black text-foreground italic uppercase tracking-tighter">Registrar <span className="text-rose-600">Gasto</span></h2>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Entrada manual de flujo de salida</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-muted">
                    <X className="text-muted-foreground" />
                </Button>
            </div>

            <div className="space-y-6">
                {/* Zona de Carga de Factura */}
                <div className="border-2 border-dashed border-border rounded-[2rem] p-8 flex flex-col items-center justify-center bg-muted/20 group hover:border-rose-500/30 transition-all cursor-pointer">
                    <UploadCloud className="h-8 w-8 text-muted-foreground group-hover:text-rose-500 mb-2 transition-colors" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Arrastra tu factura o recibo (OCR)</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-2">Importe Bruto</label>
                        <div className="relative">
                            <Euro className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                            <Input className="bg-muted/40 border-border h-12 pl-12 rounded-2xl font-bold text-foreground" placeholder="0.00" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-2">Fecha Contable</label>
                        <div className="relative">
                            <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="date" className="bg-muted/40 border-border h-12 pl-12 rounded-2xl font-bold text-foreground uppercase text-[10px]" />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-2">Proveedor / Concepto</label>
                    <Input className="bg-muted/40 border-border h-12 rounded-2xl font-bold text-foreground" placeholder="EJ: AMAZON WEB SERVICES" />
                </div>

                <div className="pt-6 flex gap-3">
                    <Button variant="outline" onClick={onClose} className="flex-1 h-14 rounded-2xl border-border font-black uppercase text-[10px] tracking-widest hover:bg-muted">
                        Cancelar
                    </Button>
                    <Button className="flex-1 h-14 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black uppercase text-[10px] tracking-widest shadow-lg shadow-rose-600/10">
                        <Save className="h-4 w-4 mr-2" /> Guardar Registro
                    </Button>
                </div>
            </div>
        </div>
    )
}
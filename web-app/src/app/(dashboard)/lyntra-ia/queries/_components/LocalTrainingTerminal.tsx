"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Database,
    Binary,
    Cpu,
    Activity,
    ShieldCheck,
    RefreshCw,
    HardDrive,
    Search,
    BrainCircuit
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function LocalTrainingTerminal() {
    const [status, setStatus] = useState<'IDLE' | 'SCANNING' | 'TRAINING' | 'SYNCED'>('IDLE');
    const [progress, setProgress] = useState(0);

    const startLocalTraining = async () => {
        setStatus('SCANNING');
        setProgress(10);

        // Phase 1: Scan historical patterns
        await new Promise(r => setTimeout(r, 1500));
        setProgress(40);
        setStatus('TRAINING');

        // Phase 2: Neural weight adjustment
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 95) {
                    clearInterval(interval);
                    setStatus('SYNCED');
                    toast.success("Modelo Local entrenado con patrones históricos.");
                    return 100;
                }
                return prev + 5;
            });
        }, 300);
    };

    return (
        <Card className="p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md rounded-[2.5rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
                <BrainCircuit size={120} className="text-[#00ECFF]" />
            </div>

            <div className="relative z-10 space-y-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white dark:bg-[#00ECFF]/10 rounded-2xl border border-[#00ECFF]/20">
                            <Database size={24} className="text-[#00ECFF]" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Local Knowledge Engine</h3>
                            <p className="text-[9px] text-slate-500 dark:text-white/30 font-black uppercase mt-1 tracking-tighter">Entrenamiento de modelos sobre datos privados</p>
                        </div>
                    </div>
                    {status === 'SYNCED' && (
                        <div className="flex items-center gap-2 px-3 py-1 bg-[#4DFF00]/10 border border-[#4DFF00]/20 rounded-full">
                            <ShieldCheck size={12} className="text-[#4DFF00]" />
                            <span className="text-[8px] font-black text-[#4DFF00] uppercase tracking-widest">Brain Synced</span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatusItem
                        icon={Search}
                        label="Data Ingestion"
                        value="12.4K Transacciones"
                        active={status !== 'IDLE'}
                    />
                    <StatusItem
                        icon={Binary}
                        label="Pattern Recognition"
                        value="Recurring Deposits"
                        active={status === 'TRAINING' || status === 'SYNCED'}
                    />
                    <StatusItem
                        icon={Cpu}
                        label="Compute Mode"
                        value="Edge (Private)"
                        active={status === 'SYNCED'}
                    />
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                        <span className="text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">
                            {status === 'IDLE' ? 'Listo para iniciar aprendizaje' :
                                status === 'SCANNING' ? 'Indexando histórico bancario...' :
                                    status === 'TRAINING' ? 'Ajustando pesos neuronales...' : 'Modelo Optimizado'}
                        </span>
                        <span className="text-[10px] font-black text-[#00ECFF] tabular-nums">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-[#00ECFF] to-[#BC13FE] transition-all duration-300 shadow-sm dark:shadow-[0_0_10px_rgba(0,236,255,0.4)]"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                <div className="flex gap-4">
                    <Button
                        onClick={startLocalTraining}
                        disabled={status === 'SCANNING' || status === 'TRAINING'}
                        className="flex-1 h-14 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:bg-[#00ECFF]/10 hover:border-[#00ECFF]/30 text-white font-black text-[10px] uppercase rounded-2xl transition-all"
                    >
                        {status === 'IDLE' ? (
                            <><RefreshCw className="mr-3" size={16} /> Iniciar Entrenamiento Local</>
                        ) : status === 'SYNCED' ? (
                            <><ShieldCheck className="mr-3 text-[#4DFF00]" size={16} /> Re-entrenar Modelo</>
                        ) : (
                            <><RefreshCw className="mr-3 animate-spin" size={16} /> Procesando...</>
                        )}
                    </Button>
                    <Button variant="ghost" className="h-14 px-6 text-slate-500 dark:text-white/20 hover:text-white rounded-2xl">
                        <HardDrive size={18} />
                    </Button>
                </div>
            </div>
        </Card>
    );
}

function StatusItem({ icon: Icon, label, value, active }: any) {
    return (
        <div className={cn(
            "p-4 rounded-2xl border transition-colors",
            active ? "bg-white/[0.04] border-slate-300 dark:border-white/10" : "bg-white dark:bg-black/20 border-slate-200 dark:border-white/5 opacity-40"
        )}>
            <div className="flex items-center gap-3 mb-2">
                <Icon size={14} className={active ? "text-[#00ECFF]" : "text-white/20"} />
                <span className="text-[8px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">{label}</span>
            </div>
            <p className="text-[10px] font-bold text-slate-800 dark:text-white uppercase">{value}</p>
        </div>
    );
}

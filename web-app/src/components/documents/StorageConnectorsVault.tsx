import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
    Database, ShieldCheck, Activity, Globe, 
    HardDrive, RefreshCw, AlertCircle 
} from 'lucide-react';
import { ExternalStorageProvider, ExternalStorageConnection } from '@/lib/treasury/contracts/documents';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function StorageConnectorsVault({ connections = [] }: { connections?: ExternalStorageConnection[] }) {
    
    const providers: { id: ExternalStorageProvider; label: string; icon: any }[] = [
        { id: 'LOCAL_SUPABASE', label: 'Lyntra Internal Storage', icon: ShieldCheck },
        { id: 'GOOGLE_DRIVE', label: 'Google Drive Enterprise', icon: Globe },
        { id: 'S3', label: 'Amazon S3 / MinIO', icon: Database },
        { id: 'ONEDRIVE', label: 'Microsoft OneDrive', icon: HardDrive },
        { id: 'SHAREPOINT', label: 'SharePoint Online', icon: Database },
        { id: 'DROPBOX', label: 'Dropbox Business', icon: HardDrive },
        { id: 'SFTP', label: 'Secure FTP / Legacy', icon: ShieldCheck },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Activity className="h-5 w-5 text-emerald-400" /> Storage Connectors Health
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">Estado de conexión y gobernanza de archivos remotos</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {providers.map((p) => {
                    const conn = connections.find(c => c.provider === p.id);
                    const isActive = conn?.is_active || p.id === 'LOCAL_SUPABASE';
                    const HealthIcon = p.icon;

                    return (
                        <motion.div 
                            key={p.id}
                            className={cn(
                                "p-5 rounded-3xl bg-white dark:bg-slate-900/60 border transition-all",
                                isActive ? "border-slate-800 hover:border-emerald-500/30" : "border-slate-800/40 opacity-60 grayscale"
                            )}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={cn(
                                    "h-12 w-12 rounded-2xl flex items-center justify-center",
                                    isActive ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-white dark:bg-slate-800 border border-slate-700"
                                )}>
                                    <HealthIcon className={cn("h-6 w-6", isActive ? "text-emerald-400" : "text-slate-500")} />
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className={cn(
                                        "px-2 py-0.5 rounded-full text-[9px] font-bold uppercase",
                                        isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-white dark:bg-slate-800 text-slate-500"
                                    )}>
                                        {isActive ? 'Connected' : 'Disconnected'}
                                    </span>
                                    {isActive && <span className="text-[9px] text-slate-500 font-bold mt-1 uppercase tracking-tighter">Latency: 45ms</span>}
                                </div>
                            </div>

                            <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-1 uppercase tracking-tight">{p.label}</h4>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                                {p.id === 'LOCAL_SUPABASE' ? 'Almacenamiento nativo interno de Lyntra OS.' : `Punto de enlace ${p.label} configurado para la federación documental.`}
                            </p>

                            <div className="mt-4 pt-4 border-t border-white/[0.04] flex items-center justify-between">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Gobernanza API</span>
                                <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px] text-violet-400 hover:text-white hover:bg-violet-500/10">
                                    <RefreshCw className="h-3 w-3 mr-1" /> Re-check
                                </Button>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

'use client';

import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    critical?: boolean;
}

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    critical = false
}: ConfirmModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="bg-white dark:bg-[#0A0A0A]/95 backdrop-blur-3xl border-slate-300 dark:border-white/10 rounded-[2.5rem] max-w-md p-8 overflow-hidden shadow-sm dark:shadow-[0_0_100px_rgba(196,72,250,0.15)]">
                {/* Background Glow */}
                <div className="absolute -top-24 -right-24 h-48 w-48 bg-[#C448FA]/10 blur-[80px] rounded-full pointer-events-none" />

                <DialogHeader className="space-y-6 relative z-10">
                    <div className="flex justify-center">
                        <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="h-20 w-20 rounded-[2rem] bg-[#C448FA]/10 flex items-center justify-center border border-[#C448FA]/20"
                        >
                            {critical ? (
                                <Lock className="h-10 w-10 text-[#C448FA]" />
                            ) : (
                                <AlertTriangle className="h-10 w-10 text-[#C448FA]" />
                            )}
                        </motion.div>
                    </div>

                    <div className="space-y-2 text-center">
                        <DialogTitle className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">
                            {title}
                        </DialogTitle>
                        <DialogDescription className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-[0.2em] leading-relaxed">
                            {description}
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <DialogFooter className="mt-8 flex flex-col sm:flex-row gap-3 relative z-10">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="flex-1 h-12 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 hover:bg-slate-200 dark:bg-white/10 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest"
                    >
                        Abortar Misión
                    </Button>
                    <Button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className="flex-1 h-12 rounded-xl bg-[#C448FA] text-white shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 active:scale-95 transition-all font-black text-[10px] uppercase tracking-widest"
                    >
                        Confirmar Acción
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

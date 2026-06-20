"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lightbulb, ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OnboardingStep {
    title: string;
    description: string;
    target?: string; // CSS selector or ID
}

interface OnboardingTourProps {
    tourId: string; // unique key for localStorage persistence
    steps: OnboardingStep[];
    onComplete?: () => void;
}

/**
 * OnboardingTour — Lightweight guided tour component for Lyntra OS.
 * Shows contextual tips on first visit, with dismiss/complete persistence via localStorage.
 */
export function OnboardingTour({ tourId, steps, onComplete }: OnboardingTourProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const key = `lyntra_tour_${tourId}`;
        const done = localStorage.getItem(key);
        if (!done) {
            // Small delay so the page renders first
            const timer = setTimeout(() => setVisible(true), 1200);
            return () => clearTimeout(timer);
        }
    }, [tourId]);

    const dismiss = () => {
        localStorage.setItem(`lyntra_tour_${tourId}`, 'done');
        setVisible(false);
    };

    const next = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            dismiss();
            onComplete?.();
        }
    };

    const prev = () => {
        if (currentStep > 0) setCurrentStep(p => p - 1);
    };

    const step = steps[currentStep];
    if (!step) return null;

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.35 }}
                    className="fixed bottom-8 right-8 z-[200] max-w-sm"
                >
                    <div
                        className="rounded-3xl border border-purple-500/20 overflow-hidden"
                        style={{
                            background: "linear-gradient(145deg, rgba(42,18,80,0.95) 0%, rgba(15,7,30,0.98) 100%)",
                            backdropFilter: "blur(24px)",
                            boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(150,80,255,0.1) inset",
                        }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 pt-5 pb-2">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                                    <Lightbulb size={14} className="text-purple-400" />
                                </div>
                                <span className="text-[9px] font-black text-purple-400 uppercase tracking-[0.15em]">
                                    Guía Rápida · {currentStep + 1}/{steps.length}
                                </span>
                            </div>
                            <button
                                onClick={dismiss}
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/5 transition-all"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="px-6 py-4">
                            <h4 className="text-sm font-black text-white mb-2 tracking-tight">{step.title}</h4>
                            <p className="text-[11px] text-white/50 leading-relaxed font-medium">{step.description}</p>
                        </div>

                        {/* Navigation */}
                        <div className="flex items-center justify-between px-6 pb-5">
                            <button
                                onClick={dismiss}
                                className="text-[10px] text-white/30 uppercase tracking-widest font-bold hover:text-white/50 transition-colors"
                            >
                                Saltar Tour
                            </button>
                            <div className="flex items-center gap-2">
                                {currentStep > 0 && (
                                    <button
                                        onClick={prev}
                                        className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all"
                                    >
                                        <ChevronLeft size={14} />
                                    </button>
                                )}
                                <button
                                    onClick={next}
                                    className="h-8 px-5 rounded-xl bg-purple-600 text-white text-[10px] font-black uppercase tracking-[0.1em] hover:bg-purple-500 transition-all flex items-center gap-2"
                                >
                                    {currentStep === steps.length - 1 ? 'Finalizar' : 'Siguiente'}
                                    <ChevronRight size={12} />
                                </button>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="h-1 bg-white/5">
                            <div
                                className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-500"
                                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                            />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

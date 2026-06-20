'use client'

import React from 'react'
import { Crown, Globe, MessageSquare, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/lib/utils'

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { language, setLanguage } = useLanguage();

    return (
        <div className="relative min-h-screen w-full bg-white dark:bg-[#05030B] flex flex-col items-center justify-center overflow-hidden font-sans selection:bg-violet-500/30">

            {/* --- LAYER 1: PROTAGONIST POLYGONAL BACKGROUND --- */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                {/* 1. Generative High-Fidelity Wallpaper (Match exact plexi-pattern description) */}
                <div className="absolute inset-0 bg-white dark:bg-[#05030B]" />
                <div 
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.85]"
                    style={{ backgroundImage: 'url("/login-bg.png")' }}
                />
                
                {/* 2. Intense Radial Glows (Amplifiers) */}
                <div className="absolute top-[10%] left-[-5%] w-[600px] h-[600px] bg-violet-900/15 blur-[120px] rounded-full mix-blend-screen" />
                <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] bg-indigo-900/15 blur-[110px] rounded-full mix-blend-screen" />

                {/* 3. High-Fidelity Polygonal Mesh (Subtle Technical Overlay for Depth) */}
                <svg className="absolute inset-0 w-full h-full opacity-[0.12] mix-blend-overlay" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
                    <defs>
                        <radialGradient id="star-glow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                            <stop offset="0%" stopColor="white" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="white" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    
                    <g stroke="white" strokeWidth="0.5" strokeOpacity="0.1" fill="none">
                        <path d="M100,100 L300,50 L450,200 L250,250 Z" />
                        <path d="M1300,100 L1550,150 L1450,350 L1200,300 Z" strokeOpacity="0.15" />
                        <path d="M1450,350 L1600,600 L1350,700 L1200,550 Z" />
                    </g>

                    <circle cx="450" cy="200" r="1.5" fill="white" opacity="0.3" />
                    <circle cx="1200" cy="300" r="2" fill="white" opacity="0.4" />
                    
                    <circle cx="1550" cy="150" r="12" fill="url(#star-glow)" opacity="0.1" />
                </svg>

                {/* 4. Center Clear Zone / Vignette */}
                <div className="absolute inset-0 bg-radial-vignette pointer-events-none" 
                     style={{ background: 'radial-gradient(circle at center, transparent 20%, #05030B 110%)' }} />
            </div>

            {/* --- LAYER 2: REFINED HEADER (Fidelity to Image) --- */}
            <header className="absolute top-0 w-full p-6 md:p-10 flex justify-between items-center z-50">
                {/* Left Branding */}
                <div className="flex items-center gap-3.5 group cursor-default">
                    <div className="relative h-9 w-9 bg-gradient-to-br from-[#E0E0E0] via-[#A0A0A0] to-[#707070] rounded-xl flex items-center justify-center border border-white/20 shadow-lg overflow-hidden">
                        <span className="text-black font-black text-lg italic">L</span>
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent" />
                    </div>
                    <span className="text-lg font-black text-slate-800 dark:text-white italic tracking-tighter uppercase leading-none drop-shadow-md">
                        Lyntra
                    </span>
                </div>

                {/* Right Lang Pill (Exactly as image) */}
                <button
                    onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
                    className="flex items-center gap-2.5 px-4 py-1.5 bg-white dark:bg-black/40 hover:bg-black/60 border border-slate-300 dark:border-white/10 rounded-full backdrop-blur-md transition-all group shadow-2xl"
                >
                    <Globe className="h-3.5 w-3.5 text-slate-500 dark:text-white/40 group-hover:text-violet-400" />
                    <span className="text-[10px] font-black text-slate-700 dark:text-white/50 group-hover:text-white uppercase tracking-widest leading-none">
                        {language === 'es' ? 'ES' : 'EN'}
                    </span>
                </button>
            </header>

            {/* --- MAIN STAGE (Hero + Card) --- */}
            <main className="relative z-10 w-full flex flex-col items-center justify-center min-h-screen pt-4">
                {children}
            </main>

            {/* --- LAYER 5: DISCRETE GLOBAL FOOTER (Fidelity) --- */}
            <footer className="absolute bottom-8 w-full z-20 flex justify-center">
                <p className="text-[9px] font-bold text-white/15 uppercase tracking-[0.4em] text-center drop-shadow-sm">
                    © 2024 LYNTRA OS · ADVANCED FINANCIAL INTELLIGENCE
                </p>
            </footer>
        </div>
    )
}
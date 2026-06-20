import React from 'react';
import { BrainSidebar } from '@/components/brain/BrainSidebar';

export default function BrainLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden bg-white dark:bg-[#000000] border-t border-slate-200 dark:border-white/5 relative text-white">
            {/* Background elements to keep the Corporate Cyberpunk dark UI vibe */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(196,72,250,0.03),transparent_50%)] pointer-events-none" />

            <div className="flex flex-1 w-full h-full relative z-10">
                {children}
            </div>
        </div>
    );
}

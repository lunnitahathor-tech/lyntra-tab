"use client";

import React from "react";
import { Loader2 } from "lucide-react";

export function LoadingSkeleton() {
    return (
        <div className="flex flex-col space-y-4 w-full animate-pulse">
            <div className="h-8 bg-slate-100 dark:bg-white/5 rounded-lg w-1/4" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-2xl" />
                <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-2xl" />
                <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-2xl" />
            </div>
            <div className="h-64 bg-slate-100 dark:bg-white/5 rounded-[2rem] w-full" />
        </div>
    );
}

"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

interface OkStateProps {
    children: React.ReactNode;
}

export function OkState({ children }: OkStateProps) {
    return (
        <div className="animate-in fade-in duration-700 w-full">
            {children}
        </div>
    );
}

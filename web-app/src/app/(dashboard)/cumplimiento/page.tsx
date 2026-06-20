"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ComplianceRedirect() {
    const router = useRouter();

    useEffect(() => {
        router.replace("/fiscalidad-compliance");
    }, [router]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-white dark:bg-black">
            <div className="flex flex-col items-center gap-4">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#FFD700] border-t-transparent" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/40">
                    Redirigiendo a Fiscalidad & Compliance...
                </p>
            </div>
        </div>
    );
}

"use client";

import React from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

interface EnterpriseShellProps {
    children: React.ReactNode;
}

export function EnterpriseShell({ children }: EnterpriseShellProps) {
    return (
        <div data-lyntra="enterprise" className="flex h-screen w-full bg-background text-foreground overflow-x-hidden selection:bg-primary/30 transition-colors duration-500">
            <Sidebar />

            <div className="flex-1 flex flex-col min-w-0">
                <Topbar />

                <main className="flex-1 overflow-y-auto no-scrollbar relative">
                    {/* Page Content */}
                    <div className="min-h-full">
                        {children}
                    </div>

                    {/* Global Background Layer */}
                    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full" />
                        <div className="absolute bottom-[-5%] left-[-5%] w-[30%] h-[30%] bg-primary/3 blur-[100px] rounded-full" />
                    </div>
                </main>
            </div>
        </div>
    );
}

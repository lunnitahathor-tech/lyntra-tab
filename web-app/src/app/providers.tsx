"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { AssistantProvider } from "@/contexts/AssistantContext";
import { CompanyProvider } from "@/contexts/CompanyContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { UserProvider } from "@/contexts/UserContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute="class"
                defaultTheme="dark"
                enableSystem={false}
            >
                <AuthProvider>
                    {/* 2. Envolvemos todo con LanguageProvider */}
                    <LanguageProvider>
                        <ToastProvider>
                            <UserProvider>
                                <CompanyProvider>
                                    <AssistantProvider>
                                        {children}
                                    </AssistantProvider>
                                </CompanyProvider>
                            </UserProvider>
                        </ToastProvider>
                    </LanguageProvider>
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}
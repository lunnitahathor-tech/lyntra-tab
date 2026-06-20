import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prismaAdmin } from "@/lib/db";
import { Activity, ShieldCheck, Zap } from "lucide-react";

import { MasterHeroStats } from "@/components/dashboard/master-hero-stats";
import { NeuralActivityFeed } from "@/components/dashboard/neural-activity-feed";
import { TreasuryOverviewChart } from "@/components/dashboard/treasury-overview-chart";
import { EntityStatusGrid } from "@/components/dashboard/entity-status-grid";

type CompanyWithCounts = {
    id: string;
    _count?: {
        kanban_boards?: number;
        memberships?: number;
        kanban_cards?: number;
        business_entities?: number;
    };
} & Record<string, unknown>;

type UserMembership = {
    role?: string | null;
} | null;

import { GovernmentService } from "@/lib/government.service";
import { createClient as createSupabaseSSR } from "@/lib/supabase/server";

async function getDashboardMasterData() {
    const supabase = await createSupabaseSSR();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    // Fallback for DEV
    let email = authUser?.email || null;
    if (!email && process.env.NODE_ENV !== "production") {
        email = "lunnitahathor@gmail.com"; // Default dev admin
    }

    if (!email) {
        console.warn("[GobiernoMaestros] No authenticated user found, redirecting to login.");
        redirect("/auth/login");
    }

    const cookieStore = await cookies();
    let companyId = cookieStore.get("company_id")?.value ?? null;

    // Try to recover companyId if missing but email exists
    if (!companyId || companyId === "all") {
        const userWithCompanies = await prismaAdmin.user.findFirst({
            where: { email },
            include: {
                memberships: {
                    take: 1
                }
            }
        });

        const firstCompany = userWithCompanies?.memberships?.[0]?.company_id;
        if (firstCompany) {
            companyId = firstCompany;
        } else {
            return {
                companyId: null,
                company: null,
                userMembership: null,
            };
        }
    }

    const [company, userMembership] = await Promise.all([
        GovernmentService.getCompanyOverview(companyId),
        (prismaAdmin as any).membership.findFirst({
            where: {
                company_id: companyId,
                user: { email },
            },
            select: { role: true },
        }) as Promise<UserMembership>,
    ]);

    return {
        companyId,
        company,
        userMembership,
    };
}


/**
 * GOBIERNO Y MAESTROS · DASHBOARD MASTER
 * Sincronizado con Schema v16.1.4
 */
export default async function GobiernoMaestrosPage() {
    const { companyId, company, userMembership } = await getDashboardMasterData();

    if (!company) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 rounded-[2.5rem] border border-rose-500/10 bg-rose-500/5">
                <Zap className="h-6 w-6 animate-pulse text-rose-500" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
                    Nodo no sincronizado
                </p>
            </div>
        );
    }

    const isAdmin =
        userMembership?.role === "admin" ||
        userMembership?.role === "owner";

    return (
        <div className="relative flex min-h-full flex-col overflow-hidden">
            <div className="pointer-events-none absolute left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-indigo-500/5 blur-[120px]" />

            <main className="relative z-10 flex-1">
                <div className="mx-auto max-w-[1600px] space-y-8 pb-8">
                    <Suspense
                        fallback={
                            <div className="h-32 w-full animate-pulse rounded-[2.5rem] bg-slate-100 dark:bg-white/5" />
                        }
                    >
                        <MasterHeroStats
                            companyData={company as any}
                            isAdmin={isAdmin}
                        />
                    </Suspense>

                    <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
                        <div className="space-y-8 xl:col-span-2">
                            <Suspense
                                fallback={
                                    <div className="h-96 w-full animate-pulse rounded-[3rem] bg-slate-100 dark:bg-white/5" />
                                }
                            >
                                <TreasuryOverviewChart companyId={companyId} />
                            </Suspense>

                            <div className="rounded-[3rem] border border-border bg-card p-8 backdrop-blur-xl">
                                <EntityStatusGrid companyId={companyId} />
                            </div>
                        </div>

                        <aside className="xl:col-span-1">
                            <div className="relative h-full rounded-[3.5rem] border border-border bg-card p-8 shadow-2xl backdrop-blur-md">
                                <div className="mb-8 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Activity size={16} className="text-indigo-500" />
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-800 dark:text-white">
                                            Neural Activity
                                        </h3>
                                    </div>

                                    <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500 shadow-sm dark:shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                </div>

                                <NeuralActivityFeed companyId={companyId} />
                            </div>
                        </aside>
                    </div>
                </div>
            </main>

            <footer className="z-10 mt-8 flex h-10 items-center justify-between border-t border-border bg-background/80 px-2 backdrop-blur-xl md:px-4">
                <div className="flex items-center gap-4 md:gap-6">
                    <ShieldCheck size={12} className="text-emerald-500" />
                    <span className="text-[9px] font-black uppercase tracking-widest italic text-slate-500 opacity-60">
                        Lyntra OS v16.1.4 · Stable Node
                    </span>
                </div>

                <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-700">
                    ID: {company.id.slice(0, 12)}
                </div>
            </footer>
        </div>
    );
}

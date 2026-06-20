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
        eth_kanban_boards?: number;
        eth_user_companies?: number;
        eth_kanban_tasks?: number;
    };
} & Record<string, unknown>;

type UserMembership = {
    role_in_co?: string | null;
} | null;
import { GovernmentService } from "@/lib/government.service";

async function getDashboardMasterData() {
    const cookieStore = await cookies();
    const companyId = cookieStore.get("company_id")?.value ?? null;
    const email = cookieStore.get("session_email")?.value ?? null;

    const [company, userMembership] = await Promise.all([
        companyId ? GovernmentService.getCompanyOverview(companyId) : Promise.resolve(null),
        (email && companyId) ? (prismaAdmin as any).eth_user_companies.findFirst({
            where: {
                company_id: companyId,
                eth_users: { email },
            },
            select: { role_in_co: true },
        }) as Promise<UserMembership> : Promise.resolve(null),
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
            <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 rounded-[2.5rem] border border-danger/20 bg-danger/5">
                <Zap className="h-6 w-6 animate-pulse text-danger" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">
                    Nodo no sincronizado
                </p>
            </div>
        );
    }

    const isAdmin =
        userMembership?.role_in_co === "admin" ||
        userMembership?.role_in_co === "owner";

    return (
        <div className="relative flex min-h-full flex-col overflow-hidden">
            <div className="pointer-events-none absolute left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-indigo-500/5 blur-[120px]" />

            <main className="relative z-10 flex-1">
                <div className="mx-auto max-w-[1600px] space-y-8 pb-8">
                    <Suspense
                        fallback={
                            <div className="h-32 w-full animate-pulse rounded-[2.5rem] bg-muted/50" />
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
                                    <div className="h-96 w-full animate-pulse rounded-[3rem] bg-muted/50" />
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
                                        <Activity size={16} className="text-accent" />
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground">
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
                    <span className="text-[9px] font-black uppercase tracking-widest italic text-muted-foreground opacity-60">
                        Lyntra OS v16.1.4 · Stable Node
                    </span>
                </div>

                <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    ID: {company.id.slice(0, 12)}
                </div>
            </footer>
        </div>
    );
}

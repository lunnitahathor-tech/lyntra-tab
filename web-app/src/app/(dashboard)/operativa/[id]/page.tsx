import { prismaAdmin } from "@/lib/db";
import { notFound } from "next/navigation";
import { ProjectDashboard } from "@/components/projects/project-dashboard";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: PageProps) {
    const { id } = await params;

    const project = await prismaAdmin.project.findUnique({
        where: { id },
        include: {
            costs: {
                orderBy: { date: "desc" }
            }
        }
    });

    if (!project) {
        notFound();
    }

    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-950 font-sans">
            {/* Back Header */}
            <div className="px-10 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4">
                <Link href="/projects">
                    <Button variant="ghost" size="sm" className="gap-2 font-bold text-slate-500 hover:text-indigo-600 rounded-xl">
                        <ChevronLeft className="h-4 w-4" />
                        Volver a Proyectos
                    </Button>
                </Link>
                <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Detalle Operativo</span>
            </div>

            <main className="flex-1 overflow-auto p-10 custom-scrollbar">
                <ProjectDashboard project={JSON.parse(JSON.stringify(project))} />
            </main>

        </div>
    );
}

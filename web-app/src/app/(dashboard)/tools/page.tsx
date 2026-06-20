'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Link as LinkIcon, Webhook, Bot, ArrowRight, Activity } from "lucide-react"
import Link from "next/link"
import { useLanguage } from '@/contexts/LanguageContext'

export default function ToolsPage() {
    const { t } = useLanguage()

    const tools = [
        {
            title: t.tools.connectorsTitle,
            description: t.tools.connectorsDesc,
            icon: LinkIcon,
            href: "/tools/connectors",
            color: "text-blue-500",
            bgColor: "bg-blue-50 dark:bg-blue-900/20"
        },
        {
            title: t.tools.webhooksTitle,
            description: t.tools.webhooksDesc,
            icon: Webhook,
            href: "/tools/webhooks",
            color: "text-purple-500",
            bgColor: "bg-purple-50 dark:bg-purple-900/20"
        },
        {
            title: t.tools.assistantsTitle,
            description: t.tools.assistantsDesc,
            icon: Bot,
            href: "/tools/assistants",
            color: "text-emerald-500",
            bgColor: "bg-emerald-50 dark:bg-emerald-900/20"
        },
        {
            title: t.tools.logsTitle,
            description: t.tools.logsDesc,
            icon: Activity,
            href: "/tools/logs",
            color: "text-orange-500",
            bgColor: "bg-orange-50 dark:bg-orange-900/20"
        }
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{t.nav.tools}</h1>
                <p className="text-muted-foreground">
                    {t.tools.connectorsDesc}
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => (
                    <Link key={tool.href} href={tool.href}>
                        <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                            <CardHeader>
                                <div className={`w-12 h-12 rounded-lg ${tool.bgColor} flex items-center justify-center mb-4`}>
                                    <tool.icon className={`h-6 w-6 ${tool.color}`} />
                                </div>
                                <CardTitle>{tool.title}</CardTitle>
                                <CardDescription>{tool.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-400">
                                    Configure
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}

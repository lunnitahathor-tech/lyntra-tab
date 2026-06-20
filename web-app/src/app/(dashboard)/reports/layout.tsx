'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { BarChart3, PieChart, FileText } from 'lucide-react'

export default function ReportsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { t } = useLanguage()
    const pathname = usePathname()

    const tabs = [
        {
            name: 'Cash Flow Forecast',
            href: '/reports/cashflow',
            icon: BarChart3
        },
        // Placeholders for future reports
        {
            name: 'Expenses Analysis',
            href: '/reports/expenses',
            icon: PieChart
        },
        {
            name: 'Bank Reconciliation',
            href: '/reports/reconciliation',
            icon: FileText
        }
    ]

    return (
        <div className="space-y-6">
            <div className="border-b">
                <div className="flex h-12 items-center px-4 gap-6 overflow-x-auto">
                    {tabs.map((tab) => {
                        const isActive = pathname === tab.href
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className={cn(
                                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary whitespace-nowrap h-full border-b-2 px-2",
                                    isActive
                                        ? "border-primary text-primary"
                                        : "border-transparent text-muted-foreground"
                                )}
                            >
                                <tab.icon className="h-4 w-4" />
                                {tab.name}
                            </Link>
                        )
                    })}
                </div>
            </div>
            <div className="p-4">
                {children}
            </div>
        </div>
    )
}

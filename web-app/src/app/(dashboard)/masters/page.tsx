'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Building, Landmark, CreditCard, ArrowRight, Tag, Hash } from "lucide-react"
import Link from "next/link"
import { useLanguage } from '@/contexts/LanguageContext'

export default function MastersPage() {
    const { t } = useLanguage()

    const masterItems = [
        {
            title: t.masters.groupsTitle,
            description: t.masters.groupsDesc,
            href: '/masters/groups',
            icon: Building2,
            color: 'text-blue-500'
        },
        {
            title: t.masters.companiesTitle,
            description: t.masters.companiesDesc,
            href: '/masters/companies',
            icon: Building,
            color: 'text-indigo-500'
        },
        {
            title: t.masters.accountsTitle,
            description: t.masters.accountsDesc,
            href: '/masters/bank-accounts',
            icon: Landmark,
            color: 'text-emerald-500'
        },
        {
            title: t.masters.categoriesTitle,
            description: t.masters.categoriesDesc,
            href: '/masters/categories',
            icon: Tag,
            color: 'text-orange-500'
        },
        {
            title: t.masters.tagsTitle,
            description: t.masters.tagsDesc,
            href: '/masters/tags',
            icon: Hash,
            color: 'text-pink-500'
        }
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{t.nav.masters}</h1>
                <p className="text-muted-foreground">
                    Manage your master data and configuration.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {masterItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                        <Card className="hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer h-full">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <item.icon className={`h-8 w-8 ${item.color}`} />
                                    <ArrowRight className="h-4 w-4 text-slate-400" />
                                </div>
                                <CardTitle className="mt-4">{item.title}</CardTitle>
                                <CardDescription>
                                    {item.description}
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Settings, Users, Shield } from 'lucide-react'

const settingsNav = [
    { name: 'General', href: '/settings', icon: Settings },
    { name: 'Users', href: '/settings/users', icon: Users },
    { name: 'Roles & Permissions', href: '/settings/roles', icon: Shield },
]

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    return (
        <div className="space-y-6">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Settings</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">
                    Manage your account settings and preferences.
                </p>
            </div>

            <div className="flex flex-col lg:flex-row lg:space-x-8">
                <aside className="lg:w-1/5">
                    <nav className="flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1">
                        {settingsNav.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                                        isActive
                                            ? "bg-accent text-accent-foreground"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                                    )}
                                >
                                    <item.icon className="mr-3 h-4 w-4" />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </nav>
                </aside>
                <div className="flex-1 lg:max-w-2xl">
                    {children}
                </div>
            </div>
        </div>
    )
}

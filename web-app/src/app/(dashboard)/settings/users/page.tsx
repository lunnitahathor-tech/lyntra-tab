'use client'

import { useEffect, useState } from 'react'
import { useTenantSupabase } from '@/hooks/useTenantSupabase'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, X } from "lucide-react"
import { User, Role, Company, BusinessGroup } from "@/types"
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { useAuth } from '@/contexts/AuthContext'

type UserWithDetails = User & {
    roles?: Role[]
    companies?: Company[]
    groups?: BusinessGroup[]
}

export default function UsersPage() {
    const { t, language } = useLanguage()
    const { toast } = useToast()
    const { user: authUser } = useAuth()
    const { supabase, loading: tenantLoading } = useTenantSupabase()

    useEffect(() => {
        const checkDbSession = async () => {
            if (!supabase) return
            const { data } = await supabase.auth.getUser()
            if (!data.user) {
                console.warn("Database session missing - RLS will block writes.")
            }
        }
        checkDbSession()
    }, [supabase])



    const [users, setUsers] = useState<UserWithDetails[]>([])
    const [roles, setRoles] = useState<Role[]>([])
    const [companies, setCompanies] = useState<Company[]>([])
    const [groups, setGroups] = useState<BusinessGroup[]>([])
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [currentUser, setCurrentUser] = useState<Partial<UserWithDetails>>({})

    const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])
    const [selectedCompanyIds, setSelectedCompanyIds] = useState<string[]>([])
    const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([])

    useEffect(() => {
        if (authUser) fetchData()
    }, [authUser, language])

    async function fetchData() {
        if (!supabase) return
        setLoading(true)
        try {
            // Fetch users
            const { data: usersData } = await supabase.from('eth_users').select('*').order('created_at', { ascending: false })

            // Fetch roles
            const { data: rolesData } = await supabase.from('eth_roles').select('*')
            if (rolesData) setRoles(rolesData as any)

            // Fetch companies
            const { data: companiesData } = await supabase.from('eth_companies').select('*').order('name')
            if (companiesData) setCompanies(companiesData as any)

            // Fetch groups
            const { data: groupsData } = await supabase.from('eth_business_groups').select('*').order('name')
            if (groupsData) setGroups(groupsData as any)

            // Fetch relations via RPC to bypass auth issues
            let userRolesData: any[] = []
            let userCompaniesData: any[] = []
            let userGroupsData: any[] = []

            if (authUser?.id) {
                const { data: rData } = await supabase.rpc('admin_get_all_user_roles', { p_admin_id: authUser.id })
                if (rData) userRolesData = rData

                const { data: cData } = await supabase.rpc('admin_get_all_user_companies', { p_admin_id: authUser.id })
                if (cData) userCompaniesData = cData

                const { data: gData } = await supabase.rpc('admin_get_all_user_groups', { p_admin_id: authUser.id })
                if (gData) userGroupsData = gData
            } else {
                const { data: r } = await supabase.from('eth_user_roles').select('user_id, role_id')
                if (r) userRolesData = r
                const { data: c } = await supabase.from('eth_user_companies').select('user_id, company_id')
                if (c) userCompaniesData = c
                const { data: g } = await supabase.from('eth_user_groups').select('user_id, group_id')
                if (g) userGroupsData = g
            }

            if (usersData) {
                const usersWithDetails = usersData.map((u: any) => {
                    // Roles
                    const userRoleIds = userRolesData
                        ? userRolesData.filter((ur: any) => ur.user_id === u.id).map((ur: any) => ur.role_id)
                        : []
                    const userRoles = rolesData
                        ? rolesData.filter((r: any) => userRoleIds.includes(r.id))
                        : []

                    // Companies
                    const userCompanyIds = userCompaniesData
                        ? userCompaniesData.filter((uc: any) => uc.user_id === u.id).map((uc: any) => uc.company_id)
                        : []
                    const userCompanies = companiesData
                        ? companiesData.filter((c: any) => userCompanyIds.includes(c.id))
                        : []

                    // Groups
                    const userGroupIds = userGroupsData
                        ? userGroupsData.filter((ug: any) => ug.user_id === u.id).map((ug: any) => ug.group_id)
                        : []
                    const userGroups = groupsData
                        ? groupsData.filter((g: any) => userGroupIds.includes(g.id))
                        : []

                    return { ...u, roles: userRoles, companies: userCompanies, groups: userGroups }
                })
                setUsers(usersWithDetails)
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    function handleAddNew() {
        setCurrentUser({
            is_active: true,
            preferred_language: 'es',
            theme_preference: 'system'
        })
        setSelectedRoleIds([])
        setSelectedCompanyIds([])
        setSelectedGroupIds([])
        setIsEditing(true)
    }

    function handleEdit(user: UserWithDetails) {
        setCurrentUser(user)
        setSelectedRoleIds(user.roles?.map(r => r.id) || [])
        setSelectedCompanyIds(user.companies?.map(c => c.id) || [])
        setSelectedGroupIds(user.groups?.map(g => g.id) || [])
        setIsEditing(true)
        // Scroll to form after a short delay to ensure UI checks isEditing
        setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }, 100)
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        if (!currentUser.email || !supabase) return

        try {
            let userId = currentUser.id

            if (userId) {
                // Update User
                const { error } = await supabase
                    .from('eth_users')
                    .update({
                        full_name: currentUser.full_name,
                        email: currentUser.email,
                        is_active: currentUser.is_active,
                        preferred_language: currentUser.preferred_language
                    })
                    .eq('id', userId)
                if (error) throw error
            } else {
                // Create User
                userId = crypto.randomUUID()
                const { error } = await supabase
                    .from('eth_users')
                    .insert([{
                        id: userId,
                        full_name: currentUser.full_name,
                        email: currentUser.email,
                        is_active: currentUser.is_active,
                        preferred_language: currentUser.preferred_language,
                        theme_preference: currentUser.theme_preference || 'system'
                    }])
                if (error) throw error
            }

            // Secure Update via RPC 
            if (!authUser?.id) throw new Error('Authentication required')

            const { error: rpcError } = await supabase.rpc('admin_manage_user_full', {
                p_admin_id: authUser.id,
                p_target_user_id: userId,
                p_company_ids: selectedCompanyIds,
                p_group_ids: selectedGroupIds,
                p_role_ids: selectedRoleIds
            })
            if (rpcError) throw rpcError

            setIsEditing(false)
            fetchData()
            toast(t.common.saved, 'success')
        } catch (error: any) {
            console.error('Error saving user:', error)

            let errMsg = error.message
            if (errMsg.includes('row-level security policy') || error.code === '42501') {
                const { data: { user } } = await supabase.auth.getUser()
                const currentId = user?.id || 'unknown'
                errMsg = t.common.assignPermissionError + ` (ID: ${currentId})`
            }

            toast(t.common.error + ': ' + errMsg, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete) || !supabase) return

        const { error } = await supabase.from('eth_users').delete().eq('id', id)
        if (error) {
            console.error('Error deleting user:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } else {
            toast(t.common.deleted, 'success')
            fetchData()
        }
    }

    const toggleSelection = (id: string, current: string[], setter: (val: string[]) => void) => {
        if (current.includes(id)) {
            setter(current.filter(i => i !== id))
        } else {
            setter([...current, id])
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-medium">{t.settings.usersTitle}</h2>
                    <p className="text-sm text-slate-500">{t.settings.usersDesc}</p>
                </div>
                <Button onClick={handleAddNew}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.settings.addUser}
                </Button>
            </div>

            {isEditing && (
                <Card className="mb-6 border-border">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle>{currentUser.id ? t.settings.editUser : t.settings.addUser}</CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label required>{t.settings.fullName}</Label>
                                    <Input
                                        value={currentUser.full_name || ''}
                                        onChange={e => setCurrentUser({ ...currentUser, full_name: e.target.value })}
                                        required
                                        placeholder={t.placeholders.fullName}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label required>{t.settings.email}</Label>
                                    <Input
                                        type="email"
                                        value={currentUser.email || ''}
                                        onChange={e => setCurrentUser({ ...currentUser, email: e.target.value })}
                                        required
                                        placeholder={t.placeholders.email}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>{t.settings.language}</Label>
                                    <select
                                        className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        value={currentUser.preferred_language}
                                        onChange={e => setCurrentUser({ ...currentUser, preferred_language: e.target.value })}
                                    >
                                        <option value="es">Español</option>
                                        <option value="en">English</option>
                                    </select>
                                </div>
                                <div className="space-y-2 flex items-end pb-2">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="h-4 w-4 rounded border-input"
                                            checked={currentUser.is_active}
                                            onChange={e => setCurrentUser({ ...currentUser, is_active: e.target.checked })}
                                        />
                                        <span className="text-sm font-medium">{t.settings.activeUser}</span>
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>{t.settings.roles}</Label>
                                <div className="flex flex-wrap gap-2">
                                    {roles.map(role => (
                                        <div
                                            key={role.id}
                                            onClick={() => toggleSelection(role.id, selectedRoleIds, setSelectedRoleIds)}
                                            className={`cursor-pointer px-3 py-1 rounded-full text-xs font-medium border transition-colors ${selectedRoleIds.includes(role.id)
                                                ? 'bg-primary/10 text-primary border-primary/20'
                                                : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                                                }`}
                                        >
                                            {role.name}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>{t.settings.assignedCompanies}</Label>
                                <div className="flex flex-wrap gap-2">
                                    {companies.map(company => (
                                        <div
                                            key={company.id}
                                            onClick={() => toggleSelection(company.id, selectedCompanyIds, setSelectedCompanyIds)}
                                            className={`cursor-pointer px-3 py-1 rounded-full text-xs font-medium border transition-colors ${selectedCompanyIds.includes(company.id)
                                                ? 'bg-primary/10 text-primary border-primary/20'
                                                : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                                                }`}
                                        >
                                            {company.name}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>{t.settings.assignedGroups}</Label>
                                <div className="flex flex-wrap gap-2">
                                    {groups.map(group => (
                                        <div
                                            key={group.id}
                                            onClick={() => toggleSelection(group.id, selectedGroupIds, setSelectedGroupIds)}
                                            className={`cursor-pointer px-3 py-1 rounded-full text-xs font-medium border transition-colors ${selectedGroupIds.includes(group.id)
                                                ? 'bg-primary/10 text-primary border-primary/20'
                                                : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                                                }`}
                                        >
                                            {group.name}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end space-x-2">
                                <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>{t.common.cancel}</Button>
                                <Button type="submit">{t.settings.saveUser}</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="rounded-md border border-border overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-muted text-muted-foreground">
                        <tr>
                            <th className="px-4 py-3 font-medium">{t.settings.fullName}</th>
                            <th className="px-4 py-3 font-medium">{t.settings.roles}</th>
                            <th className="px-4 py-3 font-medium">{t.settings.assignedCompanies}</th>
                            <th className="px-4 py-3 font-medium">{t.masters.status}</th>
                            <th className="px-4 py-3 font-medium text-right">{t.common.actions}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                        {loading ? (
                            <tr><td colSpan={5} className="p-4 text-center">{t.common.loading}</td></tr>
                        ) : users.map(user => (
                            <tr key={user.id} className="hover:bg-muted/50">
                                <td className="px-4 py-3 font-medium">
                                    <div>{user.full_name}</div>
                                    <div className="text-xs text-slate-500">{user.email}</div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap gap-1">
                                        {user.roles?.map(role => (
                                            <span key={role.id} className="inline-flex items-center rounded-sm bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                                {role.name}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap gap-1">
                                        {user.companies?.map(company => (
                                            <span key={company.id} className="inline-flex items-center rounded-sm bg-emerald-50 px-1.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-700/10">
                                                {company.name}
                                            </span>
                                        ))}
                                        {user.groups?.map(group => (
                                            <span key={group.id} className="inline-flex items-center rounded-sm bg-purple-50 px-1.5 py-0.5 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10">
                                                {group.name} (G)
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <Badge variant={user.is_active ? 'default' : 'secondary'} className={user.is_active ? 'bg-emerald-500' : ''}>
                                        {user.is_active ? t.common.active : t.common.inactive}
                                    </Badge>
                                </td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(user)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDelete(user.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

'use client'

import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Plus, Pencil, Trash2, X } from "lucide-react"
import { Role } from "@/types"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { PERMISSIONS, PERMISSION_GROUPS } from '@/lib/permissions'

export default function RolesPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const [roles, setRoles] = useState<Role[]>([])
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [currentRole, setCurrentRole] = useState<Partial<Role>>({})

    useEffect(() => {
        fetchRoles()
    }, [])

    async function fetchRoles() {
        setLoading(true)
        const { data } = await lyntraSupabase.from('eth_roles').select('*').order('created_at', { ascending: false })
        if (data) setRoles(data as any)
        setLoading(false)
    }

    function handleAddNew() {
        setCurrentRole({
            permissions: {}
        })
        setIsEditing(true)
    }

    function handleEdit(role: Role) {
        // Create a deep copy to ensure we don't modify the original reference
        // and ensure permissions is an object
        setCurrentRole({
            ...role,
            permissions: role.permissions || {}
        })
        setIsEditing(true)
    }

    function handlePermissionChange(permission: string, checked: boolean) {
        setCurrentRole(prev => {
            const currentPermissions = prev.permissions || {}
            return {
                ...prev,
                permissions: {
                    ...currentPermissions,
                    [permission]: checked
                }
            }
        })
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        if (!currentRole.name) return

        try {
            let savedRole: Role | null = null;

            if (currentRole.id) {
                // Update
                const { data, error } = await lyntraSupabase
                    .from('eth_roles')
                    .update({
                        name: currentRole.name,
                        description: currentRole.description,
                        permissions: currentRole.permissions
                    })
                    .eq('id', currentRole.id)
                    .select()

                if (error) throw error
                if (data) savedRole = data[0] as unknown as Role
            } else {
                // Create
                const { data, error } = await lyntraSupabase
                    .from('eth_roles')
                    .insert([{
                        name: currentRole.name,
                        description: currentRole.description,
                        permissions: currentRole.permissions || {}
                    }])
                    .select()

                if (error) throw error
                if (data) savedRole = data[0] as unknown as Role
            }

            // Update local state immediately to reflect changes without refresh
            if (savedRole) {
                setRoles(prev => {
                    const exists = prev.some(r => r.id === savedRole!.id)
                    if (exists) {
                        return prev.map(r => r.id === savedRole!.id ? savedRole! : r)
                    } else {
                        return [savedRole!, ...prev]
                    }
                })
            }

            setIsEditing(false)
            // Fetch partially as backup, but we already have the data
            // await fetchRoles() 

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
        } catch (error: any) {
            console.error('Error saving role:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        const { error } = await lyntraSupabase.from('eth_roles').delete().eq('id', id)
        if (error) {
            console.error('Error deleting role:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } else {
            toast(t.common.deleted, 'success')
            fetchRoles()
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-medium">{t.common.rolesTitle}</h2>
                    <p className="text-sm text-slate-500">{t.common.rolesDesc}</p>
                </div>
                <Button onClick={handleAddNew}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.settings.addRole}
                </Button>
            </div>

            {isEditing && (
                <Card className="mb-6 border-border">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle>{currentRole.id ? t.settings.editRole : t.settings.addRole}</CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">{t.common.roleName}</label>
                                <Input
                                    value={currentRole.name || ''}
                                    onChange={e => setCurrentRole({ ...currentRole, name: e.target.value })}
                                    required
                                    placeholder="e.g. Auditor"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">{t.masters.description}</label>
                                <Input
                                    value={currentRole.description || ''}
                                    onChange={e => setCurrentRole({ ...currentRole, description: e.target.value })}
                                    placeholder={t.placeholders.description}
                                />
                            </div>
                            <div className="space-y-4">
                                <label className="text-sm font-medium">{t.common.permissions}</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border p-4 rounded-md">
                                    {Object.entries(PERMISSION_GROUPS).map(([group, perms]) => (
                                        <div key={group}>
                                            <h4 className="font-semibold mb-2 text-sm text-primary">{group}</h4>
                                            <div className="space-y-2">
                                                {perms.map(perm => (
                                                    <div key={perm} className="flex items-center space-x-2">
                                                        <Checkbox
                                                            id={perm}
                                                            checked={currentRole.permissions?.[perm] || false}
                                                            onCheckedChange={(checked) => handlePermissionChange(perm, checked as boolean)}
                                                        />
                                                        <Label htmlFor={perm} className="text-sm font-normal cursor-pointer">
                                                            {perm.replace(/_/g, ' ')}
                                                        </Label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex justify-end space-x-2">
                                <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>{t.common.cancel}</Button>
                                <Button type="submit">{t.settings.saveRole}</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loading ? (
                    <p>{t.common.loading}</p>
                ) : roles.map(role => (
                    <Card key={role.id}>
                        <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base">{role.name}</CardTitle>
                                <div className="flex space-x-1">
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(role)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDelete(role.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-500 mb-3">{role.description || '-'}</p>
                            <div className="text-xs text-muted-foreground">
                                {Object.keys(role.permissions || {}).filter(k => role.permissions[k]).length} permissions granted
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}

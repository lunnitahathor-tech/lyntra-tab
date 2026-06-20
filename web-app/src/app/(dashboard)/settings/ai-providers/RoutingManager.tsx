'use client'

import { useState, useEffect } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from '@/components/ui/label'
import { Switch } from "@/components/ui/switch"
import { Plus, Pencil, Trash2, CheckCircle2, XCircle } from "lucide-react"

const MODELS_BY_PROVIDER: Record<string, string[]> = {
    'OPENAI': ['gpt-5.1', 'gpt-5', 'gpt-4.1', 'gpt-4o', 'gpt-4o-mini', 'o3', 'o3-mini', 'o4-mini'],
    'GEMINI': ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-pro'],
    'ANTHROPIC': ['claude-3-5-sonnet-20240620', 'claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
    'GROQ': [
        'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
        'qwen/qwen3-32b'
    ],
    'LOCAL': ['llama3', 'mistral', 'custom']
}

export function RoutingManager() {
    return (
        <Tabs defaultValue="schemas" className="w-full">
            <TabsList className="mb-4">
                <TabsTrigger value="schemas">Model Schemas</TabsTrigger>
                <TabsTrigger value="types">Document Types</TabsTrigger>
                <TabsTrigger value="formats">Document Formats</TabsTrigger>
            </TabsList>

            <TabsContent value="schemas">
                <ModelSchemasManager />
            </TabsContent>
            <TabsContent value="types">
                <DocumentTypesManager />
            </TabsContent>
            <TabsContent value="formats">
                <DocumentFormatsManager />
            </TabsContent>
        </Tabs>
    )
}


function DocumentTypesManager() {
    const [types, setTypes] = useState<any[]>([])
    const [isOpen, setIsOpen] = useState(false)
    const [editing, setEditing] = useState<any>(null)
    const [loadTrigger, setLoadTrigger] = useState(0)

    // Form state
    const [formData, setFormData] = useState<any>({
        code: '',
        name: '',
        description: '',
        is_active: true
    })

    useEffect(() => {
        lyntraSupabase.from('eth_ai_document_types').select('*').order('code').then(({ data }) => setTypes(data || []))
    }, [loadTrigger])

    async function handleSave() {
        // Validation
        if (!formData.code || !formData.name) {
            alert('Code and Name are required')
            return
        }

        const payload = {
            code: formData.code,
            name: formData.name,
            description: formData.description,
            is_active: formData.is_active
        }

        const { error } = editing
            ? await lyntraSupabase.from('eth_ai_document_types').update(payload).eq('id', editing.id)
            : await lyntraSupabase.from('eth_ai_document_types').insert(payload)

        if (!error) {
            setIsOpen(false)
            setLoadTrigger(prev => prev + 1)
        } else {
            alert('Error: ' + error.message)
        }
    }

    function openNew() {
        setEditing(null)
        setFormData({ code: '', name: '', description: '', is_active: true })
        setIsOpen(true)
    }

    function openEdit(type: any) {
        setEditing(type)
        setFormData({ code: type.code, name: type.name, description: type.description, is_active: type.is_active })
        setIsOpen(true)
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Document Categories</h3>
                <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-2" /> Add Type</Button>
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Code</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Active</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {types.map(t => (
                            <TableRow key={t.id}>
                                <TableCell className="font-mono text-xs">{t.code}</TableCell>
                                <TableCell>{t.name}</TableCell>
                                <TableCell className="text-muted-foreground text-sm">{t.description}</TableCell>
                                <TableCell>{t.is_active ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-slate-300" />}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => openEdit(t)}><Pencil className="w-4 h-4" /></Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Create'} Document Type</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Code</Label>
                            <Input
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                required placeholder="e.g. DOCUMENT"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required placeholder="Localized Label"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Input
                                value={formData.description || ''}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Switch
                                checked={formData.is_active}
                                onCheckedChange={(val) => setFormData({ ...formData, is_active: val })}
                            />
                            <Label>Active</Label>
                        </div>
                        <Button onClick={handleSave} className="w-full">Save</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function DocumentFormatsManager() {
    const [formats, setFormats] = useState<any[]>([])
    const [types, setTypes] = useState<any[]>([])
    const [isOpen, setIsOpen] = useState(false)
    const [editing, setEditing] = useState<any>(null)
    const [loadTrigger, setLoadTrigger] = useState(0)

    // Form state
    const [formData, setFormData] = useState<any>({
        document_type_id: '',
        extension: '',
        mime_type: '',
        description: '',
        is_active: true
    })

    useEffect(() => {
        lyntraSupabase.from('eth_ai_document_formats').select('*, type:eth_ai_document_types(code)').order('extension').then(({ data }) => setFormats(data || []))
        lyntraSupabase.from('eth_ai_document_types').select('*').eq('is_active', true).then(({ data }) => setTypes(data || []))
    }, [loadTrigger])

    async function handleSave() {
        if (!formData.document_type_id || !formData.extension) {
            alert('Type and Extension are required')
            return
        }

        const payload = {
            document_type_id: formData.document_type_id,
            extension: formData.extension.toLowerCase().replace('.', ''),
            mime_type: formData.mime_type,
            description: formData.description,
            is_active: formData.is_active
        }

        const { error } = editing
            ? await lyntraSupabase.from('eth_ai_document_formats').update(payload).eq('id', editing.id)
            : await lyntraSupabase.from('eth_ai_document_formats').insert(payload)

        if (!error) {
            setIsOpen(false)
            setLoadTrigger(prev => prev + 1)
        } else {
            alert('Error: ' + error.message)
        }
    }

    function openNew() {
        setEditing(null)
        setFormData({
            document_type_id: types.length > 0 ? types[0].id : '',
            extension: '',
            mime_type: '',
            description: '',
            is_active: true
        })
        setIsOpen(true)
    }

    function openEdit(fmt: any) {
        setEditing(fmt)
        setFormData({
            document_type_id: fmt.document_type_id,
            extension: fmt.extension,
            mime_type: fmt.mime_type,
            description: fmt.description,
            is_active: fmt.is_active
        })
        setIsOpen(true)
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">File Extensions & Formats</h3>
                <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-2" /> Add Format</Button>
            </div>

            <div className="border rounded-md max-h-[500px] overflow-y-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Extension</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>MIME</TableHead>
                            <TableHead>Active</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {formats.map(f => (
                            <TableRow key={f.id}>
                                <TableCell className="font-mono">.{f.extension}</TableCell>
                                <TableCell><Badge variant="outline">{f.type?.code}</Badge></TableCell>
                                <TableCell className="text-xs text-muted-foreground">{f.mime_type}</TableCell>
                                <TableCell>{f.is_active ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-slate-300" />}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => openEdit(f)}><Pencil className="w-4 h-4" /></Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Create'} Format</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Document Type</Label>
                            <Select
                                value={formData.document_type_id}
                                onValueChange={(val) => setFormData({ ...formData, document_type_id: val })}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {types.map(t => <SelectItem key={t.id} value={t.id}>{t.code} ({t.name})</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Extension (no dot)</Label>
                                <Input
                                    value={formData.extension}
                                    onChange={(e) => setFormData({ ...formData, extension: e.target.value })}
                                    required placeholder="pdf"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>MIME Type</Label>
                                <Input
                                    value={formData.mime_type || ''}
                                    onChange={(e) => setFormData({ ...formData, mime_type: e.target.value })}
                                    placeholder="application/pdf"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Switch
                                checked={formData.is_active}
                                onCheckedChange={(val) => setFormData({ ...formData, is_active: val })}
                            />
                            <Label>Active</Label>
                        </div>
                        <Button onClick={handleSave} className="w-full">Save</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function ModelSchemasManager() {
    const [schemas, setSchemas] = useState<any[]>([])
    const [providers, setProviders] = useState<any[]>([])
    const [types, setTypes] = useState<any[]>([])
    const [formats, setFormats] = useState<any[]>([])

    const [isOpen, setIsOpen] = useState(false)
    const [editing, setEditing] = useState<any>(null)
    const [loadTrigger, setLoadTrigger] = useState(0)

    // Form states
    const [formData, setFormData] = useState<any>({
        ai_provider_id: '',
        model_name: '',
        document_type_id: '',
        document_format_id: 'ALL',
        routing_strategy: 'UNSUPPORTED',
        request_schema: '{}',
        notes: '',
        is_active: true
    })

    // Derived states
    const selectedProvider = providers.find(p => p.id === formData.ai_provider_id)
    // derivedModels is calculated in render now
    const availableFormats = formats.filter(f => f.document_type_id === formData.document_type_id)

    // Filter state for table
    const [selectedTypeFilter, setSelectedTypeFilter] = useState<string | null>(null)

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        loadData()
    }, [loadTrigger])

    async function loadData() {
        try {
            setLoading(true)
            setError(null)

            // Fetch config from server API to bypass potential RLS issues
            const res = await fetch('/api/ai-routing/config')
            const json = await res.json()

            if (!json.success) {
                throw new Error(json.error || 'Failed to load configuration')
            }

            setProviders(json.data.providers || [])
            setTypes(json.data.types || [])
            setFormats(json.data.formats || [])

            // Schemas can still be fetched via client if RLS is correct, 
            // or we can move it too. For now let's keep it, but handle error.
            await fetchSchemas()

        } catch (err: any) {
            console.error('Data load error:', err)
            setError(err.message || 'Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    async function fetchSchemas() {
        const res = await fetch('/api/ai-routing/schemas')
        const json = await res.json()
        if (json.success) {
            setSchemas(json.data || [])
        } else {
            console.error('Failed to fetch schemas:', json.error)
        }
    }

    async function handleSave() {
        if (!formData.ai_provider_id || formData.ai_provider_id === 'none' ||
            !formData.model_name || formData.model_name === 'none' ||
            !formData.document_type_id || formData.document_type_id === 'none' ||
            !formData.routing_strategy) {
            alert('Please fill in all required fields (Provider, Model, Type, Strategy)')
            return
        }

        const payload = {
            id: editing ? editing.id : undefined,
            ai_provider_id: formData.ai_provider_id,
            model_name: formData.model_name,
            document_type_id: formData.document_type_id,
            document_format_id: formData.document_format_id === 'ALL' ? null : formData.document_format_id,
            routing_strategy: formData.routing_strategy,
            request_schema: typeof formData.request_schema === 'string' ? JSON.parse(formData.request_schema || '{}') : formData.request_schema,
            notes: formData.notes,
            is_active: formData.is_active
        }

        try {
            const res = await fetch('/api/ai-routing/schemas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            const json = await res.json()

            if (!json.success) {
                throw new Error(json.error)
            }

            setIsOpen(false)
            setLoadTrigger(prev => prev + 1)
        } catch (err: any) {
            alert('Error saving rule: ' + err.message)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this rule?')) return

        try {
            const res = await fetch(`/api/ai-routing/schemas?id=${id}`, {
                method: 'DELETE'
            })
            const json = await res.json()
            if (!json.success) throw new Error(json.error)

            setLoadTrigger(prev => prev + 1)
        } catch (err: any) {
            alert('Error deleting: ' + err.message)
        }
    }

    function openNew() {
        setEditing(null)
        setFormData({
            ai_provider_id: '',
            model_name: '',
            document_type_id: '',
            document_format_id: 'ALL',
            routing_strategy: 'UNSUPPORTED',
            request_schema: '{}',
            notes: '',
            is_active: true
        })
        // Ensure data is fresh when opening
        loadData()
        setIsOpen(true)
    }

    // Derived states
    // Ensure models are derived safely with case-insensitive matching
    const derivedModels = (() => {
        if (!selectedProvider || !selectedProvider.provider_type) return []
        const typeKey = selectedProvider.provider_type.toUpperCase()
        const models = MODELS_BY_PROVIDER[typeKey]

        if (!models) {
            console.warn(`No models configuration found for provider type: ${typeKey}`)
            return []
        }
        return models
    })()

    function openEdit(schema: any) {
        setEditing(schema)
        setFormData({
            ai_provider_id: schema.ai_provider_id,
            model_name: schema.model_name,
            document_type_id: schema.document_type_id,
            document_format_id: schema.document_format_id || 'ALL',
            routing_strategy: schema.routing_strategy,
            request_schema: JSON.stringify(schema.request_schema || {}, null, 2),
            notes: schema.notes,
            is_active: schema.is_active
        })
        loadData()
        setIsOpen(true)
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Routing Rules & Schemas</h3>
                <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-2" /> Add Rule</Button>
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Provider / Model</TableHead>
                            <TableHead>Target</TableHead>
                            <TableHead>Strategy</TableHead>
                            <TableHead>Active</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {schemas.map(s => (
                            <TableRow key={s.id}>
                                <TableCell>
                                    <div className="font-medium">{s.provider?.name}</div>
                                    <div className="text-xs text-muted-foreground">{s.model_name}</div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="secondary">{s.type?.code}</Badge>
                                    <span className="ml-2 text-sm">{s.format ? `.${s.format.extension}` : '(All Formats)'}</span>
                                </TableCell>
                                <TableCell>
                                    <code className="text-xs bg-muted px-1 py-0.5 rounded">{s.routing_strategy}</code>
                                </TableCell>
                                <TableCell>{s.is_active ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-slate-300" />}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => openEdit(s)}><Pencil className="w-4 h-4" /></Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Create'} Routing Schema</DialogTitle></DialogHeader>
                    {error && <div className="p-2 mb-4 text-sm text-red-600 bg-red-50 rounded border border-red-200">{error}</div>}
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Provider *</Label>
                                <Select
                                    value={formData.ai_provider_id}
                                    onValueChange={(val) => setFormData({ ...formData, ai_provider_id: val, model_name: '' })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Provider">
                                            {providers.find(p => p.id === formData.ai_provider_id)?.name || 'Select Provider'}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {providers.length === 0 ? (
                                            <SelectItem value="none">No active providers found</SelectItem>
                                        ) : (
                                            providers.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Model Name *</Label>
                                <Select
                                    value={formData.model_name}
                                    onValueChange={(val) => setFormData({ ...formData, model_name: val })}
                                    disabled={!formData.ai_provider_id}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Model">
                                            {formData.model_name || 'Select Model'}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {derivedModels.length === 0 ? (
                                            <SelectItem value="none">No models available</SelectItem>
                                        ) : (
                                            derivedModels.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Document Type *</Label>
                                <Select
                                    value={formData.document_type_id}
                                    onValueChange={(val) => setFormData({ ...formData, document_type_id: val, document_format_id: 'ALL' })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Type">
                                            {types.find(t => t.id === formData.document_type_id)?.name ||
                                                types.find(t => t.id === formData.document_type_id)?.code ||
                                                'Select Type'}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {types.length === 0 ? (
                                            <SelectItem value="none">No document types found</SelectItem>
                                        ) : (
                                            types.map(t => <SelectItem key={t.id} value={t.id}>{t.name} ({t.code})</SelectItem>)
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Format</Label>
                                <Select
                                    value={formData.document_format_id}
                                    onValueChange={(val) => setFormData({ ...formData, document_format_id: val })}
                                    disabled={!formData.document_type_id}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Formats">
                                            {formData.document_format_id === 'ALL' ? 'All (Wildcard)' :
                                                availableFormats.find(f => f.id === formData.document_format_id) ?
                                                    `.${availableFormats.find(f => f.id === formData.document_format_id).extension}` :
                                                    'All Formats'}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All (Wildcard)</SelectItem>
                                        {availableFormats.map(f => (
                                            <SelectItem key={f.id} value={f.id}>.{f.extension}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Routing Strategy *</Label>
                            <Select
                                value={formData.routing_strategy}
                                onValueChange={(val) => setFormData({ ...formData, routing_strategy: val })}
                            >
                                <SelectTrigger><SelectValue placeholder="Select Strategy" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="NATIVE_PDF_FILE_INPUT">NATIVE_PDF_FILE_INPUT (PDF Only)</SelectItem>
                                    <SelectItem value="NATIVE_IMAGE_VISION">NATIVE_IMAGE_VISION (Vision)</SelectItem>
                                    <SelectItem value="OCR_THEN_TEXT">OCR_THEN_TEXT (Extract Text via OCR)</SelectItem>
                                    <SelectItem value="DOCX_TEXT_EXTRACT">DOCX_TEXT_EXTRACT (Word/Text)</SelectItem>
                                    <SelectItem value="XLSX_TABLE_EXTRACT">XLSX_TABLE_EXTRACT (Excel)</SelectItem>
                                    <SelectItem value="UNSUPPORTED">UNSUPPORTED</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Request Schema (JSON)</Label>
                            <textarea
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={formData.request_schema}
                                onChange={(e) => setFormData({ ...formData, request_schema: e.target.value })}
                                placeholder="{}"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Notes</Label>
                            <Input
                                value={formData.notes || ''}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <Switch
                                checked={formData.is_active}
                                onCheckedChange={(val) => setFormData({ ...formData, is_active: val })}
                            />
                            <Label>Active</Label>
                        </div>
                        <Button onClick={handleSave} className="w-full">Save Rule</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

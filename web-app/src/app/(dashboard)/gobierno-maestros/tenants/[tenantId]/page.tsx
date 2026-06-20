"use client";

import React, { useEffect, useState } from 'react';
import { Card, Title, Text, Button, Icon, Flex, Badge, Grid, Col, List, ListItem, Callout, Divider, TextInput } from '@tremor/react';
import { 
    ArrowLeft, 
    CheckCircle, 
    AlertCircle, 
    RefreshCcw, 
    Database, 
    ShieldCheck, 
    Activity,
    Key,
    Save
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function TenantDetailPage() {
    const { tenantId } = useParams();
    const [tenant, setTenant] = useState<any>(null);
    const [health, setHealth] = useState<any>(null);
    const [migrations, setMigrations] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [rotatingKeys, setRotatingKeys] = useState(false);
    const [newAnonKey, setNewAnonKey] = useState('');

    useEffect(() => {
        fetchData();
    }, [tenantId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [tRes, hRes, mRes] = await Promise.all([
                fetch(`/api/admin/tenants/${tenantId}`),
                fetch(`/api/admin/tenants/${tenantId}/health`),
                fetch(`/api/admin/tenants/${tenantId}/migrations`)
            ]);
            
            const tJson = await tRes.json();
            const hJson = await hRes.json();
            const mJson = await mRes.json();

            if (tJson.ok) setTenant(tJson.data);
            if (hJson.ok) setHealth(hJson.data);
            if (mJson.ok) setMigrations(mJson.data);
        } catch (err) {
            console.error('Failed to fetch tenant data', err);
        } finally {
            setLoading(false);
        }
    };

    const handleRunMigrations = async () => {
        if (!confirm('¿Estás seguro de ejecutar todas las migraciones pendientes en el Supabase del cliente?')) return;
        try {
            const res = await fetch(`/api/admin/tenants/${tenantId}/migrations`, {
                method: 'POST',
                body: JSON.stringify({ applyAll: true })
            });
            const json = await res.json();
            if (json.ok) fetchData();
            else alert('Error: ' + json.error);
        } catch (err) {
            alert('Error crítico al ejecutar migraciones');
        }
    };

    const handleRotateKeys = async () => {
        if (!newAnonKey) return;
        setRotatingKeys(true);
        try {
            const res = await fetch(`/api/admin/tenants/${tenantId}/rotate-keys`, {
                method: 'POST',
                body: JSON.stringify({ supabaseAnonKey: newAnonKey })
            });
            const json = await res.json();
            if (json.ok) {
                alert('Credenciales actualizadas correctamente');
                setNewAnonKey('');
                fetchData();
            } else {
                alert('Error: ' + json.error);
            }
        } finally {
            setRotatingKeys(false);
        }
    };

    if (loading && !tenant) return <div className="p-8"><Text>Cargando datos del tenant...</Text></div>;

    return (
        <div className="p-8 space-y-8">
            <header>
                <Link href="/gobierno-maestros/tenants">
                    <Button variant="light" icon={ArrowLeft} className="mb-4">Volver a la lista</Button>
                </Link>
                <Flex justifyContent="start" className="space-x-4">
                    <Title className="text-3xl font-bold">{tenant?.company_name}</Title>
                    <Badge color="slate">{tenant?.slug}</Badge>
                    {tenant?.is_active ? <Badge color="green">Activo</Badge> : <Badge color="red">Inactivo</Badge>}
                </Flex>
                <Text className="mt-2">ID: {tenant?.id}</Text>
            </header>

            <Grid numCols={3} className="gap-6">
                {/* Health Overview */}
                <Col numColSpanLg={2}>
                    <Card>
                        <Title>Salud de Módulos BYOD</Title>
                        <Text>Verificación técnica de la infraestructura aislada del cliente.</Text>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                            {health?.modules && Object.entries(health.modules).map(([mod, status]) => (
                                <Card key={mod} className="p-4 bg-slate-50 border-none">
                                    <Flex justifyContent="between">
                                        <Text className="capitalize font-medium">{mod}</Text>
                                        <Badge color={status === 'healthy' ? 'green' : 'red'}>
                                            {status === 'healthy' ? 'OK' : 'Error'}
                                        </Badge>
                                    </Flex>
                                </Card>
                            ))}
                        </div>

                        {health?.missingTables?.length > 0 && (
                            <Callout title="Tablas faltantes detectadas" icon={AlertCircle} color="amber" className="mt-6">
                                Las siguientes tablas no existen en el Supabase del cliente: {health.missingTables.join(', ')}. Ejecuta las migraciones pendientes.
                            </Callout>
                        )}
                        
                        <Flex className="mt-8 pt-4 border-t">
                            <Text>Último healthcheck: {health?.checked_at ? new Date(health.checked_at).toLocaleString() : 'Nunca'}</Text>
                            <Button size="xs" variant="secondary" icon={RefreshCcw} onClick={fetchData}>Re-ejecutar Diagnóstico</Button>
                        </Flex>
                    </Card>
                </Col>

                {/* Migrations Sidebar */}
                <Col>
                    <Card className="h-full">
                        <div className="flex items-center gap-2">
                        <Database className="h-4 w-4" />
                        <Title>Migraciones SQL</Title>
                    </div>
                        <Text>Control de esquema del tenant.</Text>
                        
                        <div className="mt-6 space-y-4">
                            <Flex justifyContent="between">
                                <Text>Pendientes:</Text>
                                <Badge color="orange" size="xl">{migrations?.pending?.length || 0}</Badge>
                            </Flex>
                            <Flex justifyContent="between">
                                <Text>Aplicadas:</Text>
                                <Badge color="indigo" size="xl">{migrations?.applied?.length || 0}</Badge>
                            </Flex>
                            
                            <Divider />
                            
                            <Button 
                                className="w-full" 
                                disabled={!migrations?.pending?.length} 
                                icon={RefreshCcw}
                                onClick={handleRunMigrations}
                            >
                                Ejecutar Migraciones Pendientes
                            </Button>
                        </div>
                    </Card>
                </Col>
            </Grid>

            {/* Credentials Management */}
            <Card>
                <Title>Gestión de Credenciales</Title>
                <Text>Rotación segura de claves Supabase del tenant.</Text>
                
                <div className="max-w-xl mt-6 space-y-4">
                    <div>
                        <Text className="mb-2">Nueva Anon Key</Text>
                        <TextInput 
                            placeholder="Introducir nueva supabase_anon_key..." 
                            value={newAnonKey}
                            onChange={(e) => setNewAnonKey(e.target.value)}
                        />
                    </div>
                    <Button 
                        icon={Save} 
                        color="indigo" 
                        disabled={!newAnonKey || rotatingKeys}
                        onClick={handleRotateKeys}
                    >
                        {rotatingKeys ? 'Actualizando...' : 'Actualizar Credenciales'}
                    </Button>
                    <Callout title="Atención" icon={AlertCircle} color="slate">
                        Lyntra almacena estas claves cifradas con AES-256-GCM. Al rotarlas, se invalidará el caché del cliente dinámico inmediatamente.
                    </Callout>
                </div>
            </Card>
        </div>
    );
}

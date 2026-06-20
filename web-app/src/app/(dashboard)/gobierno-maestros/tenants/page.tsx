"use client";

import React, { useEffect, useState } from 'react';
import { Card, Title, Text, Table, TableHead, TableRow, TableHeaderCell, TableBody, TableCell, Badge, Button, Icon, Flex } from '@tremor/react';
import { 
    Activity, 
    CheckCircle, 
    AlertTriangle, 
    Database, 
    Settings, 
    RefreshCcw, 
    ShieldCheck,
    Search
} from 'lucide-react';
import Link from 'next/link';

export default function TenantsAdminPage() {
    const [tenants, setTenants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTenants();
    }, []);

    const fetchTenants = async () => {
        try {
            const res = await fetch('/api/admin/tenants');
            const json = await res.json();
            if (json.ok) setTenants(json.data);
        } catch (err) {
            console.error('Failed to fetch tenants', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (isActive: boolean) => (
        isActive 
            ? <Badge color="green" icon={CheckCircle}>Activo</Badge>
            : <Badge color="red" icon={AlertTriangle}>Inactivo</Badge>
    );

    return (
        <div className="p-8 space-y-8">
            <header className="flex justify-between items-end">
                <div>
                    <Title>Consola de Administración de Tenants</Title>
                    <Text>Gestión operativa de la flota BYOD (Bring Your Own Database).</Text>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary" icon={RefreshCcw} onClick={fetchTenants}>Actualizar</Button>
                    <Button icon={Database}>Nuevo Tenant</Button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card decoration="top" decorationColor="indigo">
                    <Flex justifyContent="start" className="space-x-4">
                        <Icon icon={ShieldCheck} variant="light" size="xl" color="indigo" />
                        <div>
                            <Text>Total Tenants</Text>
                            <Title>{tenants.length}</Title>
                        </div>
                    </Flex>
                </Card>
                <Card decoration="top" decorationColor="green">
                    <Flex justifyContent="start" className="space-x-4">
                        <Icon icon={CheckCircle} variant="light" size="xl" color="green" />
                        <div>
                            <Text>Activos</Text>
                            <Title>{tenants.filter(t => t.is_active).length}</Title>
                        </div>
                    </Flex>
                </Card>
            </div>

            <Card>
                <Table className="mt-5">
                    <TableHead>
                        <TableRow>
                            <TableHeaderCell>Empresa</TableHeaderCell>
                            <TableHeaderCell>Slug</TableHeaderCell>
                            <TableHeaderCell>Plan</TableHeaderCell>
                            <TableHeaderCell>Estado</TableHeaderCell>
                            <TableHeaderCell>Creado</TableHeaderCell>
                            <TableHeaderCell>Acciones</TableHeaderCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tenants.map((tenant) => (
                            <TableRow key={tenant.id}>
                                <TableCell>
                                    <Text className="font-medium">{tenant.company_name}</Text>
                                </TableCell>
                                <TableCell>
                                    <Badge color="slate">{tenant.slug}</Badge>
                                </TableCell>
                                <TableCell>
                                    <Text>{tenant.plan || 'Free'}</Text>
                                </TableCell>
                                <TableCell>
                                    {getStatusBadge(tenant.is_active)}
                                </TableCell>
                                <TableCell>
                                    <Text>{new Date(tenant.created_at).toLocaleDateString()}</Text>
                                </TableCell>
                                <TableCell>
                                    <Flex className="space-x-2">
                                        <Link href={`/gobierno-maestros/tenants/${tenant.id}`}>
                                            <Button size="xs" variant="secondary" icon={Settings}>Gestionar</Button>
                                        </Link>
                                    </Flex>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {loading && <div className="p-8 text-center"><Text>Cargando flota...</Text></div>}
            </Card>
        </div>
    );
}

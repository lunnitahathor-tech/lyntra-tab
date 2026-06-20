'use client';

import React from 'react';
import { usePermissions, PermissionKey } from '@/hooks/usePermissions';

interface PermissionsGateProps {
    permission: PermissionKey;
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export function PermissionsGate({ permission, children, fallback = null }: PermissionsGateProps) {
    const { can } = usePermissions();

    if (!can(permission)) {
        return fallback;
    }

    return <>{children}</>;
}

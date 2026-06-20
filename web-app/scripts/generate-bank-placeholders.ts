
import fs from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const banksDir = path.join(projectRoot, 'src/app/(dashboard)/banks');

const modules = [
    { dir: 'invoices', title: 'Facturas & Conciliación' },
    { dir: 'forecasts', title: 'Previsiones de Tesorería' },
    { dir: 'rules', title: 'Reglas de Automatización' },
    { dir: 'tags', title: 'Etiquetas & Taxonomías' },
    { dir: 'alerts', title: 'Alertas Financieras' },
    { dir: 'import', title: 'Importador Bancario' },
    { dir: 'integrations', title: 'Integraciones ERP' },
    { dir: 'reports', title: 'Informes Ejecutivos' },
    { dir: 'audit', title: 'Auditoría de Operaciones' },
    { dir: 'settings', title: 'Configuración Bancaria' }
];

modules.forEach(mod => {
    const dirPath = path.join(banksDir, mod.dir);
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`Created directory: ${dirPath}`);
    }

    const filePath = path.join(dirPath, 'page.tsx');
    const content = `"use client";
import React from "react";
import { PlaceholderModulePage } from "@/components/ui/PlaceholderModulePage";

export default function ${mod.dir.charAt(0).toUpperCase() + mod.dir.slice(1)}Page() {
    return <PlaceholderModulePage title="${mod.title}" />;
}
`;

    fs.writeFileSync(filePath, content);
    console.log(`Created page: ${filePath}`);
});

/**
 * LYNTRA OS — Master Menu Registry
 * Registry compatibilizado con la estructura activa del dashboard.
 */

export interface MenuItem {
    moduleId: string;
    label: string;
    href: string;
    resourceKey: string;
    securityLevel?: number;
    children?: MenuItem[];
}

export const menuRegistry: MenuItem[] = [
    {
        moduleId: "dashboard",
        label: "Dashboard",
        href: "/principal/analisis",
        resourceKey: "dashboard",
        securityLevel: 1,
    },
    {
        moduleId: "kanban",
        label: "Kanban",
        href: "/operativa/kanban",
        resourceKey: "kanban",
        securityLevel: 3,
    },
    {
        moduleId: "banks",
        label: "Bancos",
        href: "/tesoreria/bancos",
        resourceKey: "banks",
        securityLevel: 3,
        children: [
            { moduleId: "banks-dashboard", label: "Dashboard Bancario", href: "/tesoreria/bancos", resourceKey: "banks.dashboard" },
            { moduleId: "banks-list", label: "Bancos y Productos", href: "/tesoreria/bancos", resourceKey: "banks.list" },
            { moduleId: "banks-transactions", label: "Transacciones", href: "/tesoreria/transacciones", resourceKey: "banks.movements" },
            { moduleId: "banks-reconciliation", label: "Conciliacion", href: "/tesoreria/conciliacion", resourceKey: "banks.invoices" },
            { moduleId: "banks-forecasts", label: "Previsiones", href: "/tesoreria/previsiones", resourceKey: "banks.forecasts" },
            { moduleId: "banks-rules", label: "Reglas", href: "/tesoreria/reglas", resourceKey: "banks.rules" },
            { moduleId: "banks-alerts", label: "Alertas", href: "/tesoreria/alertas", resourceKey: "banks.alerts" },
            { moduleId: "banks-import", label: "Importaciones", href: "/tesoreria/importaciones", resourceKey: "banks.import" },
            { moduleId: "banks-integrations", label: "Integraciones", href: "/tesoreria/integraciones", resourceKey: "banks.integrations" },
            { moduleId: "banks-reports", label: "Informes", href: "/tesoreria/informes", resourceKey: "banks.reports" },
            { moduleId: "banks-audit", label: "Auditoria", href: "/tesoreria/auditoria", resourceKey: "banks.audit" },
        ],
    },
    {
        moduleId: "cashflow",
        label: "Flujo de Caja",
        href: "/principal/analisis",
        resourceKey: "cashflow",
        securityLevel: 3,
    },
    {
        moduleId: "ocr",
        label: "OCR Facturas",
        href: "/operativa/documental",
        resourceKey: "ocr",
        securityLevel: 3,
    },
    {
        moduleId: "configuracion",
        label: "Configuracion",
        href: "/configuracion/gobierno-maestros",
        resourceKey: "settings",
        securityLevel: 7,
        children: [
            {
                moduleId: "gobierno-maestros-config",
                label: "Gobierno y Maestros",
                href: "/configuracion/gobierno-maestros",
                resourceKey: "settings.governance",
            },
            {
                moduleId: "gestion-documental-config",
                label: "Gestion Documental",
                href: "/configuracion/gestion-documental",
                resourceKey: "settings.documents",
            },
        ],
    },
    {
        moduleId: "projects",
        label: "Inversiones",
        href: "/capital-circulante",
        resourceKey: "projects",
        securityLevel: 3,
    },
    {
        moduleId: "gobierno",
        label: "Gobierno y Maestros",
        href: "/gobierno-maestros",
        resourceKey: "gobierno",
        securityLevel: 7,
        children: [
            { moduleId: "gobierno-empresa", label: "Empresa", href: "/gobierno-maestros/empresa", resourceKey: "gobierno.empresa" },
            { moduleId: "gobierno-bancos", label: "Bancos Tesoreria", href: "/gobierno-maestros/bancos-tesoreria", resourceKey: "gobierno.bancos" },
            { moduleId: "gobierno-master", label: "Datos Maestros", href: "/gobierno-maestros/master", resourceKey: "gobierno.master" },
            { moduleId: "gobierno-users", label: "Usuarios y Acceso", href: "/gobierno-maestros/users", resourceKey: "gobierno.users" },
            { moduleId: "gobierno-security", label: "Seguridad y Logs", href: "/gobierno-maestros/security", resourceKey: "gobierno.security" },
            { moduleId: "gobierno-integrations", label: "Integraciones", href: "/gobierno-maestros/integrations", resourceKey: "gobierno.integrations" },
            { moduleId: "gobierno-config", label: "Configuracion", href: "/gobierno-maestros/configuracion", resourceKey: "gobierno.config" },
            { moduleId: "gobierno-policies", label: "Politicas GRC", href: "/gobierno-maestros/policies", resourceKey: "gobierno.policies" },
            { moduleId: "gobierno-audit", label: "Auditoria", href: "/gobierno-maestros/audit", resourceKey: "gobierno.audit" },
        ],
    },
    {
        moduleId: "presupuestos",
        label: "Presupuestos",
        href: "/capital-circulante",
        resourceKey: "presupuestos",
        securityLevel: 3,
    },
    {
        moduleId: "reports",
        label: "Informes",
        href: "/principal/analisis/reporting",
        resourceKey: "reports",
        securityLevel: 3,
    },
    {
        moduleId: "requests",
        label: "Solicitudes",
        href: "/operativa/solicitudes",
        resourceKey: "requests",
        securityLevel: 3,
    },
    {
        moduleId: "treasury",
        label: "Tesoreria",
        href: "/tesoreria",
        resourceKey: "treasury",
        securityLevel: 3,
    },
];

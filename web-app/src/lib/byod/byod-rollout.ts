/**
 * LYNTRA OS — BYOD Rollout Manager
 * 
 * Controls the progressive migration of modules to BYOD.
 */

export type ByodModule = 
    | 'governance'
    | 'ai'
    | 'treasury'
    | 'matching'
    | 'budgets'
    | 'documents'
    | 'fiscal'
    | 'reporting';

/**
 * Checks if BYOD is enabled for a specific module and tenant.
 * Can be controlled via Env Vars or Tenant Metadata.
 */
export function isByodEnabledForModule(moduleName: ByodModule, tenantId: string): boolean {
    // 1. Check Global Override via Env Var
    const globalFlag = process.env[`BYOD_ENABLED_${moduleName.toUpperCase()}`];
    if (globalFlag === 'true') return true;
    if (globalFlag === 'false') return false;

    // 2. Default to true for new modules, but can be customized per tenant
    // In a real scenario, this would check the 'lyntra_tenants' configuration in the master DB.
    return true; 
}

/**
 * Strict requirement check. Throws if BYOD is not enabled but required.
 */
export function requireByodForModule(moduleName: ByodModule, tenantId: string): void {
    if (!isByodEnabledForModule(moduleName, tenantId)) {
        throw new Error(`[BYOD ROLLOUT] Module "${moduleName}" is not yet enabled for BYOD on tenant ${tenantId}.`);
    }
}

/**
 * Returns the rollout status for all modules for a given tenant.
 */
export function getByodModuleStatus(tenantId: string): Record<ByodModule, boolean> {
    const modules: ByodModule[] = ['governance', 'ai', 'treasury', 'matching', 'budgets', 'documents', 'fiscal', 'reporting'];
    const status: any = {};
    
    modules.forEach(m => {
        status[m] = isByodEnabledForModule(m, tenantId);
    });
    
    return status;
}

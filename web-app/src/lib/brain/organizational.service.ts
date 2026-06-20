import { lyntraSupabase } from '@/lib/supabase';
import { 
    BudgetCostCenter, 
    BudgetProject, 
    OrganizationalNode 
} from './contracts';

/**
 * OrganizationalService (Budgets Module)
 * Proporciona acceso a la jerarquía organizativa de Lyntra OS.
 */
export class OrganizationalService {
    /**
     * Obtiene la jerarquía completa para una compañía.
     */
    static async getCompanyHierarchy(companyId: string, client = lyntraSupabase): Promise<OrganizationalNode[]> {
        // 1. Obtener Departamentos
        const { data: depts, error: deptError } = await client
            .from('eth_departments')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);

        if (deptError) throw deptError;

        // 2. Obtener Centros de Coste
        const { data: ccs, error: ccError } = await client
            .from('eth_cost_centers')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);

        if (ccError) throw ccError;

        // 3. Obtener Proyectos
        const { data: projects, error: projError } = await client
            .from('eth_projects')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);

        if (projError) throw projError;

        // 4. Construir Árbol (Simplificado por ahora: Planar con tipos)
        const nodes: OrganizationalNode[] = [];

        // Añadir Departamentos
        depts?.forEach(d => {
            nodes.push({
                id: d.id,
                type: 'department',
                name: d.name,
                parentId: d.parent_id || undefined
            });
        });

        // Añadir Centros de Coste vinculados a depts
        ccs?.forEach(cc => {
            nodes.push({
                id: cc.id,
                type: 'team',
                name: cc.name,
                parentId: cc.department_id || undefined
            });
        });

        // Añadir Proyectos (Nivel raíz de compañía usualmente)
        projects?.forEach(p => {
            nodes.push({
                id: p.id,
                type: 'project',
                name: p.name
            });
        });

        return nodes;
    }

    /**
     * Crea un nuevo Centro de Coste
     */
    static async createCostCenter(data: Partial<BudgetCostCenter>, client = lyntraSupabase): Promise<BudgetCostCenter> {
        const { data: result, error } = await client
            .from('eth_cost_centers')
            .insert(data)
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    /**
     * Crea un nuevo Proyecto
     */
    static async createProject(data: Partial<BudgetProject>, client = lyntraSupabase): Promise<BudgetProject> {
        const { data: result, error } = await client
            .from('eth_projects')
            .insert(data)
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    /**
     * Obtiene el ámbito efectivo para una operación presupuestaria
     */
    static getEffectiveScope(target: {
        company_id: string;
        department_id?: string;
        cost_center_id?: string;
        project_id?: string;
    }): string {
        if (target.project_id) return `project:${target.project_id}`;
        if (target.cost_center_id) return `cost_center:${target.cost_center_id}`;
        if (target.department_id) return `department:${target.department_id}`;
        return `company:${target.company_id}`;
    }
}




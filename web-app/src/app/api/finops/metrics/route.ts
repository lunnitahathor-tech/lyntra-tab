import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Cost estimators
const COST_PER_AI_RUN = 0.015;
const COST_PER_JOB = 0.002;

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        // Using finops.view or automation.manage as fallback for FinOps access
        if (guardPermission(user, 'automation', 'manage')) return guardPermission(user, 'automation', 'manage');

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        // Get timeframe (default to current month)
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

        // 1. AI Usage
        const { data: aiRuns, error: aiError } = await supabaseAdmin
            .from('brain_ai_runs')
            .select('id, intent, user_id, created_at')
            .eq('company_id', companyId)
            .gte('created_at', startOfMonth);

        // 2. Automation Usage
        const { data: jobs, error: jobError } = await supabaseAdmin
            .from('eth_job_queue')
            .select('id, job_type, status, created_at')
            .eq('company_id', companyId)
            .gte('created_at', startOfMonth);

        if (aiError && aiError.code !== '42P01') console.error('AI Metrics Auth/Query Error:', aiError);
        if (jobError && jobError.code !== '42P01') console.error('Job Metrics Auth/Query Error:', jobError);

        const aiCount = aiRuns?.length || 0;
        const jobCount = jobs?.length || 0;

        const metrics = {
            total_cost_estimated: (aiCount * COST_PER_AI_RUN) + (jobCount * COST_PER_JOB),
            ai: {
                total_calls: aiCount,
                cost_estimated: aiCount * COST_PER_AI_RUN,
                top_intents: [] as any[]
            },
            automation: {
                total_jobs: jobCount,
                failed_jobs: jobs?.filter(j => j.status === 'FAILED').length || 0,
                cost_estimated: jobCount * COST_PER_JOB,
                top_job_types: [] as any[]
            },
            alerts: [] as string[]
        };

        // Aggregations
        if (aiRuns) {
            const intentCounts = aiRuns.reduce((acc: any, run: any) => {
                acc[run.intent] = (acc[run.intent] || 0) + 1;
                return acc;
            }, {});
            metrics.ai.top_intents = Object.entries(intentCounts).map(([name, count]) => ({ name, count })).sort((a: any, b: any) => b.count - a.count).slice(0, 3);
        }

        if (jobs) {
            const typeCounts = jobs.reduce((acc: any, job: any) => {
                acc[job.job_type] = (acc[job.job_type] || 0) + 1;
                return acc;
            }, {});
            metrics.automation.top_job_types = Object.entries(typeCounts).map(([name, count]) => ({ name, count })).sort((a: any, b: any) => b.count - a.count).slice(0, 4);
        }

        // 3. Quota Evaluation
        const { data: quotas } = await supabaseAdmin
            .from('eth_finops_quotas')
            .select('*')
            .eq('company_id', companyId)
            .eq('is_active', true);

        if (quotas && quotas.length > 0) {
            for (const q of quotas) {
                let usage = 0;
                if (q.resource_type === 'AI_RUNS') usage = aiCount;
                if (q.resource_type === 'ASYNC_JOBS') usage = jobCount;

                const percent = (usage / q.limit_value) * 100;
                if (percent >= q.alert_threshold_percent) {
                    metrics.alerts.push(`Alerta de Consumo: ${q.resource_type} al ${Math.round(percent)}% de su límite (${usage}/${q.limit_value}).`);
                }
            }
        }

        return NextResponse.json({ success: true, data: metrics });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

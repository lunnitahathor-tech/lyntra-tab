-- ==========================================
-- BRAIN IA - EXECUTIVE REPORTING VIEWS (V2.7)
-- ==========================================

-- 1. Daily Metrics by Tenant
-- Consolidates messages, AI runs, and failures
CREATE OR REPLACE VIEW brain_reporting_tenant_daily AS
SELECT
    company_id,
    date_trunc('day', created_at)::date as date_bucket,
    count(DISTINCT sender_user_id) as active_users_count,
    count(*) as messages_sent_count
FROM brain_messages
GROUP BY company_id, date_bucket;

-- 2. AI Usage & Cost Aggregation
CREATE OR REPLACE VIEW brain_reporting_ai_daily AS
SELECT
    company_id,
    date_trunc('day', created_at)::date as date_bucket,
    count(*) as ai_runs_count,
    count(*) FILTER (WHERE status = 'FAILED') as ai_failures_count,
    sum(coalesce(cost_estimated, 0)) as ai_cost_estimated
FROM brain_ai_runs
GROUP BY company_id, date_bucket;

-- 3. Operational Delivery Health
CREATE OR REPLACE VIEW brain_reporting_delivery_daily AS
SELECT
    company_id,
    date_trunc('day', created_at)::date as date_bucket,
    count(*) as delivery_total,
    count(*) FILTER (WHERE delivery_status = 'FAILED') as delivery_failures_count
FROM brain_external_deliveries
GROUP BY company_id, date_bucket;

-- 4. Global Executive Summary
-- Combines metrics for the holding view
CREATE OR REPLACE VIEW brain_reporting_global_summary AS
SELECT
    t.date_bucket,
    count(DISTINCT t.company_id) as total_tenants_active,
    sum(t.active_users_count) as total_active_users,
    sum(t.messages_sent_count) as total_messages,
    coalesce(sum(ai.ai_runs_count), 0) as total_ai_runs,
    coalesce(sum(ai.ai_cost_estimated), 0) as total_ai_cost,
    coalesce(sum(d.delivery_total), 0) as total_deliveries,
    coalesce(sum(d.delivery_failures_count), 0) as total_delivery_failures
FROM brain_reporting_tenant_daily t
LEFT JOIN brain_reporting_ai_daily ai ON t.company_id = ai.company_id AND t.date_bucket = ai.date_bucket
LEFT JOIN brain_reporting_delivery_daily d ON t.company_id = d.company_id AND t.date_bucket = d.date_bucket
GROUP BY t.date_bucket;

-- 5. Health Scores (Calculated)
-- Ratio of success vs failure across all domains
CREATE OR REPLACE VIEW brain_reporting_health_rank AS
SELECT
    c.id as company_id,
    c.name as company_name,
    coalesce(sum(ai.ai_runs_count), 0) as total_ai_runs,
    coalesce(sum(ai.ai_failures_count), 0) as total_ai_failures,
    coalesce(sum(d.delivery_failures_count), 0) as total_delivery_failures,
    CASE 
        WHEN coalesce(sum(ai.ai_runs_count), 0) + coalesce(sum(d.delivery_total), 0) = 0 THEN 100
        ELSE 100 - (
            (coalesce(sum(ai.ai_failures_count), 0) + coalesce(sum(d.delivery_failures_count), 0)) * 100.0 / 
            GREATEST(coalesce(sum(ai.ai_runs_count), 1) + coalesce(sum(d.delivery_total), 0), 1)
        )
    END as health_score
FROM companies c
LEFT JOIN brain_reporting_ai_daily ai ON c.id = ai.company_id
LEFT JOIN brain_reporting_delivery_daily d ON c.id = d.company_id
GROUP BY c.id, c.name;

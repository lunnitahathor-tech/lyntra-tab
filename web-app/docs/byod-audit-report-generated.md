# BYOD Audit Report (Auto-generated)

Generated at: 2026-05-23T21:32:01.989Z

| File | Line | Type | Content |
| :--- | :--- | :--- | :--- |
| src\app\(dashboard)\lyntra-ia\automation\page.tsx | 68 | BUSINESS_TABLE_IN_MASTER | `await supabase.from("brain_automation_rules").delete().eq("id", id);` |
| src\app\(dashboard)\masters\bank-accounts\[id]\page.tsx | 140 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_account_balances').delete().eq('id', balanceId)` |
| src\app\(dashboard)\masters\bank-accounts\[id]\page.tsx | 198 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_financial_products').delete().eq('id', productId)` |
| src\app\(dashboard)\reports\cashflow\page.tsx | 111 | BUSINESS_TABLE_IN_MASTER | `const { data: categoriesData } = await lyntraSupabase.from('eth_categories').select('*').order('name')` |
| src\app\(dashboard)\reports\cashflow\page.tsx | 112 | BUSINESS_TABLE_IN_MASTER | `const { data: tagsData } = await lyntraSupabase.from('eth_tags').select('*').order('name')` |
| src\app\(dashboard)\reports\expenses\page.tsx | 90 | BUSINESS_TABLE_IN_MASTER | `const { data: categoriesData } = await lyntraSupabase.from('eth_categories').select('*').order('name')` |
| src\app\(dashboard)\reports\expenses\page.tsx | 91 | BUSINESS_TABLE_IN_MASTER | `const { data: tagsData } = await lyntraSupabase.from('eth_tags').select('*').order('name')` |
| src\app\(dashboard)\settings\ai-providers\RoutingManager.tsx | 66 | BUSINESS_TABLE_IN_MASTER | `lyntraSupabase.from('eth_ai_document_types').select('*').order('code').then(({ data }) => setTypes(data || []))` |
| src\app\(dashboard)\settings\ai-providers\RoutingManager.tsx | 84 | BUSINESS_TABLE_IN_MASTER | `? await lyntraSupabase.from('eth_ai_document_types').update(payload).eq('id', editing.id)` |
| src\app\(dashboard)\settings\ai-providers\RoutingManager.tsx | 85 | BUSINESS_TABLE_IN_MASTER | `: await lyntraSupabase.from('eth_ai_document_types').insert(payload)` |
| src\app\(dashboard)\settings\ai-providers\RoutingManager.tsx | 200 | BUSINESS_TABLE_IN_MASTER | `lyntraSupabase.from('eth_ai_document_formats').select('*, type:eth_ai_document_types(code)').order('extension').then(({ data }) => setFormats(data || []))` |
| src\app\(dashboard)\settings\ai-providers\RoutingManager.tsx | 201 | BUSINESS_TABLE_IN_MASTER | `lyntraSupabase.from('eth_ai_document_types').select('*').eq('is_active', true).then(({ data }) => setTypes(data || []))` |
| src\app\(dashboard)\settings\ai-providers\RoutingManager.tsx | 219 | BUSINESS_TABLE_IN_MASTER | `? await lyntraSupabase.from('eth_ai_document_formats').update(payload).eq('id', editing.id)` |
| src\app\(dashboard)\settings\ai-providers\RoutingManager.tsx | 220 | BUSINESS_TABLE_IN_MASTER | `: await lyntraSupabase.from('eth_ai_document_formats').insert(payload)` |
| src\app\(dashboard)\settings\roles\page.tsx | 30 | BUSINESS_TABLE_IN_MASTER | `const { data } = await lyntraSupabase.from('eth_roles').select('*').order('created_at', { ascending: false })` |
| src\app\(dashboard)\settings\roles\page.tsx | 127 | BUSINESS_TABLE_IN_MASTER | `const { error } = await lyntraSupabase.from('eth_roles').delete().eq('id', id)` |
| src\app\(dashboard)\settings\users\page.tsx | 62 | BUSINESS_TABLE_IN_MASTER | `const { data: usersData } = await supabase.from('eth_users').select('*').order('created_at', { ascending: false })` |
| src\app\(dashboard)\settings\users\page.tsx | 65 | BUSINESS_TABLE_IN_MASTER | `const { data: rolesData } = await supabase.from('eth_roles').select('*')` |
| src\app\(dashboard)\settings\users\page.tsx | 69 | BUSINESS_TABLE_IN_MASTER | `const { data: companiesData } = await supabase.from('eth_companies').select('*').order('name')` |
| src\app\(dashboard)\settings\users\page.tsx | 73 | BUSINESS_TABLE_IN_MASTER | `const { data: groupsData } = await supabase.from('eth_business_groups').select('*').order('name')` |
| src\app\(dashboard)\settings\users\page.tsx | 91 | BUSINESS_TABLE_IN_MASTER | `const { data: r } = await supabase.from('eth_user_roles').select('user_id, role_id')` |
| src\app\(dashboard)\settings\users\page.tsx | 93 | BUSINESS_TABLE_IN_MASTER | `const { data: c } = await supabase.from('eth_user_companies').select('user_id, company_id')` |
| src\app\(dashboard)\settings\users\page.tsx | 95 | BUSINESS_TABLE_IN_MASTER | `const { data: g } = await supabase.from('eth_user_groups').select('user_id, group_id')` |
| src\app\(dashboard)\settings\users\page.tsx | 227 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_users').delete().eq('id', id)` |
| src\app\(dashboard)\tesoreria\bancos\productos\page.tsx | 69 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_financial_products").select("*").eq("company_id", activeCompanyId).order("created_at", { ascending: false }),` |
| src\app\(dashboard)\tesoreria\bancos\productos\page.tsx | 70 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_product_types").select("id, name"),` |
| src\app\(dashboard)\tesoreria\bancos\productos\page.tsx | 71 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_bank_accounts").select("id, bank_id, bank_name, iban"),` |
| src\app\(dashboard)\tesoreria\bancos\productos\page.tsx | 72 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_banks").select("id, name")` |
| src\app\(dashboard)\tools\connectors\page.tsx | 151 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_external_connectors').update({` |
| src\app\(dashboard)\tools\connectors\page.tsx | 157 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_external_connectors').update({` |
| src\app\(dashboard)\tools\import\page.tsx | 55 | BUSINESS_TABLE_IN_MASTER | `const { data } = await lyntraSupabase.from('eth_companies').select('id, name').in('id', allowedCompanyIds)` |
| src\app\(dashboard)\tools\import\page.tsx | 191 | BUSINESS_TABLE_IN_MASTER | `const { error } = await lyntraSupabase.from('eth_treasury_movements').insert(movementsToInsert)` |
| src\app\(dashboard)\treasury\ai-categorization\page.tsx | 44 | BUSINESS_TABLE_IN_MASTER | `const { data: cats } = await lyntraSupabase.from('eth_categories').select('*')` |
| src\app\(dashboard)\treasury\ai-categorization\page.tsx | 47 | BUSINESS_TABLE_IN_MASTER | `const { data: tgs } = await lyntraSupabase.from('eth_tags').select('*')` |
| src\app\(dashboard)\treasury\ai-categorization\page.tsx | 142 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_ai_logs').insert([{` |
| src\app\(dashboard)\treasury\page.tsx | 84 | BUSINESS_TABLE_IN_MASTER | `const { data } = await lyntraSupabase.from('eth_categories').select('*').order('name')` |
| src\app\(dashboard)\treasury\page.tsx | 93 | BUSINESS_TABLE_IN_MASTER | `const { data } = await lyntraSupabase.from('eth_companies').select('id, name').in('id', allowedCompanyIds)` |
| src\app\(dashboard)\treasury\page.tsx | 142 | BUSINESS_TABLE_IN_MASTER | `const { data: policy } = await lyntraSupabase.from('eth_ai_policies').select('*').limit(1).maybeSingle();` |
| src\app\(dashboard)\treasury\page.tsx | 149 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_ai_policies').update({ is_active: true }).eq('id', policy.id);` |
| src\app\(dashboard)\treasury\page.tsx | 155 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_ai_policies').update({ allowed_areas: newAreas }).eq('id', policy.id);` |
| src\app\(dashboard)\treasury\page.tsx | 163 | BUSINESS_TABLE_IN_MASTER | `const { data: newPolicy } = await lyntraSupabase.from('eth_ai_policies').insert([{` |
| src\app\(dashboard)\treasury\page.tsx | 177 | BUSINESS_TABLE_IN_MASTER | `const { data: provider } = await lyntraSupabase.from('eth_ai_providers').select('id').limit(1).maybeSingle();` |
| src\app\(dashboard)\treasury\page.tsx | 182 | BUSINESS_TABLE_IN_MASTER | `const { data: newProvider } = await lyntraSupabase.from('eth_ai_providers').insert([{` |
| src\app\(dashboard)\treasury\page.tsx | 194 | BUSINESS_TABLE_IN_MASTER | `const { data: assistant } = await lyntraSupabase.from('eth_virtual_assistants').select('*').limit(1).maybeSingle();` |
| src\app\(dashboard)\treasury\page.tsx | 201 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_virtual_assistants').update({ is_active: true }).eq('id', assistant.id);` |
| src\app\(dashboard)\treasury\page.tsx | 206 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_virtual_assistants').update({` |
| src\app\(dashboard)\treasury\page.tsx | 214 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('eth_virtual_assistants').insert([{` |
| src\app\(dashboard)\treasury\page.tsx | 229 | BUSINESS_TABLE_IN_MASTER | `const { error } = await lyntraSupabase.from('eth_ai_policies').update({ is_active: newValue }).eq('id', aiPolicy.id)` |
| src\app\(dashboard)\treasury\reconciliation\page.tsx | 48 | BUSINESS_TABLE_IN_MASTER | `const { data } = await lyntraSupabase.from('eth_bank_accounts').select('*')` |
| src\app\api\brain\command\route.ts | 40 | BUSINESS_TABLE_IN_MASTER | `await supabase.from("brain_messages").delete().eq("id", processingMessageId);` |
| src\app\api\brain\command\route.ts | 44 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from("brain_messages").insert({` |
| src\app\api\governance\catalogs\route.ts | 23 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_roles").select("id, code, name, scope, security_level").order("name"),` |
| src\app\api\governance\catalogs\route.ts | 24 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_departments").select("id, name, code").order("name"),` |
| src\app\api\governance\catalogs\route.ts | 25 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_companies").select("id, name, code, legal_name, is_active").order("name")` |
| src\app\api\governance\permissions\route.ts | 61 | BUSINESS_TABLE_IN_MASTER | `const { data: role } = await supabase.from("eth_roles").select("*").eq("id", roleId).single();` |
| src\app\api\governance\permissions\route.ts | 67 | BUSINESS_TABLE_IN_MASTER | `await supabase.from("eth_role_permissions").delete().eq("role_id", roleId);` |
| src\app\api\governance\permissions\route.ts | 79 | BUSINESS_TABLE_IN_MASTER | `const { error: insErr } = await supabase.from("eth_role_permissions").insert(inserts);` |
| src\app\api\governance\roles\route.ts | 117 | BUSINESS_TABLE_IN_MASTER | `const { data: role } = await supabase.from("eth_roles").select("*").eq("id", id).single();` |
| src\app\api\kanban\cards\[id]\route.ts | 128 | BUSINESS_TABLE_IN_MASTER | `const { data: rec } = await supabase.from("eth_kanban_tasks").select("company_id").eq("id", id).maybeSingle();` |
| src\app\api\kanban\tasks\[id]\calendar-sync\route.ts | 57 | BUSINESS_TABLE_IN_MASTER | `await supabase.from("eth_activity_log").insert({` |
| src\app\api\masters\categories\route.ts | 26 | BUSINESS_TABLE_IN_MASTER | `let query = supabase.from("eth_master_categories").select("*");` |
| src\app\api\masters\tags\delete\route.ts | 64 | BUSINESS_TABLE_IN_MASTER | `// Existing code used hard delete: supabase.from('eth_tags').delete().` |
| src\app\api\treasury\movements\route.ts | 30 | BUSINESS_TABLE_IN_MASTER | `let q = supabase.from("eth_bank_transactions").select(selectStr);` |
| src\components\budgets\IntercompanyConsolidationReport.tsx | 34 | BUSINESS_TABLE_IN_MASTER | `const { data: cos } = await lyntraSupabase.from('eth_companies').select('id, name');` |
| src\components\budgets\IntercompanyRulesPanel.tsx | 113 | BUSINESS_TABLE_IN_MASTER | `supabase.from("eth_companies").select("id, name").order("name"),` |
| src\contexts\CompanyContext.tsx | 131 | BUSINESS_TABLE_IN_MASTER | `let q = supabase.from("eth_companies").select("*").order("name", { ascending: true });` |
| src\lib\ai-routing.ts | 97 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_ai_document_types').select('*').eq('is_active', true),` |
| src\lib\ai-routing.ts | 98 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_ai_document_formats').select('*').eq('is_active', true),` |
| src\lib\ai-routing.ts | 99 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_ai_model_document_schemas')` |
| src\lib\ai-service.ts | 99 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_ai_document_types').select('*').eq('is_active', true),` |
| src\lib\ai-service.ts | 100 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_ai_document_formats').select('*').eq('is_active', true),` |
| src\lib\ai-service.ts | 101 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_ai_model_document_schemas')` |
| src\lib\ai-service.ts | 152 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_categories').select('id, name, type').eq('company_id', companyId),` |
| src\lib\ai-service.ts | 153 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_tags').select('id, name, color').eq('company_id', companyId),` |
| src\lib\ai-service.ts | 154 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_companies').select('id, name, tax_id'),` |
| src\lib\ai-service.ts | 155 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_groups').select('id, name'),` |
| src\lib\ai-service.ts | 156 | BUSINESS_TABLE_IN_MASTER | `supabase.from('eth_attachments').select('file_path, file_name, content_type').eq('entity_id', movement.id).eq('entity_type', 'MOVEMENT'),` |
| src\lib\ai-service.ts | 157 | BUSINESS_TABLE_IN_MASTER | `movement.account_id ? supabase.from('eth_bank_accounts').select('id, bank_name, account_number').eq('id', movement.account_id).single() : { data: null }` |
| src\lib\ai-service.ts | 564 | BUSINESS_TABLE_IN_MASTER | `const { data: newCat } = await supabase.from('eth_categories').insert({` |
| src\lib\ai-service.ts | 582 | BUSINESS_TABLE_IN_MASTER | `const { data: newTag } = await supabase.from('eth_tags').insert({` |
| src\lib\ai-service.ts | 643 | BUSINESS_TABLE_IN_MASTER | `await supabase.from('eth_ai_logs').update({` |
| src\lib\ai-service.ts | 659 | BUSINESS_TABLE_IN_MASTER | `await supabase.from('eth_ai_logs').update({` |
| src\lib\audit.ts | 71 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from("eth_activity_log").insert({` |
| src\lib\brain\api.ts | 59 | BUSINESS_TABLE_IN_MASTER | `lyntraSupabase.from("brain_thread_members").select("*").eq("thread_id", threadId).eq("is_active", true),` |
| src\lib\brain\api.ts | 60 | BUSINESS_TABLE_IN_MASTER | `lyntraSupabase.from("brain_linked_entities").select("*").eq("thread_id", threadId)` |
| src\lib\brain\api.ts | 93 | BUSINESS_TABLE_IN_MASTER | `const { data: nodes } = await lyntraSupabase.from('brain_graph_nodes')` |
| src\lib\brain\api.ts | 120 | BUSINESS_TABLE_IN_MASTER | `const threadRes = await lyntraSupabase.from("brain_threads").select("company_id").eq("id", threadId).single();` |
| src\lib\brain\automation.ts | 141 | BUSINESS_TABLE_IN_MASTER | `result = await lyntraSupabase.from('brain_jobs').insert({` |
| src\lib\brain\automation.ts | 188 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from("brain_automation_execution_logs").insert({` |
| src\lib\brain\budget-core.service.ts | 139 | BUSINESS_TABLE_IN_MASTER | `this.supabase.from('eth_budget_lines').select('*').eq('version_id', versionId),` |
| src\lib\brain\budget-core.service.ts | 140 | BUSINESS_TABLE_IN_MASTER | `this.supabase.from('eth_budget_periods').select('*').eq('version_id', versionId).order('start_date'),` |
| src\lib\brain\budget-core.service.ts | 141 | BUSINESS_TABLE_IN_MASTER | `this.supabase.from('eth_budget_scenarios').select('*').eq('version_id', versionId),` |
| src\lib\brain\budget-core.service.ts | 142 | BUSINESS_TABLE_IN_MASTER | `this.supabase.from('eth_budget_allocations').select('*').in('line_id',` |
| src\lib\brain\budget-core.service.ts | 143 | BUSINESS_TABLE_IN_MASTER | `(await this.supabase.from('eth_budget_lines').select('id').eq('version_id', versionId)).data?.map(l => l.id) || []` |
| src\lib\brain\copilots.ts | 10 | BUSINESS_TABLE_IN_MASTER | `let query = lyntraSupabase.from('brain_copilot_profiles').select('*');` |
| src\lib\brain\effectiveness-scoring.service.ts | 18 | BUSINESS_TABLE_IN_MASTER | `lyntraSupabase.from('brain_learning_signals')` |
| src\lib\brain\job-dispatcher.ts | 61 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('brain_job_events').insert({` |
| src\lib\brain\job-dispatcher.ts | 84 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('brain_job_events').insert({` |
| src\lib\brain\job-dispatcher.ts | 100 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('brain_job_events').insert({` |
| src\lib\brain\job-runner.ts | 77 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from('brain_job_events').insert({` |
| src\lib\brain\policy-simulator.ts | 36 | BUSINESS_TABLE_IN_MASTER | `const { data } = await supabase.from('eth_ai_logs').select('*').limit(50).order('created_at', { ascending: false });` |
| src\lib\brain\policy-simulator.ts | 39 | BUSINESS_TABLE_IN_MASTER | `const { data } = await supabase.from('eth_bank_transactions').select('*').limit(50).order('created_at', { ascending: false });` |
| src\lib\brain\uploads.ts | 145 | BUSINESS_TABLE_IN_MASTER | `await lyntraSupabase.from("brain_message_attachments").update({ upload_status: 'failed' }).eq("id", attachmentId);` |
| src\lib\brain\uploads.ts | 187 | BUSINESS_TABLE_IN_MASTER | `lyntraSupabase.from("brain_messages").select("id").eq("thread_id", threadId)` |
| src\lib\supabase-tenant.ts | 45 | BUSINESS_TABLE_IN_MASTER | `*   const { data } = await lyntraSupabase.from('brain_policy_registry').select('*');` |
| src\lib\treasury\services\budget-control.service.ts | 121 | BUSINESS_TABLE_IN_MASTER | `const { data: line } = await supabase.from('eth_budget_lines').select('label').eq('id', lineId).single();` |
| src\scripts\test_intercompany_logic.ts | 8 | BUSINESS_TABLE_IN_MASTER | `const { data: companies } = await supabase.from('eth_companies').select('id, name').limit(3);` |
| src\scripts\test_intercompany_logic.ts | 51 | BUSINESS_TABLE_IN_MASTER | `const { data: period } = await supabase.from('eth_budget_periods').select('id').limit(1).single();` |
| src\scripts\test_intercompany_logic.ts | 53 | BUSINESS_TABLE_IN_MASTER | `await supabase.from('eth_budget_allocations').upsert({` |
| src\scripts\test_intercompany_logic.ts | 56 | BUSINESS_TABLE_IN_MASTER | `scenario_id: (await supabase.from('eth_budget_scenarios').select('id').limit(1).single()).data?.id,` |
| src\scripts\verify_bloque_b.ts | 11 | BUSINESS_TABLE_IN_MASTER | `const { data: departments, error: errDept } = await supabase.from('eth_departments').select('id, code, name, company_id');` |
| src\scripts\verify_bloque_b.ts | 26 | BUSINESS_TABLE_IN_MASTER | `const { data: userComps, error: errUc } = await supabase.from('eth_user_companies').select('id, user_id, company_id, role_in_company, is_default, status, department_id, joined_at');` |
| src\scripts\verify_bloque_b.ts | 45 | BUSINESS_TABLE_IN_MASTER | `const { data: userCompsV, error: errUcV } = await supabase.from('eth_user_companies_v').select('id, role_in_co').limit(1);` |
| src\scripts\verify_bloque_b.ts | 58 | BUSINESS_TABLE_IN_MASTER | `const { data: udms, error: errUdm } = await supabase.from('eth_user_dept_memberships').select('id, user_id, department_id, is_primary');` |
| src\src\actions\bank-cards.ts | 64 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_card_types').insert({` |
| src\src\actions\bank-cards.ts | 77 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_card_types').update({` |
| src\src\actions\bank-cards.ts | 91 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_card_types').delete().eq('id', id)` |
| src\src\actions\bank-cards.ts | 118 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_bank_cards').insert({` |
| src\src\actions\bank-cards.ts | 135 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_bank_cards').update({` |
| src\src\actions\bank-cards.ts | 153 | BUSINESS_TABLE_IN_MASTER | `const { error } = await supabase.from('eth_bank_cards').delete().eq('id', id)` |
| src\src\contexts\AuthContext.tsx | 133 | BUSINESS_TABLE_IN_MASTER | `const { data: allCompanies } = await lyntraSupabase.from('eth_companies').select('id')` |
| src\src\contexts\AuthContext.tsx | 138 | BUSINESS_TABLE_IN_MASTER | `const { data: allGroups } = await lyntraSupabase.from('eth_business_groups').select('id')` |
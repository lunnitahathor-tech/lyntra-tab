# INVENTARIO DE BASE DE DATOS SUPABASE

## 1. TABLAS CORE (Candidatas a Canonical)
### `cf_13_week_forecast`
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `week_start`: string 
- `total_amount`: number 
- `expected_amount`: number 

### `cf_alerts`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `scenario_id`: string Note: This is a Foreign Key to `cf_scenarios.id`.<fk table='cf_scenarios' column='id'/>
- `alert_type`: string 
- `threshold_amount`: number 
- `window_days`: integer 
- `severity`: string 
- `status`: string 
- `title`: string 
- `message`: string 
- `data`:  
- `created_by`: string 
- `updated_by`: string 
- `created_at`: string 
- `updated_at`: string 

### `cf_audit_logs`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `actor_user_id`: string 
- `entity`: string 
- `entity_id`: string 
- `action`: string 
- `before`:  
- `after`:  
- `created_at`: string 

### `cf_categories`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `code`: string 
- `name`: string 
- `type`: string 
- `parent_id`: string Note: This is a Foreign Key to `cf_categories.id`.<fk table='cf_categories' column='id'/>
- `sort_order`: integer 
- `is_active`: boolean 
- `created_by`: string 
- `updated_by`: string 
- `created_at`: string 
- `updated_at`: string 

### `cf_forecast_lines`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `snapshot_id`: string Note: This is a Foreign Key to `cf_snapshots.id`.<fk table='cf_snapshots' column='id'/>
- `category_id`: string Note: This is a Foreign Key to `cf_categories.id`.<fk table='cf_categories' column='id'/>
- `bank_account_id`: string Note: This is a Foreign Key to `bank_accounts.id`.<fk table='bank_accounts' column='id'/>
- `driver_type`: string 
- `amount`: number 
- `currency`: string 
- `due_date`: string 
- `probability`: number 
- `meta`:  
- `created_by`: string 
- `updated_by`: string 
- `created_at`: string 
- `updated_at`: string 

### `cf_rules`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `match_type`: string 
- `pattern`: string 
- `category_id`: string Note: This is a Foreign Key to `cf_categories.id`.<fk table='cf_categories' column='id'/>
- `priority`: integer 
- `is_active`: boolean 
- `notes`: string 
- `created_by`: string 
- `updated_by`: string 
- `created_at`: string 
- `updated_at`: string 

### `cf_scenarios`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `name`: string 
- `is_base`: boolean 
- `is_active`: boolean 
- `created_by`: string 
- `updated_by`: string 
- `created_at`: string 
- `updated_at`: string 

### `cf_snapshots`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `scenario_id`: string Note: This is a Foreign Key to `cf_scenarios.id`.<fk table='cf_scenarios' column='id'/>
- `snapshot_date`: string 
- `is_locked`: boolean 
- `is_active`: boolean 
- `notes`: string 
- `created_by`: string 
- `updated_by`: string 
- `created_at`: string 
- `updated_at`: string 

### `cf_weekly_forecast`
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `week_start`: string 
- `total_amount`: number 
- `expected_amount`: number 

### `eth_activity_log`
- `id`: string Note: This is a Primary Key.<pk/>
- `title`: string 
- `message`: string 
- `type`: string 
- `href`: string 
- `is_read`: boolean 
- `created_at`: string 
- `user_id`: string 
- `company_id`: string 
- `meta`:  
- `updated_at`: string 

### `eth_analytics_refresh_queue`
- `id`: integer Note: This is a Primary Key.<pk/>
- `event`: string 
- `created_at`: string 
- `processed_at`: string 

### `eth_approval_workflows`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `entity_type`: string 
- `entity_id`: string 
- `requested_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `approver_id`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `status`: string 
- `reason`: string 
- `expires_at`: string 
- `resolved_at`: string 
- `created_at`: string 

### `eth_bank_accounts`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `bank_name`: string 
- `bank_logo_url`: string 
- `account_name`: string 
- `account_type`: string 
- `iban`: string 
- `swift_bic`: string 
- `currency`: string 
- `current_balance`: number 
- `credit_limit`: number 
- `is_active`: boolean 
- `sync_status`: string 
- `created_at`: string 
- `updated_at`: string 

### `eth_bank_products`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `name`: string 
- `bank_name`: string 
- `iban`: string 
- `iban_norm`: string 
- `currency`: string 
- `product_type`: string 
- `current_balance`: number 
- `is_active`: boolean 
- `updated_at`: string 
- `type`: string 
- `created_at`: string 

### `eth_bank_transactions`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `product_id`: string Note: This is a Foreign Key to `eth_bank_products.id`.<fk table='eth_bank_products' column='id'/>
- `amount`: number 
- `description`: string 
- `posted_at`: string 
- `created_at`: string 

### `eth_banks`
- `id`: string Note: This is a Primary Key.<pk/>
- `bank_name`: string 
- `bic_swift`: string 
- `country`: string 
- `logo_url`: string 
- `notes`: string 

### `eth_bi_monthly_cashflow`
- `company_id`: string 
- `month_start`: string 
- `smart_tag`: string 
- `inflow`: number 
- `outflow`: number 
- `net_amount`: number 

### `eth_bi_monthly_cashflow_mv`
- `company_id`: string 
- `month_start`: string 
- `smart_tag`: string 
- `inflow`: number 
- `outflow`: number 
- `net_amount`: number 

### `eth_cashflow_categories`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `kind`: string 
- `code`: string 
- `name`: string 
- `description`: string 
- `color`: string 
- `icon`: string 
- `sort_order`: integer 
- `is_system`: boolean 
- `is_active`: boolean 
- `created_at`: string 
- `updated_at`: string 

### `eth_cashflow_rules`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `name`: string 
- `kind`: string 
- `target_field`: string 
- `match_mode`: string 
- `pattern`: string 
- `is_case_sensitive`: boolean 
- `category_id`: string 
- `subcategory_id`: string 
- `priority`: integer 
- `is_active`: boolean 
- `created_at`: string 
- `updated_at`: string 

### `eth_cashflow_subcategories`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `category_id`: string Note: This is a Foreign Key to `eth_cashflow_categories.id`.<fk table='eth_cashflow_categories' column='id'/>
- `code`: string 
- `name`: string 
- `sort_order`: integer 
- `is_system`: boolean 
- `is_active`: boolean 
- `created_at`: string 
- `updated_at`: string 

### `eth_cashflow_tx_classifications`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `tx_id`: string 
- `source`: string 
- `kind`: string 
- `category_id`: string 
- `subcategory_id`: string 
- `rule_id`: string 
- `confidence`: number 
- `notes`: string 
- `classified_at`: string 
- `created_at`: string 
- `updated_at`: string 

### `eth_companies`
- `id`: string Note: This is a Primary Key.<pk/>
- `name`: string 
- `cif`: string 
- `logo_url`: string 
- `is_active`: boolean 
- `created_at`: string 
- `code`: string 
- `updated_at`: string 
- `legal_name`: string 
- `tax_regime`: string 
- `base_currency`: string 
- `timezone`: string 
- `fiscal_start_month`: integer 
- `metadata`:  
- `deleted_at`: string 

### `eth_company_documents`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `doc_category`: string 
- `doc_name`: string 
- `file_url`: string 
- `created_at`: string 
- `updated_at`: string 

### `eth_company_participations`
- `id`: string Note: This is a Primary Key.<pk/>
- `parent_company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `child_company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `participation_percentage`: number 
- `control_type`: string 
- `created_at`: string 
- `updated_at`: string 

### `eth_departments`
- `id`: string Note: This is a Primary Key.<pk/>
- `name`: string 
- `manager_name`: string 
- `company_ids`: array 
- `description`: string 
- `created_at`: string 
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `parent_id`: string Note: This is a Foreign Key to `eth_departments.id`.<fk table='eth_departments' column='id'/>
- `code`: string 
- `metadata`:  
- `is_active`: boolean 
- `deleted_at`: string 
- `updated_at`: string 

### `eth_failed_logins`
- `id`: string Note: This is a Primary Key.<pk/>
- `identifier`: string 
- `ip_address`: string 
- `reason`: string 
- `user_id`: string 
- `created_at`: string 

### `eth_groups`
- `id`: string Note: This is a Primary Key.<pk/>
- `name`: string 
- `slug`: string 
- `description`: string 
- `is_active`: boolean 
- `created_at`: string 
- `updated_at`: string 

### `eth_job_queue`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `job_type`: string 
- `status`: string 
- `payload`:  
- `result`:  
- `error_details`: string 
- `attempts`: integer 
- `max_attempts`: integer 
- `run_at`: string 
- `completed_at`: string 
- `created_at`: string 
- `created_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `priority`: integer 
- `locked_at`: string 
- `locked_by`: string 
- `next_retry_at`: string 
- `last_error_at`: string 
- `backoff_base_sec`: integer 
- `backoff_max_sec`: integer 

### `eth_kanban_boards`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `name`: string 
- `description`: string 
- `is_active`: boolean 
- `security_level`: integer 
- `settings`:  
- `created_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `created_at`: string 
- `updated_at`: string 

### `eth_kanban_checklists`
- `id`: string Note: This is a Primary Key.<pk/>
- `task_id`: string Note: This is a Foreign Key to `eth_kanban_tasks.id`.<fk table='eth_kanban_tasks' column='id'/>
- `title`: string 
- `is_completed`: boolean 
- `position`: integer 
- `created_at`: string 

### `eth_kanban_columns`
- `id`: string Note: This is a Primary Key.<pk/>
- `board_id`: string Note: This is a Foreign Key to `eth_kanban_boards.id`.<fk table='eth_kanban_boards' column='id'/>
- `name`: string 
- `position`: integer 
- `color`: string 
- `wip_limit`: integer 
- `is_done`: boolean 
- `created_at`: string 
- `updated_at`: string 

### `eth_kanban_task_assignees`
- `task_id`: string Note: This is a Primary Key.<pk/> This is a Foreign Key to `eth_kanban_tasks.id`.<fk table='eth_kanban_tasks' column='id'/>
- `user_id`: string Note: This is a Primary Key.<pk/> This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `assigned_at`: string 

### `eth_kanban_task_comments`
- `id`: string Note: This is a Primary Key.<pk/>
- `task_id`: string Note: This is a Foreign Key to `eth_kanban_tasks.id`.<fk table='eth_kanban_tasks' column='id'/>
- `author_id`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `body`: string 
- `created_at`: string 

### `eth_kanban_tasks`
- `id`: string Note: This is a Primary Key.<pk/>
- `board_id`: string Note: This is a Foreign Key to `eth_kanban_boards.id`.<fk table='eth_kanban_boards' column='id'/>
- `column_id`: string Note: This is a Foreign Key to `eth_kanban_columns.id`.<fk table='eth_kanban_columns' column='id'/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `title`: string 
- `description`: string 
- `priority`: string 
- `position`: integer 
- `start_date`: string 
- `due_date`: string 
- `completed_at`: string 
- `calendar_meta`:  Almacena datos de sincronización con iCal/Google Calendar.
- `ai_metadata`:  Puntuación de complejidad y sugerencias generadas por la IA.
- `is_archived`: boolean 
- `created_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `created_at`: string 
- `updated_at`: string 
- `assignee_id`: string 
- `progress`: integer 
- `is_waiting`: boolean 
- `is_private`: boolean 
- `meta`:  
- `position_n`: number 

### `eth_notifications`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `user_id`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `title`: string 
- `message`: string 
- `type`: string 
- `is_read`: boolean 
- `created_at`: string 

### `eth_permissions`
- `action_key`: string Note: This is a Primary Key.<pk/>
- `module`: string 
- `description`: string 
- `min_sec_level`: integer 
- `is_critical`: boolean 
- `created_at`: string 
- `updated_at`: string 

### `eth_reconciliations`
- `id`: string Note: This is a Primary Key.<pk/>
- `movement_id`: string Note: This is a Foreign Key to `eth_bank_transactions.id`.<fk table='eth_bank_transactions' column='id'/>
- `target_id`: string 
- `target_type`: string 
- `confidence_score`: number 
- `matching_rule`: string 
- `status`: string 
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `group_id`: string Note: This is a Foreign Key to `eth_groups.id`.<fk table='eth_groups' column='id'/>
- `created_at`: string 
- `metadata`:  

### `eth_schema_version`
- `id`: integer Note: This is a Primary Key.<pk/>
- `version`: string 
- `applied_at`: string 
- `notes`: string 

### `eth_system_errors`
- `id`: string Note: This is a Primary Key.<pk/>
- `severity`: string 
- `source`: string 
- `message`: string 
- `stack`: string 
- `user_id`: string 
- `resource_key`: string 
- `created_at`: string 

### `eth_tax_rates`
- `id`: string Note: This is a Primary Key.<pk/>
- `name`: string 
- `percentage`: number 
- `type`: string 
- `is_active`: boolean 

### `eth_user_companies`
- `user_id`: string Note: This is a Primary Key.<pk/> This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `company_id`: string Note: This is a Primary Key.<pk/> This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `role_in_co`: string 
- `permissions`:  
- `is_primary`: boolean 
- `joined_at`: string 
- `created_at`: string 
- `updated_at`: string 
- `is_active`: boolean 
- `status`: string 
- `deleted_at`: string 

### `eth_user_company_access`
- `user_id`: string Note: This is a Primary Key.<pk/> This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `company_id`: string Note: This is a Primary Key.<pk/> This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `role_in_co`: string 
- `permissions`:  
- `is_primary`: boolean 
- `joined_at`: string 
- `created_at`: string 
- `updated_at`: string 
- `is_active`: boolean 
- `status`: string 
- `deleted_at`: string 

### `eth_user_notes`
- `id`: string Note: This is a Primary Key.<pk/>
- `user_id`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `title`: string 
- `body`: string 
- `repeat_pattern`: string 
- `target_date`: string 
- `is_done`: boolean 
- `done_at`: string 
- `created_at`: string 
- `updated_at`: string 

### `eth_users`
- `id`: string Note: This is a Primary Key.<pk/>
- `email`: string 
- `full_name`: string 
- `role`: string 
- `security_level`: integer 
- `preferred_language`: string 
- `avatar_url`: string 
- `created_at`: string 
- `timezone`: string 
- `user_settings`:  
- `supabase_user_id`: string 
- `last_login_at`: string 
- `is_active`: boolean 
- `updated_at`: string 
- `metadata`:  
- `deleted_at`: string 

### `eth_virtual_assistants`
- `id`: string Note: This is a Primary Key.<pk/>
- `name`: string 
- `description`: string 
- `model`: string 
- `temperature`: number 
- `is_active`: boolean 
- `created_at`: string 
- `updated_at`: string 
- `provider`: string 
- `max_tokens`: integer 
- `owner_user_id`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `config`:  

## 2. TABLAS POTENCIALMENTE LEGACY
### `alert_comments`
- `id`: string Note: This is a Primary Key.<pk/>
- `alert_id`: string Note: This is a Foreign Key to `treasury_alerts.id`.<fk table='treasury_alerts' column='id'/>
- `user_id`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `action_type`: string 
- `content`: string 
- `created_at`: string 

### `bank_accounts`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `name`: string 
- `bank_name`: string 
- `iban`: string 
- `currency`: string 
- `type`: string 
- `is_active`: boolean 
- `opening_balance`: number 
- `current_balance`: number 
- `created_at`: string 
- `updated_at`: string 
- `iban_norm`: string 
- `code`: string 
- `account_name`: string 
- `created_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `updated_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>

### `bank_connections`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `provider`: string 
- `provider_ref`: string 
- `status`: string 
- `last_sync_at`: string 
- `meta`:  
- `created_at`: string 
- `updated_at`: string 

### `bank_reconciliation_links`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `bank_transaction_id`: string Note: This is a Foreign Key to `bank_transactions.id`.<fk table='bank_transactions' column='id'/>
- `target_table`: string 
- `target_id`: string 
- `match_type`: string 
- `confidence`: number 
- `note`: string 
- `created_at`: string 
- `updated_at`: string 

### `bank_statements`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `bank_account_id`: string Note: This is a Foreign Key to `bank_accounts.id`.<fk table='bank_accounts' column='id'/>
- `period_start`: string 
- `period_end`: string 
- `source`: string 
- `import_ref`: string 
- `checksum`: string 
- `meta`:  
- `created_at`: string 
- `updated_at`: string 

### `bank_transactions`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `bank_account_id`: string Note: This is a Foreign Key to `bank_accounts.id`.<fk table='bank_accounts' column='id'/>
- `statement_id`: string Note: This is a Foreign Key to `bank_statements.id`.<fk table='bank_statements' column='id'/>
- `booking_date`: string 
- `value_date`: string 
- `amount`: number 
- `currency`: string 
- `description`: string 
- `counterparty`: string 
- `reference`: string 
- `category`: string 
- `tags`: array 
- `external_id`: string 
- `hash_norm`: string 
- `is_reconciled`: boolean 
- `reconciled_at`: string 
- `meta`:  
- `created_at`: string 
- `updated_at`: string 
- `posted_at`: string 
- `raw`:  
- `created_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `updated_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>

### `boards`
- `id`: string Note: This is a Primary Key.<pk/>
- `name`: string 
- `board_color`: string 
- `owner_id`: string Note: This is a Foreign Key to `profiles.id`.<fk table='profiles' column='id'/>
- `company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `created_at`: string 

### `cash_balances`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string 
- `bank_account_id`: string Note: This is a Foreign Key to `bank_accounts.id`.<fk table='bank_accounts' column='id'/>
- `value_date`: string 
- `as_of`: string 
- `balance_type`: string 
- `amount`: number 
- `currency`: string 
- `available_amount`: number 

### `companies`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_code`: string 
- `name`: string 
- `tax_id`: string 
- `address`: string 
- `phone`: string 
- `created_at`: string 
- `updated_at`: string 

### `credit_limits`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string 
- `bank_account_id`: string Note: This is a Foreign Key to `bank_accounts.id`.<fk table='bank_accounts' column='id'/>
- `limit_amount`: number 
- `utilized_amount`: number 
- `expiration_date`: string 
- `min_balance_required`: number 

### `intercompany_ops`
- `id`: string Note: This is a Primary Key.<pk/>
- `sender_company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `receiver_company_id`: string Note: This is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>
- `task_id`: string Note: This is a Foreign Key to `tasks.id`.<fk table='tasks' column='id'/>
- `description`: string 
- `base_amount`: number 
- `interest_pct`: number 
- `total_amount`: number 
- `status`: string 
- `created_at`: string 

### `kanban_tasks`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string Note: This is a Foreign Key to `eth_companies.id`.<fk table='eth_companies' column='id'/>
- `department`: string 
- `board`: string 
- `status`: string 
- `created_at`: string 
- `completed_at`: string 
- `due_at`: string 
- `metadata`:  

### `kanban_tasks__table_backup`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string 
- `department`: string 
- `board`: string 
- `status`: string 
- `created_at`: string 
- `completed_at`: string 
- `due_at`: string 
- `metadata`:  

### `known_flows`
- `id`: string Note: This is a Primary Key.<pk/>
- `company_id`: string 
- `bank_account_id`: string Note: This is a Foreign Key to `bank_accounts.id`.<fk table='bank_accounts' column='id'/>
- `flow_direction`: string 
- `expected_value_date`: string 
- `amount`: number 
- `currency`: string 
- `status`: string 
- `source_system`: string 

### `profiles`
- `id`: string Note: This is a Primary Key.<pk/>
- `email`: string 
- `full_name`: string 
- `profile_color`: string 
- `security_level`: integer 
- `avatar_url`: string 
- `updated_at`: string 

### `tasks`
- `id`: string Note: This is a Primary Key.<pk/>
- `board_id`: string Note: This is a Foreign Key to `boards.id`.<fk table='boards' column='id'/>
- `title`: string 
- `observations`: string 
- `priority`: string 
- `assigned_to`: string Note: This is a Foreign Key to `profiles.id`.<fk table='profiles' column='id'/>
- `start_date`: string 
- `end_date`: string 
- `created_at`: string 

### `treasury_alerts`
- `id`: string Note: This is a Primary Key.<pk/>
- `title`: string 
- `description`: string 
- `severity`: string 
- `status`: string 
- `amount`: number 
- `due_date`: string 
- `bank_account_id`: string 
- `assigned_to`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `resolved_by`: string Note: This is a Foreign Key to `eth_users.id`.<fk table='eth_users' column='id'/>
- `resolved_at`: string 
- `created_at`: string 
- `updated_at`: string 

### `users`
- `id`: string Note: This is a Primary Key.<pk/>
- `email`: string 
- `name`: string 
- `password`: string 
- `image`: string 
- `resetToken`: string 
- `resetTokenExpiry`: string 
- `created_at`: string 

## 3. VISTAS
- `eth_v_bank_concentration`
- `eth_v_bank_tx_normalized`
- `eth_v_bi_liquidity_trend`
- `eth_v_calendar_events`
- `eth_v_cash_runway`
- `eth_v_cash_total`
- `eth_v_kanban_bi`
- `eth_v_smart_tag_spend`
- `v_eth_users_es`
- `view_banking_dashboard`
- `view_cashflow_monthly`
- `view_kanban_board_summary`
- `view_kanban_efficiency_report`
- `view_kanban_full_payload`
- `view_kanban_user_workload`
- `view_user_notes_active`

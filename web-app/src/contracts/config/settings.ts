/**
 * LYNTRA OS — Config Contracts: Settings
 * --------------------------------------
 */

export type SettingValueType = 'string' | 'number' | 'boolean' | 'json' | 'array';

export type SettingScopeType = 'GLOBAL' | 'GROUP' | 'COMPANY' | 'MODULE' | 'USER';

export type SettingEditPolicy = 'GOVERNANCE_ONLY' | 'ADMIN_ONLY' | 'MANAGER_ONLY' | 'SELF';

export interface SettingDefinition {
  id: string;
  key: string;
  namespace: string;
  description?: string;
  value_type: SettingValueType;
  json_schema?: any;
  default_value: any;
  allowed_scopes: SettingScopeType[];
  is_sensitive: boolean;
  is_overrideable: boolean;
  edit_policy: SettingEditPolicy;
  status: 'ACTIVE' | 'DEPRECATED' | 'DELETED';
  module_code?: string;
  created_at: string;
  updated_at: string;
}

export interface SettingAssignment {
  id: string;
  definition_id: string;
  scope_type: SettingScopeType;
  group_id?: string;
  company_id?: string;
  module_code?: string;
  user_id?: string;
  assigned_value: any;
  is_enabled: boolean;
  version: number;
  valid_from?: string;
  valid_to?: string;
  created_at: string;
  updated_at: string;
}

export interface EffectiveSettingResolution<T = any> {
  key: string;
  value: T;
  scope_type: SettingScopeType;
  entity_id: string | null;
  is_default: boolean;
  is_sensitive: boolean;
  definition?: Partial<SettingDefinition>;
}

export interface ScopeContext {
  userId?: string;
  companyId?: string;
  groupId?: string;
  module?: string;
}

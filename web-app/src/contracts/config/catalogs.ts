/**
 * LYNTRA OS — Config Contracts: Functional Catalogs
 * --------------------------------------------------
 */

export type CatalogScopeType = 'GLOBAL' | 'GROUP' | 'COMPANY';

export type CatalogEntryStatus = 'ACTIVE' | 'INACTIVE' | 'DEPRECATED';

export interface FunctionalCatalog {
  id: string;
  code: string;
  namespace: string;
  description?: string;
  scope_type: CatalogScopeType;
  module_code?: string;
  owner_type: 'SYSTEM' | 'GOVERNANCE' | 'USER';
  status: 'ACTIVE' | 'DEPRECATED';
  created_at: string;
  updated_at: string;
}

export interface FunctionalCatalogEntry {
  id: string;
  catalog_id: string;
  code: string;
  label: string;
  description?: string;
  sort_order: number;
  metadata_json?: any;
  color_token?: string;
  icon_token?: string;
  is_default: boolean;
  status: CatalogEntryStatus;
  effective_from?: string;
  effective_to?: string;
}

export interface CatalogWithEntries extends FunctionalCatalog {
  entries: FunctionalCatalogEntry[];
}

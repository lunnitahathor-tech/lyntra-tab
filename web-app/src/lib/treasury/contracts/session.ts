import { TreasuryUserSession } from '../types';

export interface TreasuryPermissionSet {
  canReadCompany(companyId: string): boolean;
  canWriteCompany(companyId: string): boolean;
  isAdmin(): boolean;
}

export interface TreasurySessionContext {
  user: TreasuryUserSession;
  permissions: TreasuryPermissionSet;
}

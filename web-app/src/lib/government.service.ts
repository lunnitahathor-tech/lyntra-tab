/**
 * LYNTRA OS — Government & Master Data Service
 * ════════════════════════════════════════════
 * Canonical service for handling administration, companies, and master entities.
 */

import { prismaAdmin } from "@/lib/db";
import { EthCounterparty, EthCurrency, EthCountry } from "./master-data";

export class GovernmentService {
  /**
   * Fetches the master company data with aggregated counts.
   */
  static async getCompanyOverview(companyId: string) {
    return await (prismaAdmin as any).company.findUnique({
      where: { id: companyId },
      include: {
        _count: {
          select: {
            kanban_boards: true,
            memberships: true,
            kanban_cards: true,
            business_entities: true,
          },
        },
      },
    });
  }

  /**
   * Fetches all counterparties for a company.
   */
  static async getCounterparties(companyId: string): Promise<any[]> {
    return await (prismaAdmin as any).businessEntity.findMany({
      where: { company_id: companyId },
      orderBy: { name: 'asc' }
    });
  }

  /**
   * Fetches active currencies.
   * Note: eth_currency is not in current schema, defaulting to a placeholder or checking for alternatives.
   * Assuming it might be part of a master table or just return empty for now to avoid crash.
   */
  static async getActiveCurrencies(): Promise<any[]> {
    // Current schema doesn't have eth_currency. 
    // If it's needed, it should be added to schema.prisma
    return [];
  }

  /**
   * Fetches all countries.
   * Note: eth_country is not in current schema.
   */
  static async getCountries(): Promise<any[]> {
    return [];
  }
}

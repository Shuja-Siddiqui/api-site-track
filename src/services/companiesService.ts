import {
  companies,
  productsInventory,
  purchasers,
  type Company,
  type InsertCompany,
} from '../shared/schema';
import { db } from '../db';
import { eq, or, and, ilike, desc, count, sql, isNotNull } from 'drizzle-orm';

function normalizeCompanyPayload(data: Partial<InsertCompany>) {
  const normalized: Record<string, unknown> = { ...data };
  for (const key of ['company_address', 'city', 'tax_number', 'letterhead_key', 'purchaser_id'] as const) {
    if (normalized[key] === '') {
      normalized[key] = null;
    }
  }
  return normalized;
}

export const companiesService = {
  async getAllCompanies(filters?: {
    search?: string;
    city?: string;
    page?: number;
    limit?: number;
  }): Promise<Company[]> {
    try {
      let query = db.select().from(companies).orderBy(companies.company_name).$dynamic();

      const conditions = [];
      if (filters?.search?.trim()) {
        const pattern = `%${filters.search.trim()}%`;
        conditions.push(
          or(
            ilike(companies.company_name, pattern),
            ilike(companies.city, pattern),
            ilike(companies.tax_number, pattern)
          )
        );
      }
      if (filters?.city) {
        conditions.push(eq(companies.city, filters.city));
      }
      if (conditions.length === 1) {
        query = query.where(conditions[0]!);
      } else if (conditions.length > 1) {
        query = query.where(and(...conditions));
      }

      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }

      return await query;
    } catch (error) {
      console.error('Error in getAllCompanies service:', error);
      throw error;
    }
  },

  async getCompanyById(id: string): Promise<Company | null> {
    try {
      const [company] = await db
        .select()
        .from(companies)
        .where(eq(companies.id, id));
      return company || null;
    } catch (error) {
      console.error('Error in getCompanyById service:', error);
      throw error;
    }
  },

  async getCompanyByPurchaserId(purchaserId: string): Promise<Company | null> {
    try {
      const [company] = await db
        .select()
        .from(companies)
        .where(eq(companies.purchaser_id, purchaserId));
      return company || null;
    } catch (error) {
      console.error('Error in getCompanyByPurchaserId service:', error);
      throw error;
    }
  },

  async getCompaniesByPurchaserId(purchaserId: string): Promise<Company[]> {
    try {
      return await db
        .select()
        .from(companies)
        .where(eq(companies.purchaser_id, purchaserId))
        .orderBy(companies.company_name);
    } catch (error) {
      console.error('Error in getCompaniesByPurchaserId service:', error);
      throw error;
    }
  },

  async getCompanyStats() {
    try {
      const [totalCompanies] = await db.select({ count: count() }).from(companies);
      const [withPurchaser] = await db
        .select({ count: count() })
        .from(companies)
        .where(isNotNull(companies.purchaser_id));

      const cityBreakdown = await db
        .select({
          city: companies.city,
          count: count(companies.id),
        })
        .from(companies)
        .where(sql`${companies.city} IS NOT NULL`)
        .groupBy(companies.city)
        .orderBy(desc(count(companies.id)));

      return {
        totalCompanies: totalCompanies?.count || 0,
        withPurchaser: withPurchaser?.count || 0,
        cityBreakdown,
      };
    } catch (error) {
      console.error('Error in getCompanyStats service:', error);
      throw error;
    }
  },

  async assertPurchaserExists(purchaserId: string | null | undefined) {
    if (!purchaserId) return;

    const [purchaser] = await db
      .select({ id: purchasers.id })
      .from(purchasers)
      .where(eq(purchasers.id, purchaserId));

    if (!purchaser) {
      throw new Error('Purchaser not found');
    }
  },

  async createCompany(companyData: InsertCompany): Promise<Company> {
    try {
      const processed = normalizeCompanyPayload(companyData) as InsertCompany;
      await this.assertPurchaserExists(processed.purchaser_id);

      const [newCompany] = await db
        .insert(companies)
        .values(processed as typeof companies.$inferInsert)
        .returning();
      return newCompany;
    } catch (error) {
      console.error('Error in createCompany service:', error);
      throw error;
    }
  },

  async updateCompany(id: string, companyData: Partial<InsertCompany>): Promise<Company | null> {
    try {
      const processed = normalizeCompanyPayload(companyData) as Partial<InsertCompany>;

      if ('purchaser_id' in processed) {
        await this.assertPurchaserExists(processed.purchaser_id);
      }

      const [updatedCompany] = await db
        .update(companies)
        .set({ ...processed, updated_at: new Date() } as Partial<typeof companies.$inferInsert>)
        .where(eq(companies.id, id))
        .returning();

      if (!updatedCompany) return null;

      // Keep denormalized product company_name in sync
      if (processed.company_name) {
        await db
          .update(productsInventory)
          .set({ company_name: processed.company_name, updated_at: new Date() })
          .where(eq(productsInventory.company_id, id));
      }

      return updatedCompany;
    } catch (error) {
      console.error('Error in updateCompany service:', error);
      throw error;
    }
  },

  async deleteCompany(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const [linkedProduct] = await db
        .select({ id: productsInventory.id })
        .from(productsInventory)
        .where(eq(productsInventory.company_id, id))
        .limit(1);

      if (linkedProduct) {
        return {
          success: false,
          message: 'Cannot delete company while products are linked to it. Reassign or remove those products first.',
        };
      }

      const result = await db.delete(companies).where(eq(companies.id, id));
      const deleted = (result.rowCount ?? 0) > 0;

      return {
        success: deleted,
        message: deleted ? 'Company deleted successfully' : 'Company not found',
      };
    } catch (error) {
      console.error('Error in deleteCompany service:', error);
      throw error;
    }
  },
};

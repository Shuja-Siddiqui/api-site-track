import {
  companies,
  productsInventory,
  purchasers,
  purchasersProductJunction,
  users,
  type Company,
  type InsertCompany,
} from '../shared/schema';
import { db } from '../db';
import { eq, or, and, ilike, desc, count, sql, isNotNull, inArray, ne } from 'drizzle-orm';

function normalizeCompanyPayload(data: Partial<InsertCompany>) {
  const normalized: Record<string, unknown> = { ...data };
  for (const key of [
    'company_address',
    'city',
    'tax_number',
    'letterhead_key',
    'purchaser_id',
    'accountant_id',
  ] as const) {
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
    purchaser_id?: string;
    accountant_id?: string;
    company_ids?: string[];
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
      if (filters?.purchaser_id) {
        conditions.push(eq(companies.purchaser_id, filters.purchaser_id));
      }
      if (filters?.accountant_id) {
        conditions.push(eq(companies.accountant_id, filters.accountant_id));
      }
      if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return [];
        }
        conditions.push(inArray(companies.id, filters.company_ids));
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

  async getCompaniesByAccountantId(accountantId: string): Promise<Company[]> {
    try {
      return await db
        .select()
        .from(companies)
        .where(eq(companies.accountant_id, accountantId))
        .orderBy(companies.company_name);
    } catch (error) {
      console.error('Error in getCompaniesByAccountantId service:', error);
      throw error;
    }
  },

  async getAccessibleCompanyIdsForAccountant(accountantId: string): Promise<string[]> {
    const rows = await this.getCompaniesByAccountantId(accountantId);
    return rows.map((c) => c.id);
  },

  async getAccessibleCompanyIdsForPurchaser(purchaserId: string): Promise<string[]> {
    const rows = await this.getCompaniesByPurchaserId(purchaserId);
    return rows.map((c) => c.id);
  },

  /** Remove all purchaser↔product links for products belonging to this company. */
  async clearCompanyProductPurchaserLinks(companyId: string): Promise<number> {
    const companyProducts = await db
      .select({ id: productsInventory.id })
      .from(productsInventory)
      .where(eq(productsInventory.company_id, companyId));

    const productIds = companyProducts.map((p) => p.id);
    if (productIds.length === 0) return 0;

    await db
      .delete(purchasersProductJunction)
      .where(inArray(purchasersProductJunction.product_id, productIds));

    return productIds.length;
  },

  async getCompanyStats() {
    try {
      const [totalCompanies] = await db.select({ count: count() }).from(companies);
      const [withPurchaser] = await db
        .select({ count: count() })
        .from(companies)
        .where(isNotNull(companies.purchaser_id));
      const [withAccountant] = await db
        .select({ count: count() })
        .from(companies)
        .where(isNotNull(companies.accountant_id));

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
        withAccountant: withAccountant?.count || 0,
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

  async assertAccountantExists(accountantId: string | null | undefined) {
    if (!accountantId) return;

    const [user] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, accountantId));

    if (!user) {
      throw new Error('Accountant user not found');
    }
    if (user.role !== 'accountant') {
      throw new Error('Selected user is not an accountant');
    }
  },

  /**
   * Link every product of this company to the given purchaser (1 product → 1 purchaser).
   * Clears other purchaser links on those products; no-op when purchaserId is empty.
   */
  async syncCompanyProductsToPurchaser(
    companyId: string,
    purchaserId: string | null | undefined
  ): Promise<number> {
    if (!purchaserId) return 0;

    const companyProducts = await db
      .select({ id: productsInventory.id })
      .from(productsInventory)
      .where(eq(productsInventory.company_id, companyId));

    const productIds = companyProducts.map((p) => p.id);
    if (productIds.length === 0) return 0;

    await db
      .delete(purchasersProductJunction)
      .where(
        and(
          inArray(purchasersProductJunction.product_id, productIds),
          ne(purchasersProductJunction.purchaser_id, purchaserId)
        )
      );

    const existing = await db
      .select({ product_id: purchasersProductJunction.product_id })
      .from(purchasersProductJunction)
      .where(
        and(
          eq(purchasersProductJunction.purchaser_id, purchaserId),
          inArray(purchasersProductJunction.product_id, productIds)
        )
      );
    const alreadyLinked = new Set(existing.map((r) => r.product_id));
    const toInsert = productIds
      .filter((id) => !alreadyLinked.has(id))
      .map((product_id) => ({
        purchaser_id: purchaserId,
        product_id,
      }));

    if (toInsert.length > 0) {
      await db.insert(purchasersProductJunction).values(toInsert);
    }

    return productIds.length;
  },

  async createCompany(
    companyData: InsertCompany
  ): Promise<{ company: Company; linkedProducts: number }> {
    try {
      const processed = normalizeCompanyPayload(companyData) as InsertCompany;
      await this.assertPurchaserExists(processed.purchaser_id);
      await this.assertAccountantExists(processed.accountant_id);

      const [newCompany] = await db
        .insert(companies)
        .values(processed as typeof companies.$inferInsert)
        .returning();

      const linkedProducts = await this.syncCompanyProductsToPurchaser(
        newCompany.id,
        processed.purchaser_id
      );

      return { company: newCompany, linkedProducts };
    } catch (error) {
      console.error('Error in createCompany service:', error);
      throw error;
    }
  },

  async updateCompany(
    id: string,
    companyData: Partial<InsertCompany>
  ): Promise<{ company: Company; linkedProducts: number } | null> {
    try {
      const processed = normalizeCompanyPayload(companyData) as Partial<InsertCompany>;

      if ('purchaser_id' in processed) {
        await this.assertPurchaserExists(processed.purchaser_id);
      }
      if ('accountant_id' in processed) {
        await this.assertAccountantExists(processed.accountant_id);
      }

      const [updatedCompany] = await db
        .update(companies)
        .set({ ...processed, updated_at: new Date() } as Partial<typeof companies.$inferInsert>)
        .where(eq(companies.id, id))
        .returning();

      if (!updatedCompany) return null;

      if (processed.company_name) {
        await db
          .update(productsInventory)
          .set({ company_name: processed.company_name, updated_at: new Date() })
          .where(eq(productsInventory.company_id, id));
      }

      // Assign/change purchaser → sync all company products. Clear → remove links.
      let linkedProducts = 0;
      if ('purchaser_id' in processed) {
        linkedProducts = updatedCompany.purchaser_id
          ? await this.syncCompanyProductsToPurchaser(id, updatedCompany.purchaser_id)
          : await this.clearCompanyProductPurchaserLinks(id);
      }

      return { company: updatedCompany, linkedProducts };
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

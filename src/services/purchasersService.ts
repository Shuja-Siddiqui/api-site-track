import {
  purchasers,
  companies,
  purchasersProductJunction,
  purchaserAccountPayableJunction,
  transactions,
  batchInventory,
  users,
  type Purchaser,
  type InsertPurchaser,
} from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, or, like } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import { hashPassword } from '../utils/password';

export type PurchaserWithCompany = Purchaser & {
  company_id?: string | null;
  company_name?: string | null;
  company_ids?: string[];
  company_names?: string[];
};

const purchaserWithCompanySelect = {
  id: purchasers.id,
  name: purchasers.name,
  number: purchasers.number,
  cnic: purchasers.cnic,
  city: purchasers.city,
  status: purchasers.status,
  created_at: purchasers.created_at,
  updated_at: purchasers.updated_at,
  company_id: companies.id,
  company_name: companies.company_name,
};

/** Collapse join rows so one purchaser with many companies becomes one object. */
function aggregatePurchaserCompanies(
  rows: Array<Purchaser & { company_id?: string | null; company_name?: string | null }>
): PurchaserWithCompany[] {
  const byId = new Map<string, PurchaserWithCompany>();
  for (const row of rows) {
    const existing = byId.get(row.id);
    if (!existing) {
      const companyIds = row.company_id ? [row.company_id] : [];
      const companyNames = row.company_name ? [row.company_name] : [];
      byId.set(row.id, {
        ...row,
        company_ids: companyIds,
        company_names: companyNames,
        company_id: companyIds[0] ?? null,
        company_name: companyNames.join(', ') || null,
      });
      continue;
    }
    if (row.company_id && !existing.company_ids!.includes(row.company_id)) {
      existing.company_ids!.push(row.company_id);
      if (row.company_name) existing.company_names!.push(row.company_name);
      existing.company_name = existing.company_names!.join(', ') || null;
    }
  }
  return Array.from(byId.values());
}

export const purchasersService = {
  // Get all purchasers with filtering and pagination
  async getAllPurchasers(filters?: {
    search?: string;
    status?: string;
    city?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db
        .select(purchaserWithCompanySelect)
        .from(purchasers)
        .leftJoin(companies, eq(companies.purchaser_id, purchasers.id))
        .orderBy(desc(purchasers.created_at))
        .$dynamic();

      // Apply filters
      if (filters?.search) {
        query = query.where(
          or(
            like(purchasers.name, `%${filters.search}%`),
            like(purchasers.number, `%${filters.search}%`),
            like(purchasers.cnic, `%${filters.search}%`),
            like(purchasers.city, `%${filters.search}%`)
          )
        );
      }

      if (filters?.status) {
        query = query.where(eq(purchasers.status, filters.status as 'active' | 'inactive'));
      }

      if (filters?.city) {
        query = query.where(eq(purchasers.city, filters.city));
      }

      // Apply pagination
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }

      const purchasersList = await query;
      return aggregatePurchaserCompanies(purchasersList);
    } catch (error) {
      console.error('Error in getAllPurchasers service:', error);
      throw error;
    }
  },

  // Get purchaser by ID
  async getPurchaserById(id: string): Promise<PurchaserWithCompany | null> {
    try {
      const rows = await db
        .select(purchaserWithCompanySelect)
        .from(purchasers)
        .leftJoin(companies, eq(companies.purchaser_id, purchasers.id))
        .where(eq(purchasers.id, id));
      const [purchaser] = aggregatePurchaserCompanies(rows);
      return purchaser || null;
    } catch (error) {
      console.error('Error in getPurchaserById service:', error);
      throw error;
    }
  },

  // Get purchaser statistics
  async getPurchaserStats() {
    try {
      const [totalPurchasers] = await db.select({ count: count() }).from(purchasers);
      
      const statusBreakdown = await db
        .select({
          status: purchasers.status,
          count: count(purchasers.id),
        })
        .from(purchasers)
        .groupBy(purchasers.status);

      const cityBreakdown = await db
        .select({
          city: purchasers.city,
          count: count(purchasers.id),
        })
        .from(purchasers)
        .where(sql`${purchasers.city} IS NOT NULL`)
        .groupBy(purchasers.city)
        .orderBy(desc(count(purchasers.id)));

      return {
        totalPurchasers: totalPurchasers?.count || 0,
        statusBreakdown,
        cityBreakdown,
      };
    } catch (error) {
      console.error('Error in getPurchaserStats service:', error);
      throw error;
    }
  },

  // Create new purchaser; optionally create linked login user (role=purchaser)
  async createPurchaser(
    purchaserData: InsertPurchaser,
    options?: { email?: string | null }
  ): Promise<{ purchaser: Purchaser; userCreated: boolean }> {
    try {
      const email = (options?.email || '').trim();

      return await db.transaction(async (tx) => {
        const processedPurchaser = await insertWithDefaults('purchasers', purchaserData);
        const [newPurchaser] = await tx
          .insert(purchasers)
          .values(processedPurchaser)
          .returning();

        if (!email) {
          return { purchaser: newPurchaser, userCreated: false };
        }

        const [existingUser] = await tx
          .select({ id: users.id })
          .from(users)
          .where(eq(users.email, email))
          .limit(1);
        if (existingUser) {
          const err = new Error('A user with this email already exists') as Error & {
            statusCode?: number;
            code?: string;
          };
          err.statusCode = 409;
          err.code = 'EMAIL_EXISTS';
          throw err;
        }

        const tempPassword = randomBytes(24).toString('base64url');
        const hashedPassword = await hashPassword(tempPassword);

        await tx.insert(users).values({
          name: newPurchaser.name,
          email,
          phone: newPurchaser.number || null,
          password: hashedPassword,
          role: 'purchaser',
          status: newPurchaser.status === 'inactive' ? 'inactive' : 'active',
          purchaser_id: newPurchaser.id,
        });

        return { purchaser: newPurchaser, userCreated: true };
      });
    } catch (error) {
      console.error('Error in createPurchaser service:', error);
      throw error;
    }
  },

  // Update purchaser
  async updatePurchaser(id: string, purchaserData: Partial<InsertPurchaser>): Promise<Purchaser | null> {
    try {
      const processedPurchaser = await insertWithDefaults('purchasers', purchaserData);
      const [updatedPurchaser] = await db
        .update(purchasers)
        .set({ ...processedPurchaser, updated_at: new Date() })
        .where(eq(purchasers.id, id))
        .returning();
      return updatedPurchaser || null;
    } catch (error) {
      console.error('Error in updatePurchaser service:', error);
      throw error;
    }
  },

  // Delete purchaser
  async deletePurchaser(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const [existing] = await db
        .select({ id: purchasers.id, name: purchasers.name })
        .from(purchasers)
        .where(eq(purchasers.id, id))
        .limit(1);
      if (!existing) {
        return { success: false, message: 'Purchaser not found' };
      }

      // History rows block hard delete (FK NO ACTION)
      const [txCount] = await db
        .select({ n: count() })
        .from(transactions)
        .where(eq(transactions.purchaser_id, id));
      const [batchCount] = await db
        .select({ n: count() })
        .from(batchInventory)
        .where(eq(batchInventory.purchaser_id, id));
      const txs = Number(txCount?.n ?? 0);
      const batches = Number(batchCount?.n ?? 0);
      if (txs > 0 || batches > 0) {
        const bits = [
          txs > 0 ? `${txs} transaction(s)` : null,
          batches > 0 ? `${batches} batch(es)` : null,
        ].filter(Boolean);
        const err = new Error(
          `Cannot delete "${existing.name}" — linked to ${bits.join(' and ')}. Unlink or keep as inactive instead.`
        );
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }

      // Link tables only — safe to clear so the purchaser row can be removed
      await db
        .delete(purchasersProductJunction)
        .where(eq(purchasersProductJunction.purchaser_id, id));
      await db
        .delete(purchaserAccountPayableJunction)
        .where(eq(purchaserAccountPayableJunction.purchaser_id, id));

      // Remove linked login user (create-together → delete-together)
      const linkedUsers = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.purchaser_id, id));
      if (linkedUsers.length > 0) {
        await db.delete(users).where(eq(users.purchaser_id, id));
      }
      // companies.purchaser_id is ON DELETE SET NULL

      const result = await db.delete(purchasers).where(eq(purchasers.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      const removedLogins = linkedUsers.length;

      return {
        success: deleted,
        message: deleted
          ? removedLogins > 0
            ? 'Purchaser and linked login user deleted successfully'
            : 'Purchaser deleted successfully'
          : 'Purchaser not found',
      };
    } catch (error) {
      console.error('Error in deletePurchaser service:', error);
      throw error;
    }
  }
};

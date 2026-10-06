import {
  agencies,
  accountReceivables,
  type Agency,
  type InsertAgency,
} from '../shared/schema';
import { db } from '../db';
import { eq, or, like, desc, count, sql, isNotNull } from 'drizzle-orm';

function normalizeAgencyPayload(data: Partial<InsertAgency>) {
  const normalized: Record<string, unknown> = { ...data };
  for (const key of ['address', 'city', 'phone'] as const) {
    if (normalized[key] === '') {
      normalized[key] = null;
    }
  }
  return normalized;
}

export const agenciesService = {
  async getAllAgencies(filters?: {
    search?: string;
    status?: string;
    city?: string;
    page?: number;
    limit?: number;
  }): Promise<Agency[]> {
    try {
      let query = db.select().from(agencies).orderBy(agencies.agency_name).$dynamic();

      if (filters?.search) {
        query = query.where(
          or(
            like(agencies.agency_name, `%${filters.search}%`),
            like(agencies.city, `%${filters.search}%`),
            like(agencies.phone, `%${filters.search}%`)
          )
        );
      }

      if (filters?.status) {
        query = query.where(eq(agencies.status, filters.status as 'active' | 'inactive'));
      }

      if (filters?.city) {
        query = query.where(eq(agencies.city, filters.city));
      }

      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }

      return await query;
    } catch (error) {
      console.error('Error in getAllAgencies service:', error);
      throw error;
    }
  },

  async getAgencyById(id: string): Promise<Agency | null> {
    try {
      const [agency] = await db.select().from(agencies).where(eq(agencies.id, id));
      return agency || null;
    } catch (error) {
      console.error('Error in getAgencyById service:', error);
      throw error;
    }
  },

  async getAgencyStats() {
    try {
      const [totalAgencies] = await db.select({ count: count() }).from(agencies);
      const [activeAgencies] = await db
        .select({ count: count() })
        .from(agencies)
        .where(eq(agencies.status, 'active'));

      const [linkedSites] = await db
        .select({ count: count() })
        .from(accountReceivables)
        .where(isNotNull(accountReceivables.agency_id));

      const cityBreakdown = await db
        .select({
          city: agencies.city,
          count: count(agencies.id),
        })
        .from(agencies)
        .where(sql`${agencies.city} IS NOT NULL`)
        .groupBy(agencies.city)
        .orderBy(desc(count(agencies.id)));

      return {
        totalAgencies: totalAgencies?.count || 0,
        activeAgencies: activeAgencies?.count || 0,
        linkedSites: linkedSites?.count || 0,
        cityBreakdown,
      };
    } catch (error) {
      console.error('Error in getAgencyStats service:', error);
      throw error;
    }
  },

  async createAgency(agencyData: InsertAgency): Promise<Agency> {
    try {
      const processed = normalizeAgencyPayload(agencyData) as InsertAgency;
      const [newAgency] = await db
        .insert(agencies)
        .values(processed as typeof agencies.$inferInsert)
        .returning();
      return newAgency;
    } catch (error) {
      console.error('Error in createAgency service:', error);
      throw error;
    }
  },

  async updateAgency(id: string, agencyData: Partial<InsertAgency>): Promise<Agency | null> {
    try {
      const processed = normalizeAgencyPayload(agencyData) as Partial<InsertAgency>;
      const [updatedAgency] = await db
        .update(agencies)
        .set({ ...processed, updated_at: new Date() } as Partial<typeof agencies.$inferInsert>)
        .where(eq(agencies.id, id))
        .returning();
      return updatedAgency || null;
    } catch (error) {
      console.error('Error in updateAgency service:', error);
      throw error;
    }
  },

  async deleteAgency(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const [linkedAr] = await db
        .select({ id: accountReceivables.id })
        .from(accountReceivables)
        .where(eq(accountReceivables.agency_id, id))
        .limit(1);

      if (linkedAr) {
        return {
          success: false,
          message:
            'Cannot delete agency while account receivable sites are linked. Unlink or reassign those sites first.',
        };
      }

      const result = await db.delete(agencies).where(eq(agencies.id, id));
      const deleted = (result.rowCount ?? 0) > 0;

      return {
        success: deleted,
        message: deleted ? 'Agency deleted successfully' : 'Agency not found',
      };
    } catch (error) {
      console.error('Error in deleteAgency service:', error);
      throw error;
    }
  },
};

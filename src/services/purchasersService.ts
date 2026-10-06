import { purchasers, type Purchaser, type InsertPurchaser } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or, like } from 'drizzle-orm';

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
      let query = db.select().from(purchasers).orderBy(desc(purchasers.created_at)).$dynamic();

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
      return purchasersList;
    } catch (error) {
      console.error('Error in getAllPurchasers service:', error);
      throw error;
    }
  },

  // Get purchaser by ID
  async getPurchaserById(id: string): Promise<Purchaser | null> {
    try {
      const [purchaser] = await db.select().from(purchasers).where(eq(purchasers.id, id));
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

  // Create new purchaser
  async createPurchaser(purchaserData: InsertPurchaser): Promise<Purchaser> {
    try {
      const processedPurchaser = await insertWithDefaults('purchasers', purchaserData);
      const [newPurchaser] = await db
        .insert(purchasers)
        .values(processedPurchaser)
        .returning();
      return newPurchaser;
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
      const result = await db.delete(purchasers).where(eq(purchasers.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Purchaser deleted successfully' : 'Purchaser not found'
      };
    } catch (error) {
      console.error('Error in deletePurchaser service:', error);
      throw error;
    }
  }
};

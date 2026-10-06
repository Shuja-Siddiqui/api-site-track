import { purchaserAccountPayableJunction, purchasers as purchasersTable, accountPayables as accountPayablesTable, type PurchaserAccountPayableJunction, type InsertPurchaserAccountPayableJunction, type Purchaser, type AccountPayable } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or } from 'drizzle-orm';

export const purchaserAccountPayablesService = {
  // Get all purchaser-account payable relationships with purchaser and account payable details
  async getAllPurchaserAccountPayables(filters?: {
    purchaserId?: string;
    accountPayableId?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db
        .select({
          id: purchaserAccountPayableJunction.id,
          purchaser_id: purchaserAccountPayableJunction.purchaser_id,
          account_payable_id: purchaserAccountPayableJunction.account_payable_id,
          created_at: purchaserAccountPayableJunction.created_at,
          updated_at: purchaserAccountPayableJunction.updated_at,
          purchaser: {
            id: purchasersTable.id,
            name: purchasersTable.name,
            status: purchasersTable.status,
            city: purchasersTable.city,
          },
          accountPayable: {
            id: accountPayablesTable.id,
            name: accountPayablesTable.name,
            status: accountPayablesTable.status,
            city: accountPayablesTable.city,
          }
        })
        .from(purchaserAccountPayableJunction)
        .leftJoin(purchasersTable, eq(purchaserAccountPayableJunction.purchaser_id, purchasersTable.id))
        .leftJoin(accountPayablesTable, eq(purchaserAccountPayableJunction.account_payable_id, accountPayablesTable.id))
        .orderBy(desc(purchaserAccountPayableJunction.created_at))
        .$dynamic();

      // Apply filters
      if (filters?.purchaserId) {
        query = query.where(eq(purchaserAccountPayableJunction.purchaser_id, filters.purchaserId));
      }
      
      if (filters?.accountPayableId) {
        query = query.where(eq(purchaserAccountPayableJunction.account_payable_id, filters.accountPayableId));
      }

      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error('Error in getAllPurchaserAccountPayables service:', error);
      throw error;
    }
  },

  // Get account payables by purchaser ID
  async getAccountPayablesByPurchaser(purchaserId: string) {
    try {
      const accountPayables = await db
        .select({
          id: accountPayablesTable.id,
          name: accountPayablesTable.name,
          number: accountPayablesTable.number,
          address: accountPayablesTable.address,
          city: accountPayablesTable.city,
          status: accountPayablesTable.status,
          created_at: accountPayablesTable.created_at,
          updated_at: accountPayablesTable.updated_at,
          junction_id: purchaserAccountPayableJunction.id,
          junction_created_at: purchaserAccountPayableJunction.created_at,
        })
        .from(purchaserAccountPayableJunction)
        .leftJoin(accountPayablesTable, eq(purchaserAccountPayableJunction.account_payable_id, accountPayablesTable.id))
        .where(eq(purchaserAccountPayableJunction.purchaser_id, purchaserId))
        .orderBy(desc(purchaserAccountPayableJunction.created_at));
      
      return accountPayables;
    } catch (error) {
      console.error('Error in getAccountPayablesByPurchaser service:', error);
      throw error;
    }
  },

  // Get purchasers by account payable ID
  async getPurchasersByAccountPayable(accountPayableId: string) {
    try {
      const purchasers = await db
        .select({
          id: purchasersTable.id,
          name: purchasersTable.name,
          number: purchasersTable.number,
          cnic: purchasersTable.cnic,
          city: purchasersTable.city,
          status: purchasersTable.status,
          created_at: purchasersTable.created_at,
          updated_at: purchasersTable.updated_at,
          junction_id: purchaserAccountPayableJunction.id,
          junction_created_at: purchaserAccountPayableJunction.created_at,
        })
        .from(purchaserAccountPayableJunction)
        .leftJoin(purchasersTable, eq(purchaserAccountPayableJunction.purchaser_id, purchasersTable.id))
        .where(eq(purchaserAccountPayableJunction.account_payable_id, accountPayableId))
        .orderBy(desc(purchaserAccountPayableJunction.created_at));
      
      return purchasers;
    } catch (error) {
      console.error('Error in getPurchasersByAccountPayable service:', error);
      throw error;
    }
  },

  // Get purchaser-account payable statistics
  async getPurchaserAccountPayableStats() {
    try {
      const [totalRelationships] = await db.select({ count: count() }).from(purchaserAccountPayableJunction);
      
      const purchaserStats = await db
        .select({
          purchaser_id: purchaserAccountPayableJunction.purchaser_id,
          purchaser_name: purchasersTable.name,
          account_payable_count: count(purchaserAccountPayableJunction.account_payable_id),
        })
        .from(purchaserAccountPayableJunction)
        .leftJoin(purchasersTable, eq(purchaserAccountPayableJunction.purchaser_id, purchasersTable.id))
        .groupBy(purchaserAccountPayableJunction.purchaser_id, purchasersTable.name)
        .orderBy(desc(count(purchaserAccountPayableJunction.account_payable_id)));

      const accountPayableStats = await db
        .select({
          account_payable_id: purchaserAccountPayableJunction.account_payable_id,
          account_payable_name: accountPayablesTable.name,
          purchaser_count: count(purchaserAccountPayableJunction.purchaser_id),
        })
        .from(purchaserAccountPayableJunction)
        .leftJoin(accountPayablesTable, eq(purchaserAccountPayableJunction.account_payable_id, accountPayablesTable.id))
        .groupBy(purchaserAccountPayableJunction.account_payable_id, accountPayablesTable.name)
        .orderBy(desc(count(purchaserAccountPayableJunction.purchaser_id)));

      return {
        totalRelationships: totalRelationships?.count || 0,
        purchaserStats,
        accountPayableStats,
      };
    } catch (error) {
      console.error('Error in getPurchaserAccountPayableStats service:', error);
      throw error;
    }
  },

  // Create purchaser-account payable relationship
  async createPurchaserAccountPayable(relationshipData: InsertPurchaserAccountPayableJunction): Promise<PurchaserAccountPayableJunction> {
    try {
      const processedRelationship = await insertWithDefaults('purchaser_account_payable_junction', relationshipData);
      const [newRelationship] = await db
        .insert(purchaserAccountPayableJunction)
        .values(processedRelationship)
        .returning();
      return newRelationship;
    } catch (error) {
      console.error('Error in createPurchaserAccountPayable service:', error);
      throw error;
    }
  },

  // Delete purchaser-account payable relationship by ID
  async deletePurchaserAccountPayable(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(purchaserAccountPayableJunction).where(eq(purchaserAccountPayableJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Purchaser-account payable relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deletePurchaserAccountPayable service:', error);
      throw error;
    }
  },

  // Delete purchaser-account payable relationship by purchaser and account payable IDs
  async deletePurchaserAccountPayableByIds(purchaserId: string, accountPayableId: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db
        .delete(purchaserAccountPayableJunction)
        .where(
          and(
            eq(purchaserAccountPayableJunction.purchaser_id, purchaserId),
            eq(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
          )
        );
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Purchaser-account payable relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deletePurchaserAccountPayableByIds service:', error);
      throw error;
    }
  },

  // Check if purchaser-account payable relationship exists
  async relationshipExists(purchaserId: string, accountPayableId: string): Promise<boolean> {
    try {
      const [relationship] = await db
        .select({ id: purchaserAccountPayableJunction.id })
        .from(purchaserAccountPayableJunction)
        .where(
          and(
            eq(purchaserAccountPayableJunction.purchaser_id, purchaserId),
            eq(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
          )
        );
      
      return !!relationship;
    } catch (error) {
      console.error('Error in relationshipExists service:', error);
      throw error;
    }
  }
};


import { 
  transactionProductSaleJunction, 
  transactions,
  productsInventory,
  batchInventory,
  transactionProductJunction,
  type TransactionProductSaleJunction, 
  type InsertTransactionProductSaleJunction 
} from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, and, or, like, gte, lte, count, sql } from 'drizzle-orm';

export const transactionProductSaleJunctionService = {
  // Get all transaction product sale junctions with optional filtering and pagination
  async getAllTransactionProductSaleJunctions(filters?: {
    transaction_id?: string;
    product_id?: string;
    batch_id?: string;
    transaction_product_id?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      // Build conditions array
      const conditions = [];

      if (filters?.transaction_id) {
        conditions.push(eq(transactionProductSaleJunction.transaction_id, filters.transaction_id));
      }

      if (filters?.product_id) {
        conditions.push(eq(transactionProductSaleJunction.product_id, filters.product_id));
      }

      if (filters?.batch_id) {
        conditions.push(eq(transactionProductSaleJunction.batch_id, filters.batch_id));
      }

      if (filters?.transaction_product_id) {
        conditions.push(eq(transactionProductSaleJunction.transaction_product_id, filters.transaction_product_id));
      }

      // Build query with conditions
      const baseQuery = db
        .select({
          id: transactionProductSaleJunction.id,
          transaction_id: transactionProductSaleJunction.transaction_id,
          product_id: transactionProductSaleJunction.product_id,
          batch_id: transactionProductSaleJunction.batch_id,
          quantity: transactionProductSaleJunction.quantity,
          q_before: transactionProductSaleJunction.q_before,
          q_after: transactionProductSaleJunction.q_after,
          purchase_price: transactionProductSaleJunction.purchase_price,
          sale_price: transactionProductSaleJunction.sale_price,
          profit_loss: transactionProductSaleJunction.profit_loss,
          type: transactionProductSaleJunction.type,
          transaction_product_id: transactionProductSaleJunction.transaction_product_id,
          created_at: transactionProductSaleJunction.created_at,
          updated_at: transactionProductSaleJunction.updated_at,
          // Related data
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          batch_number: batchInventory.batch_number,
        })
        .from(transactionProductSaleJunction)
        .leftJoin(productsInventory, eq(transactionProductSaleJunction.product_id, productsInventory.id))
        .leftJoin(batchInventory, eq(transactionProductSaleJunction.batch_id, batchInventory.id))
        .orderBy(desc(transactionProductSaleJunction.created_at));

      let junctions;
      if (conditions.length > 0) {
        junctions = await baseQuery.where(and(...conditions));
      } else {
        junctions = await baseQuery;
      }

      // Apply pagination if needed
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        const startIndex = offset;
        const endIndex = offset + filters.limit;
        junctions = junctions.slice(startIndex, endIndex);
      }

      return junctions;
    } catch (error) {
      console.error('Error in getAllTransactionProductSaleJunctions service:', error);
      throw error;
    }
  },

  // Get transaction product sale junction by ID
  async getTransactionProductSaleJunctionById(id: string): Promise<TransactionProductSaleJunction | null> {
    try {
      const [junction] = await db
        .select()
        .from(transactionProductSaleJunction)
        .where(eq(transactionProductSaleJunction.id, id));
      return junction || null;
    } catch (error) {
      console.error('Error in getTransactionProductSaleJunctionById service:', error);
      throw error;
    }
  },

  // Get transaction product sale junctions by transaction ID
  async getTransactionProductSaleJunctionsByTransactionId(transactionId: string) {
    try {
      const junctions = await db
        .select({
          id: transactionProductSaleJunction.id,
          transaction_id: transactionProductSaleJunction.transaction_id,
          product_id: transactionProductSaleJunction.product_id,
          batch_id: transactionProductSaleJunction.batch_id,
          quantity: transactionProductSaleJunction.quantity,
          q_before: transactionProductSaleJunction.q_before,
          q_after: transactionProductSaleJunction.q_after,
          purchase_price: transactionProductSaleJunction.purchase_price,
          sale_price: transactionProductSaleJunction.sale_price,
          profit_loss: transactionProductSaleJunction.profit_loss,
          type: transactionProductSaleJunction.type,
          transaction_product_id: transactionProductSaleJunction.transaction_product_id,
          created_at: transactionProductSaleJunction.created_at,
          updated_at: transactionProductSaleJunction.updated_at,
          // Related data
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          batch_number: batchInventory.batch_number,
        })
        .from(transactionProductSaleJunction)
        .leftJoin(productsInventory, eq(transactionProductSaleJunction.product_id, productsInventory.id))
        .leftJoin(batchInventory, eq(transactionProductSaleJunction.batch_id, batchInventory.id))
        .where(eq(transactionProductSaleJunction.transaction_id, transactionId))
        .orderBy(desc(transactionProductSaleJunction.created_at));

      return junctions;
    } catch (error) {
      console.error('Error in getTransactionProductSaleJunctionsByTransactionId service:', error);
      throw error;
    }
  },

  // Get transaction product sale junctions by product ID
  async getTransactionProductSaleJunctionsByProductId(productId: string) {
    try {
      const junctions = await db
        .select({
          id: transactionProductSaleJunction.id,
          transaction_id: transactionProductSaleJunction.transaction_id,
          product_id: transactionProductSaleJunction.product_id,
          batch_id: transactionProductSaleJunction.batch_id,
          quantity: transactionProductSaleJunction.quantity,
          q_before: transactionProductSaleJunction.q_before,
          q_after: transactionProductSaleJunction.q_after,
          purchase_price: transactionProductSaleJunction.purchase_price,
          sale_price: transactionProductSaleJunction.sale_price,
          profit_loss: transactionProductSaleJunction.profit_loss,
          type: transactionProductSaleJunction.type,
          transaction_product_id: transactionProductSaleJunction.transaction_product_id,
          created_at: transactionProductSaleJunction.created_at,
          updated_at: transactionProductSaleJunction.updated_at,
          // Related data
          product_name: productsInventory.name,
          batch_number: batchInventory.batch_number,
        })
        .from(transactionProductSaleJunction)
        .leftJoin(productsInventory, eq(transactionProductSaleJunction.product_id, productsInventory.id))
        .leftJoin(batchInventory, eq(transactionProductSaleJunction.batch_id, batchInventory.id))
        .where(eq(transactionProductSaleJunction.product_id, productId))
        .orderBy(desc(transactionProductSaleJunction.created_at));
      return junctions;
    } catch (error) {
      console.error('Error in getTransactionProductSaleJunctionsByProductId service:', error);
      throw error;
    }
  },

  // Create new transaction product sale junction
  async createTransactionProductSaleJunction(junctionData: InsertTransactionProductSaleJunction): Promise<TransactionProductSaleJunction> {
    try {
      const processedJunction = await insertWithDefaults('transaction_product_sale_junction', junctionData);
      
      const [newJunction] = await db
        .insert(transactionProductSaleJunction)
        .values(processedJunction)
        .returning();
      return newJunction;
    } catch (error) {
      console.error('Error in createTransactionProductSaleJunction service:', error);
      throw error;
    }
  },

  // Create multiple transaction product sale junctions
  async createMultipleTransactionProductSaleJunctions(saleJunctions: InsertTransactionProductSaleJunction[]): Promise<TransactionProductSaleJunction[]> {
    try {
      const processedJunctions = await Promise.all(
        saleJunctions.map(data => insertWithDefaults('transaction_product_sale_junction', data))
      );

      const newJunctions = await db
        .insert(transactionProductSaleJunction)
        .values(processedJunctions)
        .returning();
      
      return newJunctions;
    } catch (error) {
      console.error('Error in createMultipleTransactionProductSaleJunctions service:', error);
      throw error;
    }
  },

  // Update transaction product sale junction
  async updateTransactionProductSaleJunction(id: string, junctionData: Partial<InsertTransactionProductSaleJunction>): Promise<TransactionProductSaleJunction | null> {
    try {
      const processedJunction = await insertWithDefaults('transaction_product_sale_junction', junctionData);
      
      const [updatedJunction] = await db
        .update(transactionProductSaleJunction)
        .set({
          ...processedJunction,
          updated_at: new Date(),
        })
        .where(eq(transactionProductSaleJunction.id, id))
        .returning();
      return updatedJunction || null;
    } catch (error) {
      console.error('Error in updateTransactionProductSaleJunction service:', error);
      throw error;
    }
  },

  // Delete transaction product sale junction
  async deleteTransactionProductSaleJunction(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(transactionProductSaleJunction).where(eq(transactionProductSaleJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Transaction product sale junction deleted successfully' : 'Transaction product sale junction not found'
      };
    } catch (error) {
      console.error('Error in deleteTransactionProductSaleJunction service:', error);
      throw error;
    }
  },

  // Delete all transaction product sale junctions for a transaction
  async deleteTransactionProductSaleJunctionsByTransactionId(transactionId: string): Promise<{ success: boolean; message: string; deletedCount: number }> {
    try {
      const result = await db
        .delete(transactionProductSaleJunction)
        .where(eq(transactionProductSaleJunction.transaction_id, transactionId));
      
      const deletedCount = result.rowCount ?? 0;
      
      return {
        success: true,
        message: `Deleted ${deletedCount} transaction product sale junction(s)`,
        deletedCount
      };
    } catch (error) {
      console.error('Error in deleteTransactionProductSaleJunctionsByTransactionId service:', error);
      throw error;
    }
  },

  // Calculate total profit/loss for a transaction
  async calculateTotalProfitLossForTransaction(transactionId: string): Promise<number> {
    try {
      const [result] = await db
        .select({
          totalProfitLoss: sql<number>`COALESCE(SUM(${transactionProductSaleJunction.profit_loss}), 0)`,
        })
        .from(transactionProductSaleJunction)
        .where(eq(transactionProductSaleJunction.transaction_id, transactionId));

      return parseFloat(result?.totalProfitLoss?.toString() || '0');
    } catch (error) {
      console.error('Error in calculateTotalProfitLossForTransaction service:', error);
      throw error;
    }
  },

  // Calculate total profit/loss for a product
  async calculateTotalProfitLossForProduct(productId: string): Promise<number> {
    try {
      const [result] = await db
        .select({
          totalProfitLoss: sql<number>`COALESCE(SUM(${transactionProductSaleJunction.profit_loss}), 0)`,
        })
        .from(transactionProductSaleJunction)
        .where(eq(transactionProductSaleJunction.product_id, productId));

      return parseFloat(result?.totalProfitLoss?.toString() || '0');
    } catch (error) {
      console.error('Error in calculateTotalProfitLossForProduct service:', error);
      throw error;
    }
  }
};


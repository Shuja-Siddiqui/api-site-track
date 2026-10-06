import { 
  transactionProductJunction, 
  transactions,
  productsInventory,
  // inventoryHistory table removed - use transaction_product_junction instead
  batchSaleJunction,
  batchInventory,
  type TransactionProductJunction, 
  type InsertTransactionProductJunction 
} from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, and, or, like, gte, lte, count } from 'drizzle-orm';

export const transactionProductJunctionService = {
  // Get all transaction product junctions with optional filtering and pagination
  async getAllTransactionProductJunctions(filters?: {
    transaction_id?: string;
    product_id?: string;
    // inventory_history_id removed - no longer used
    page?: number;
    limit?: number;
  }) {
    try {
      // Build conditions array
      const conditions = [];

      if (filters?.transaction_id) {
        conditions.push(eq(transactionProductJunction.transaction_id, filters.transaction_id));
      }

      if (filters?.product_id) {
        conditions.push(eq(transactionProductJunction.product_id, filters.product_id));
      }

      // inventory_history_id filter removed - no longer used

      // Build query with conditions
      const baseQuery = db
        .select({
          id: transactionProductJunction.id,
          transaction_id: transactionProductJunction.transaction_id,
          product_id: transactionProductJunction.product_id,
          // inventory_history_id removed - no longer used
          quantity: transactionProductJunction.quantity,
          quantity_before: transactionProductJunction.quantity_before, // NEW
          quantity_after: transactionProductJunction.quantity_after, // NEW
          unit: transactionProductJunction.unit,
          per_unit_rate: transactionProductJunction.per_unit_rate,
          unit_price: transactionProductJunction.unit_price, // NEW
          total_amount: transactionProductJunction.total_amount,
          batch_id: transactionProductJunction.batch_id, // NEW
          notes: transactionProductJunction.notes, // NEW
          type: transactionProductJunction.type, // NEW
          discount: transactionProductJunction.discount, // NEW
          discount_per_unit: transactionProductJunction.discount_per_unit, // NEW
          created_at: transactionProductJunction.created_at,
          updated_at: transactionProductJunction.updated_at,
          // Related data
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          product_current_price: productsInventory.current_price,
        })
        .from(transactionProductJunction)
        .leftJoin(productsInventory, eq(transactionProductJunction.product_id, productsInventory.id))
        .orderBy(desc(transactionProductJunction.created_at));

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
      console.error('Error in getAllTransactionProductJunctions service:', error);
      throw error;
    }
  },

  // Get transaction product junction by ID
  async getTransactionProductJunctionById(id: string): Promise<TransactionProductJunction | null> {
    try {
      const [junction] = await db
        .select()
        .from(transactionProductJunction)
        .where(eq(transactionProductJunction.id, id));
      return junction || null;
    } catch (error) {
      console.error('Error in getTransactionProductJunctionById service:', error);
      throw error;
    }
  },

  // Get transaction product junctions by transaction ID
  async getTransactionProductJunctionsByTransactionId(transactionId: string) {
    try {
      const junctions = await db
        .select({
          id: transactionProductJunction.id,
          transaction_id: transactionProductJunction.transaction_id,
          product_id: transactionProductJunction.product_id,
          // inventory_history_id removed - no longer used
          quantity: transactionProductJunction.quantity,
          quantity_before: transactionProductJunction.quantity_before, // NEW
          quantity_after: transactionProductJunction.quantity_after, // NEW
          unit: transactionProductJunction.unit,
          per_unit_rate: transactionProductJunction.per_unit_rate,
          unit_price: transactionProductJunction.unit_price, // NEW
          total_amount: transactionProductJunction.total_amount,
          batch_id: transactionProductJunction.batch_id, // NEW
          notes: transactionProductJunction.notes, // NEW
          type: transactionProductJunction.type, // NEW
          discount: transactionProductJunction.discount, // NEW
          discount_per_unit: transactionProductJunction.discount_per_unit, // NEW
          created_at: transactionProductJunction.created_at,
          updated_at: transactionProductJunction.updated_at,
          // Related data
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          product_current_price: productsInventory.current_price,
        })
        .from(transactionProductJunction)
        .leftJoin(productsInventory, eq(transactionProductJunction.product_id, productsInventory.id))
        .where(eq(transactionProductJunction.transaction_id, transactionId))
        .orderBy(desc(transactionProductJunction.created_at));

      // Get batch sale junctions for each transaction product junction
      const junctionsWithBatches = await Promise.all(
        junctions.map(async (junction) => {
          const batchSales = await db
            .select({
              id: batchSaleJunction.id,
              batch_id: batchSaleJunction.batch_id,
              quantity_sold: batchSaleJunction.quantity_sold,
              purchase_price_used: batchSaleJunction.purchase_price_used,
              sale_price_per_unit: batchSaleJunction.sale_price_per_unit,
              total_sale_amount: batchSaleJunction.total_sale_amount,
              cogs_amount: batchSaleJunction.cogs_amount,
              profit_amount: batchSaleJunction.profit_amount,
              batch_number: batchInventory.batch_number,
              batch_purchase_date: batchInventory.purchase_date,
            })
            .from(batchSaleJunction)
            .leftJoin(batchInventory, eq(batchSaleJunction.batch_id, batchInventory.id))
            .where(eq(batchSaleJunction.transaction_product_junction_id, junction.id));

          return {
            ...junction,
            batchSales: batchSales || []
          };
        })
      );

      return junctionsWithBatches;
    } catch (error) {
      console.error('Error in getTransactionProductJunctionsByTransactionId service:', error);
      throw error;
    }
  },

  // Get transaction product junctions by product ID
  async getTransactionProductJunctionsByProductId(productId: string) {
    try {
      const junctions = await db
        .select({
          id: transactionProductJunction.id,
          transaction_id: transactionProductJunction.transaction_id,
          product_id: transactionProductJunction.product_id,
          // inventory_history_id removed - no longer used
          quantity: transactionProductJunction.quantity,
          quantity_before: transactionProductJunction.quantity_before, // NEW
          quantity_after: transactionProductJunction.quantity_after, // NEW
          unit: transactionProductJunction.unit,
          per_unit_rate: transactionProductJunction.per_unit_rate,
          unit_price: transactionProductJunction.unit_price, // NEW
          total_amount: transactionProductJunction.total_amount,
          batch_id: transactionProductJunction.batch_id, // NEW
          notes: transactionProductJunction.notes, // NEW
          type: transactionProductJunction.type, // NEW
          discount: transactionProductJunction.discount, // NEW
          discount_per_unit: transactionProductJunction.discount_per_unit, // NEW
          created_at: transactionProductJunction.created_at,
          updated_at: transactionProductJunction.updated_at,
          // Related data
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          product_current_price: productsInventory.current_price,
        })
        .from(transactionProductJunction)
        .leftJoin(productsInventory, eq(transactionProductJunction.product_id, productsInventory.id))
        .where(eq(transactionProductJunction.product_id, productId))
        .orderBy(desc(transactionProductJunction.created_at));
      return junctions;
    } catch (error) {
      console.error('Error in getTransactionProductJunctionsByProductId service:', error);
      throw error;
    }
  },

  // Create new transaction product junction
  async createTransactionProductJunction(junctionData: InsertTransactionProductJunction): Promise<TransactionProductJunction> {
    try {
      const processedJunction = await insertWithDefaults('transaction_product_junction', junctionData);
      
      const [newJunction] = await db
        .insert(transactionProductJunction)
        .values(processedJunction)
        .returning();
      return newJunction;
    } catch (error) {
      console.error('Error in createTransactionProductJunction service:', error);
      throw error;
    }
  },

  // Create multiple transaction product junctions
  async createMultipleTransactionProductJunctions(transactionId: string, products: Array<{
    product_id: string;
    quantity: string;
    unit?: string;
    per_unit_rate: string;
    total_amount: string;
    inventory_history_id?: string;
  }>): Promise<TransactionProductJunction[]> {
    try {
      const junctionData = products.map(product => ({
        transaction_id: transactionId,
        product_id: product.product_id,
        quantity: product.quantity,
        unit: product.unit || '',
        per_unit_rate: product.per_unit_rate,
        total_amount: product.total_amount,
        // inventory_history_id removed - no longer used
      }));

      const processedJunctions = await Promise.all(
        junctionData.map(data => insertWithDefaults('transaction_product_junction', data))
      );

      const newJunctions = await db
        .insert(transactionProductJunction)
        .values(processedJunctions)
        .returning();
      
      return newJunctions;
    } catch (error) {
      console.error('Error in createMultipleTransactionProductJunctions service:', error);
      throw error;
    }
  },

  // Update transaction product junction
  async updateTransactionProductJunction(id: string, junctionData: Partial<InsertTransactionProductJunction>): Promise<TransactionProductJunction | null> {
    try {
      const processedJunction = await insertWithDefaults('transaction_product_junction', junctionData);
      
      const [updatedJunction] = await db
        .update(transactionProductJunction)
        .set({
          ...processedJunction,
          updated_at: new Date(),
        })
        .where(eq(transactionProductJunction.id, id))
        .returning();
      return updatedJunction || null;
    } catch (error) {
      console.error('Error in updateTransactionProductJunction service:', error);
      throw error;
    }
  },

  // Delete transaction product junction
  async deleteTransactionProductJunction(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(transactionProductJunction).where(eq(transactionProductJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Transaction product junction deleted successfully' : 'Transaction product junction not found'
      };
    } catch (error) {
      console.error('Error in deleteTransactionProductJunction service:', error);
      throw error;
    }
  },

  // Delete all transaction product junctions for a transaction
  async deleteTransactionProductJunctionsByTransactionId(transactionId: string): Promise<{ success: boolean; message: string; deletedCount: number }> {
    try {
      const result = await db
        .delete(transactionProductJunction)
        .where(eq(transactionProductJunction.transaction_id, transactionId));
      
      const deletedCount = result.rowCount ?? 0;
      
      return {
        success: true,
        message: `Deleted ${deletedCount} transaction product junction(s)`,
        deletedCount
      };
    } catch (error) {
      console.error('Error in deleteTransactionProductJunctionsByTransactionId service:', error);
      throw error;
    }
  }
};




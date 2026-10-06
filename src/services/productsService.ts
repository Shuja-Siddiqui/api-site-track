import { productsInventory, type Product, type InsertProduct } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or, like, ilike, gt } from 'drizzle-orm';
import { batchInventoryService } from './batchInventoryService';

export const productsService = {
  // Get all products with optional filtering and pagination
  async getAllProducts(filters?: {
    search?: string;
    company_id?: string;
    construction_category?: string;
    available_only?: boolean;
    page?: number;
    limit?: number;
  }) {
    try {
      // Build conditions array for WHERE clause
      const conditions = [];
      if (filters?.search) {
        // Use case-insensitive search with ilike (PostgreSQL)
        const searchPattern = `%${filters.search}%`;
        conditions.push(
          or(
            ilike(productsInventory.name, searchPattern),
            ilike(productsInventory.brand, searchPattern),
            ilike(productsInventory.product_category, searchPattern),
            ilike(productsInventory.company_name, searchPattern)
          )
        );
      }
      
      if (filters?.company_id) {
        conditions.push(eq(productsInventory.company_id, filters.company_id));
      }
      
      if (filters?.construction_category) {
        conditions.push(
          eq(
            productsInventory.construction_category,
            filters.construction_category as 'grey' | 'finishing' | 'both'
          )
        );
      }
      
      if (filters?.available_only) {
        conditions.push(gt(productsInventory.quantity, 0));
      }
      
      // Build base query (use $dynamic() for optional where/limit/offset)
      let query = db
        .select()
        .from(productsInventory)
        .$dynamic();
      
      // Apply WHERE clause if there are conditions
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
      
      // Apply ORDER BY
      query = query.orderBy(desc(productsInventory.created_at));
      
      // Get total count before pagination
      let countQuery = db
        .select({ count: count() })
        .from(productsInventory)
        .$dynamic();
      
      if (conditions.length > 0) {
        countQuery = countQuery.where(and(...conditions));
      }
      
      const [totalCountResult] = await countQuery;
      const totalCount = totalCountResult?.count || 0;
      
      // Apply pagination using SQL LIMIT/OFFSET
      if (filters?.page && filters?.limit) {
        const page = typeof filters.page === 'string' ? parseInt(filters.page, 10) : Number(filters.page);
        const limit = typeof filters.limit === 'string' ? parseInt(filters.limit, 10) : Number(filters.limit);
        if (!isNaN(page) && !isNaN(limit) && page > 0 && limit > 0) {
          const offset = (page - 1) * limit;
          query = query.limit(limit).offset(offset);
        }
      }
      
      const productsList = await query;
      
      return {
        data: productsList,
        totalCount,
      };
    } catch (error) {
      console.error('Error in getAllProducts service:', error);
      throw error;
    }
  },

  // Get product statistics
  async getProductStats() {
    try {
      const [totalResult] = await db.select({ count: count() }).from(productsInventory);
      
      // Get total value from batches (actual prices)
      const { batchInventory } = await import('../shared/schema');
      const [valueResult] = await db.select({
        totalValue: sql<number>`COALESCE(SUM(${batchInventory.available_quantity} * ${batchInventory.purchase_price_per_unit}), 0)`,
      }).from(batchInventory);
      
      const quantityResult = await db.select({
        totalQuantity: sql<number>`SUM(${productsInventory.quantity})`,
        averageQuantity: sql<number>`AVG(${productsInventory.quantity})`,
      }).from(productsInventory);

      const categoriesResult = await db.select({
        product_category: productsInventory.product_category,
        count: count(),
      }).from(productsInventory).groupBy(productsInventory.product_category);

      const constructionCategoriesResult = await db.select({
        construction_category: productsInventory.construction_category,
        count: count(),
      }).from(productsInventory).groupBy(productsInventory.construction_category);

      return {
        totalProducts: totalResult?.count || 0,
        totalValue: valueResult?.totalValue || 0,
        totalQuantity: quantityResult[0]?.totalQuantity || 0,
        averageQuantity: quantityResult[0]?.averageQuantity || 0,
        productCategories: categoriesResult,
        constructionCategories: constructionCategoriesResult,
      };
    } catch (error) {
      console.error('Error in getProductStats service:', error);
      throw error;
    }
  },

  // Get product by ID
  async getProductById(id: string): Promise<Product | null> {
    try {
      const [product] = await db.select().from(productsInventory).where(eq(productsInventory.id, id));
      
      if (product) {
        // Ensure quantity is synced with batches
        await batchInventoryService.updateProductQuantityFromBatches(id);
        // Re-fetch to get updated quantity
        const [updatedProduct] = await db
          .select()
          .from(productsInventory)
          .where(eq(productsInventory.id, id));
        return updatedProduct || null;
      }
      
      return null;
    } catch (error) {
      console.error('Error in getProductById service:', error);
      throw error;
    }
  },

  // Create new product
  async createProduct(productData: InsertProduct): Promise<Product> {
    try {
      const processedProduct = await insertWithDefaults('products_inventory', productData);
      const [newProduct] = await db
        .insert(productsInventory)
        .values(processedProduct)
        .returning();
      return newProduct;
    } catch (error) {
      console.error('Error in createProduct service:', error);
      throw error;
    }
  },

  // Update product
  async updateProduct(id: string, productData: Partial<InsertProduct>): Promise<Product | null> {
    try {
      const [updatedProduct] = await db
        .update(productsInventory)
        .set({
          ...productData,
          updated_at: sql`now()`,
        })
        .where(eq(productsInventory.id, id))
        .returning();
      return updatedProduct || null;
    } catch (error) {
      console.error('Error in updateProduct service:', error);
      throw error;
    }
  },

  // Delete product
  async deleteProduct(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(productsInventory).where(eq(productsInventory.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Product deleted successfully' : 'Product not found'
      };
    } catch (error) {
      console.error('Error in deleteProduct service:', error);
      throw error;
    }
  },

  // Get products by category
  async getProductsByCategory(category: string) {
    try {
      const productsList = await db
        .select()
        .from(productsInventory)
        .where(eq(productsInventory.product_category, category))
        .orderBy(desc(productsInventory.created_at));
      return productsList;
    } catch (error) {
      console.error('Error in getProductsByCategory service:', error);
      throw error;
    }
  },

  // Get products by construction category
  async getProductsByConstructionCategory(category: string) {
    try {
      const productsList = await db
        .select()
        .from(productsInventory)
        .where(
          eq(
            productsInventory.construction_category,
            category as 'grey' | 'finishing' | 'both'
          )
        )
        .orderBy(desc(productsInventory.created_at));
      return productsList;
    } catch (error) {
      console.error('Error in getProductsByConstructionCategory service:', error);
      throw error;
    }
  },

  // Search products
  async searchProducts(searchTerm: string) {
    try {
      const productsList = await db
        .select()
        .from(productsInventory)
        .where(
          or(
            like(productsInventory.name, `%${searchTerm}%`),
            like(productsInventory.brand, `%${searchTerm}%`),
            like(productsInventory.product_category, `%${searchTerm}%`)
          )
        )
        .orderBy(desc(productsInventory.created_at));
      return productsList;
    } catch (error) {
      console.error('Error in searchProducts service:', error);
      throw error;
    }
  },

  // Get inventory history for a product (using transaction_product_junction)
  async getProductInventoryHistory(productId: string) {
    try {
      const { transactionProductJunction, transactions } = await import('../shared/schema');
      const history = await db
        .select({
          id: transactionProductJunction.id,
          product_id: transactionProductJunction.product_id,
          transaction_id: transactionProductJunction.transaction_id,
          batch_id: transactionProductJunction.batch_id,
          type: transactionProductJunction.type,
          quantity: transactionProductJunction.quantity,
          quantity_before: transactionProductJunction.quantity_before,
          quantity_after: transactionProductJunction.quantity_after,
          unit_price: transactionProductJunction.unit_price,
          per_unit_rate: transactionProductJunction.per_unit_rate,
          total_amount: transactionProductJunction.total_amount,
          notes: transactionProductJunction.notes,
          discount: transactionProductJunction.discount,
          discount_per_unit: transactionProductJunction.discount_per_unit,
          created_at: transactionProductJunction.created_at,
          updated_at: transactionProductJunction.updated_at,
          // Transaction details
          transaction_type: transactions.type,
          transaction_date: transactions.date,
        })
        .from(transactionProductJunction)
        .leftJoin(transactions, eq(transactionProductJunction.transaction_id, transactions.id))
        .where(eq(transactionProductJunction.product_id, productId))
        .orderBy(desc(transactionProductJunction.created_at));
      return history;
    } catch (error) {
      console.error('Error in getProductInventoryHistory service:', error);
      throw error;
    }
  }
};

import { purchasersProductJunction, purchasers as purchasersTable, productsInventory, type PurchasersProductJunction, type InsertPurchasersProductJunction, type Purchaser, type Product } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or, inArray } from 'drizzle-orm';

export const purchaserProductsService = {
  // Get all purchaser-product relationships with purchaser and product details
  async getAllPurchaserProducts(filters?: {
    purchaserId?: string;
    productId?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db
        .select({
          id: purchasersProductJunction.id,
          purchaser_id: purchasersProductJunction.purchaser_id,
          product_id: purchasersProductJunction.product_id,
          created_at: purchasersProductJunction.created_at,
          updated_at: purchasersProductJunction.updated_at,
          purchaser: {
            id: purchasersTable.id,
            name: purchasersTable.name,
            status: purchasersTable.status,
            city: purchasersTable.city,
          },
          product: {
            id: productsInventory.id,
            name: productsInventory.name,
            brand: productsInventory.brand,
            unit: productsInventory.unit,
            current_price: productsInventory.current_price,
            construction_category: productsInventory.construction_category,
          }
        })
        .from(purchasersProductJunction)
        .leftJoin(purchasersTable, eq(purchasersProductJunction.purchaser_id, purchasersTable.id))
        .leftJoin(productsInventory, eq(purchasersProductJunction.product_id, productsInventory.id))
        .orderBy(desc(purchasersProductJunction.created_at))
        .$dynamic();

      // Apply filters
      if (filters?.purchaserId) {
        query = query.where(eq(purchasersProductJunction.purchaser_id, filters.purchaserId));
      }
      
      if (filters?.productId) {
        query = query.where(eq(purchasersProductJunction.product_id, filters.productId));
      }

      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error('Error in getAllPurchaserProducts service:', error);
      throw error;
    }
  },

  // Get products by purchaser ID
  async getProductsByPurchaser(purchaserId: string) {
    try {
      const products = await db
        .select({
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          current_price: productsInventory.current_price,
          construction_category: productsInventory.construction_category,
          created_at: productsInventory.created_at,
          updated_at: productsInventory.updated_at,
          junction_id: purchasersProductJunction.id,
          junction_created_at: purchasersProductJunction.created_at,
        })
        .from(purchasersProductJunction)
        .leftJoin(productsInventory, eq(purchasersProductJunction.product_id, productsInventory.id))
        .where(eq(purchasersProductJunction.purchaser_id, purchaserId))
        .orderBy(desc(purchasersProductJunction.created_at));
      
      return products;
    } catch (error) {
      console.error('Error in getProductsByPurchaser service:', error);
      throw error;
    }
  },

  // Get purchasers by product ID
  async getPurchasersByProduct(productId: string) {
    try {
      const purchasersList = await db
        .select({
          id: purchasersTable.id,
          name: purchasersTable.name,
          number: purchasersTable.number,
          cnic: purchasersTable.cnic,
          city: purchasersTable.city,
          status: purchasersTable.status,
          created_at: purchasersTable.created_at,
          updated_at: purchasersTable.updated_at,
          junction_id: purchasersProductJunction.id,
          junction_created_at: purchasersProductJunction.created_at,
        })
        .from(purchasersProductJunction)
        .leftJoin(purchasersTable, eq(purchasersProductJunction.purchaser_id, purchasersTable.id))
        .where(eq(purchasersProductJunction.product_id, productId))
        .orderBy(desc(purchasersProductJunction.created_at));
      
      return purchasersList;
    } catch (error) {
      console.error('Error in getPurchasersByProduct service:', error);
      throw error;
    }
  },

  // Get purchasers by multiple product IDs (distinct purchasers)
  async getPurchasersByProductIds(productIds: string[]) {
    try {
      if (!productIds || productIds.length === 0) {
        return [];
      }
      
      // Get all purchasers associated with any of the product IDs
      const purchasersList = await db
        .select({
          id: purchasersTable.id,
          name: purchasersTable.name,
          number: purchasersTable.number,
          cnic: purchasersTable.cnic,
          city: purchasersTable.city,
          status: purchasersTable.status,
          created_at: purchasersTable.created_at,
          updated_at: purchasersTable.updated_at,
        })
        .from(purchasersProductJunction)
        .leftJoin(purchasersTable, eq(purchasersProductJunction.purchaser_id, purchasersTable.id))
        .where(inArray(purchasersProductJunction.product_id, productIds))
        .orderBy(purchasersTable.name);
      
      // Filter to get distinct purchasers by ID
      const uniquePurchasers = purchasersList.reduce((acc, purchaser) => {
        if (purchaser.id && !acc.find(p => p.id === purchaser.id)) {
          acc.push(purchaser);
        }
        return acc;
      }, [] as typeof purchasersList);
      
      return uniquePurchasers;
    } catch (error) {
      console.error('Error in getPurchasersByProductIds service:', error);
      throw error;
    }
  },

  // Get purchaser-product statistics
  async getPurchaserProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: count() }).from(purchasersProductJunction);
      
      const purchaserStats = await db
        .select({
          purchaser_id: purchasersProductJunction.purchaser_id,
          purchaser_name: purchasersTable.name,
          product_count: count(purchasersProductJunction.product_id),
        })
        .from(purchasersProductJunction)
        .leftJoin(purchasersTable, eq(purchasersProductJunction.purchaser_id, purchasersTable.id))
        .groupBy(purchasersProductJunction.purchaser_id, purchasersTable.name)
        .orderBy(desc(count(purchasersProductJunction.product_id)));

      const productStats = await db
        .select({
          product_id: purchasersProductJunction.product_id,
          product_name: productsInventory.name,
          purchaser_count: count(purchasersProductJunction.purchaser_id),
        })
        .from(purchasersProductJunction)
        .leftJoin(productsInventory, eq(purchasersProductJunction.product_id, productsInventory.id))
        .groupBy(purchasersProductJunction.product_id, productsInventory.name)
        .orderBy(desc(count(purchasersProductJunction.purchaser_id)));

      return {
        totalRelationships: totalRelationships?.count || 0,
        purchaserStats,
        productStats,
      };
    } catch (error) {
      console.error('Error in getPurchaserProductStats service:', error);
      throw error;
    }
  },

  // Create purchaser-product relationship
  async createPurchaserProduct(relationshipData: InsertPurchasersProductJunction): Promise<PurchasersProductJunction> {
    try {
      // 1 product → 1 purchaser: replace any existing link for this product
      await db
        .delete(purchasersProductJunction)
        .where(eq(purchasersProductJunction.product_id, relationshipData.product_id));

      const processedRelationship = await insertWithDefaults('purchasers_product_junction', relationshipData);
      const [newRelationship] = await db
        .insert(purchasersProductJunction)
        .values(processedRelationship)
        .returning();
      return newRelationship;
    } catch (error) {
      console.error('Error in createPurchaserProduct service:', error);
      throw error;
    }
  },

  // Delete purchaser-product relationship by ID
  async deletePurchaserProduct(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(purchasersProductJunction).where(eq(purchasersProductJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Purchaser-product relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deletePurchaserProduct service:', error);
      throw error;
    }
  },

  // Delete purchaser-product relationship by purchaser and product IDs
  async deletePurchaserProductByIds(purchaserId: string, productId: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db
        .delete(purchasersProductJunction)
        .where(
          and(
            eq(purchasersProductJunction.purchaser_id, purchaserId),
            eq(purchasersProductJunction.product_id, productId)
          )
        );
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Purchaser-product relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deletePurchaserProductByIds service:', error);
      throw error;
    }
  },

  // Check if purchaser-product relationship exists
  async relationshipExists(purchaserId: string, productId: string): Promise<boolean> {
    try {
      const [relationship] = await db
        .select({ id: purchasersProductJunction.id })
        .from(purchasersProductJunction)
        .where(
          and(
            eq(purchasersProductJunction.purchaser_id, purchaserId),
            eq(purchasersProductJunction.product_id, productId)
          )
        );
      
      return !!relationship;
    } catch (error) {
      console.error('Error in relationshipExists service:', error);
      throw error;
    }
  }
};

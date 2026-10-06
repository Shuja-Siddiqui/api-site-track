import { invoiceProductJunction, invoices as invoicesTable, productsInventory, accountReceivables, type InvoiceProductJunction, type InsertInvoiceProductJunction } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or } from 'drizzle-orm';

export const invoiceProductsService = {
  // Get all invoice-product relationships with invoice and product details
  async getAllInvoiceProducts(filters?: {
    invoiceId?: string;
    productId?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db
        .select({
          id: invoiceProductJunction.id,
          invoice_id: invoiceProductJunction.invoice_id,
          product_id: invoiceProductJunction.product_id,
          units_of_product: invoiceProductJunction.units_of_product,
          amount_of_product: invoiceProductJunction.amount_of_product,
          created_at: invoiceProductJunction.created_at,
          updated_at: invoiceProductJunction.updated_at,
          invoice: {
            id: invoicesTable.id,
            invoice_number: invoicesTable.invoice_number,
            total_amount: invoicesTable.total_amount,
            status: invoicesTable.status,
            accountReceivable: {
              id: accountReceivables.id,
              name: accountReceivables.name,
            },
          },
          product: {
            id: productsInventory.id,
            name: productsInventory.name,
            brand: productsInventory.brand,
            unit: productsInventory.unit,
            current_price: productsInventory.current_price,
            construction_category: productsInventory.construction_category,
          },
        } as any)
        .from(invoiceProductJunction)
        .leftJoin(invoicesTable, eq(invoiceProductJunction.invoice_id, invoicesTable.id))
        .leftJoin(accountReceivables, eq(invoicesTable.account_receivable_id, accountReceivables.id))
        .leftJoin(productsInventory, eq(invoiceProductJunction.product_id, productsInventory.id))
        .orderBy(desc(invoiceProductJunction.created_at))
        .$dynamic();

      // Apply filters
      if (filters?.invoiceId) {
        query = query.where(eq(invoiceProductJunction.invoice_id, filters.invoiceId));
      }
      
      if (filters?.productId) {
        query = query.where(eq(invoiceProductJunction.product_id, filters.productId));
      }

      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error('Error in getAllInvoiceProducts service:', error);
      throw error;
    }
  },

  // Get products by invoice ID
  async getProductsByInvoice(invoiceId: string) {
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
          junction_id: invoiceProductJunction.id,
          units_of_product: invoiceProductJunction.units_of_product,
          amount_of_product: invoiceProductJunction.amount_of_product,
          junction_created_at: invoiceProductJunction.created_at,
        })
        .from(invoiceProductJunction)
        .leftJoin(productsInventory, eq(invoiceProductJunction.product_id, productsInventory.id))
        .where(eq(invoiceProductJunction.invoice_id, invoiceId))
        .orderBy(desc(invoiceProductJunction.created_at));
      
      return products;
    } catch (error) {
      console.error('Error in getProductsByInvoice service:', error);
      throw error;
    }
  },

  // Get invoice-product statistics
  async getInvoiceProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: count() }).from(invoiceProductJunction);
      
      const invoiceStats = await db
        .select({
          invoice_id: invoiceProductJunction.invoice_id,
          invoice_number: invoicesTable.invoice_number,
          product_count: count(invoiceProductJunction.product_id),
          total_amount: sql<number>`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`,
        })
        .from(invoiceProductJunction)
        .leftJoin(invoicesTable, eq(invoiceProductJunction.invoice_id, invoicesTable.id))
        .groupBy(invoiceProductJunction.invoice_id, invoicesTable.invoice_number)
        .orderBy(desc(count(invoiceProductJunction.product_id)));

      const productStats = await db
        .select({
          product_id: invoiceProductJunction.product_id,
          product_name: productsInventory.name,
          invoice_count: count(invoiceProductJunction.invoice_id),
          total_units: sql<number>`COALESCE(SUM(${invoiceProductJunction.units_of_product}), 0)`,
          total_amount: sql<number>`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`,
        })
        .from(invoiceProductJunction)
        .leftJoin(productsInventory, eq(invoiceProductJunction.product_id, productsInventory.id))
        .groupBy(invoiceProductJunction.product_id, productsInventory.name)
        .orderBy(desc(count(invoiceProductJunction.invoice_id)));

      return {
        totalRelationships: totalRelationships?.count || 0,
        invoiceStats,
        productStats,
      };
    } catch (error) {
      console.error('Error in getInvoiceProductStats service:', error);
      throw error;
    }
  },

  // Create invoice-product relationship
  async createInvoiceProduct(relationshipData: InsertInvoiceProductJunction): Promise<InvoiceProductJunction> {
    try {
      const processedRelationship = await insertWithDefaults('invoice_product_junction', relationshipData);
      const [newRelationship] = await db
        .insert(invoiceProductJunction)
        .values(processedRelationship)
        .returning();
      return newRelationship;
    } catch (error) {
      console.error('Error in createInvoiceProduct service:', error);
      throw error;
    }
  },

  // Update invoice-product relationship
  async updateInvoiceProduct(id: string, relationshipData: Partial<InsertInvoiceProductJunction>): Promise<InvoiceProductJunction | null> {
    try {
      const processedRelationship = await insertWithDefaults('invoice_product_junction', relationshipData);
      const [updatedRelationship] = await db
        .update(invoiceProductJunction)
        .set({ ...processedRelationship, updated_at: new Date() })
        .where(eq(invoiceProductJunction.id, id))
        .returning();
      return updatedRelationship || null;
    } catch (error) {
      console.error('Error in updateInvoiceProduct service:', error);
      throw error;
    }
  },

  // Delete invoice-product relationship by ID
  async deleteInvoiceProduct(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(invoiceProductJunction).where(eq(invoiceProductJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Invoice product relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deleteInvoiceProduct service:', error);
      throw error;
    }
  },

  // Delete invoice-product relationship by invoice and product IDs
  async deleteInvoiceProductByIds(invoiceId: string, productId: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db
        .delete(invoiceProductJunction)
        .where(
          and(
            eq(invoiceProductJunction.invoice_id, invoiceId),
            eq(invoiceProductJunction.product_id, productId)
          )
        );
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Invoice product relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deleteInvoiceProductByIds service:', error);
      throw error;
    }
  },

  // Check if invoice-product relationship exists
  async relationshipExists(invoiceId: string, productId: string): Promise<boolean> {
    try {
      const [relationship] = await db
        .select({ id: invoiceProductJunction.id })
        .from(invoiceProductJunction)
        .where(
          and(
            eq(invoiceProductJunction.invoice_id, invoiceId),
            eq(invoiceProductJunction.product_id, productId)
          )
        );
      
      return !!relationship;
    } catch (error) {
      console.error('Error in relationshipExists service:', error);
      throw error;
    }
  }
};







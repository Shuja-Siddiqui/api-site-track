import { invoices, accountReceivables, invoiceProductJunction, productsInventory, type Invoice, type InsertInvoice } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or, like } from 'drizzle-orm';

export const invoicesService = {
  // Get all invoices with filtering and pagination
  async getAllInvoices(filters?: {
    search?: string;
    status?: string;
    account_receivable_id?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db
        .select({
          id: invoices.id,
          account_receivable_id: invoices.account_receivable_id,
          invoice_number: invoices.invoice_number,
          total_amount: invoices.total_amount,
          status: invoices.status,
          created_at: invoices.created_at,
          updated_at: invoices.updated_at,
          accountReceivable: {
            id: accountReceivables.id,
            name: accountReceivables.name,
            number: accountReceivables.number,
            city: accountReceivables.city,
          }
        })
        .from(invoices)
        .leftJoin(accountReceivables, eq(invoices.account_receivable_id, accountReceivables.id))
        .orderBy(desc(invoices.created_at))
        .$dynamic();

      // Apply filters
      if (filters?.search) {
        query = query.where(
          or(
            like(invoices.invoice_number, `%${filters.search}%`),
            like(accountReceivables.name, `%${filters.search}%`),
            like(accountReceivables.number, `%${filters.search}%`)
          )
        );
      }

      if (filters?.status) {
        query = query.where(
          eq(invoices.status, filters.status as 'pending' | 'paid' | 'cancelled')
        );
      }

      if (filters?.account_receivable_id) {
        query = query.where(eq(invoices.account_receivable_id, filters.account_receivable_id));
      }

      // Apply pagination
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }

      const invoicesList = await query;
      return invoicesList;
    } catch (error) {
      console.error('Error in getAllInvoices service:', error);
      throw error;
    }
  },

  // Get invoice by ID with client and products
  async getInvoiceById(id: string): Promise<any | null> {
    try {
      // Get invoice with client details
      const [invoice] = await db
        .select({
          id: invoices.id,
          account_receivable_id: invoices.account_receivable_id,
          invoice_number: invoices.invoice_number,
          total_amount: invoices.total_amount,
          status: invoices.status,
          created_at: invoices.created_at,
          updated_at: invoices.updated_at,
          accountReceivable: {
            id: accountReceivables.id,
            name: accountReceivables.name,
            number: accountReceivables.number,
            cnic: accountReceivables.cnic,
            city: accountReceivables.city,
            address: accountReceivables.address,
            status: accountReceivables.status,
          }
        })
        .from(invoices)
        .leftJoin(accountReceivables, eq(invoices.account_receivable_id, accountReceivables.id))
        .where(eq(invoices.id, id));

      if (!invoice) {
        return null;
      }

      // Get invoice products
      const invoiceProducts = await db
        .select({
          id: invoiceProductJunction.id,
          product_id: invoiceProductJunction.product_id,
          units_of_product: invoiceProductJunction.units_of_product,
          amount_of_product: invoiceProductJunction.amount_of_product,
          created_at: invoiceProductJunction.created_at,
          product: {
            id: productsInventory.id,
            name: productsInventory.name,
            brand: productsInventory.brand,
            unit: productsInventory.unit,
            current_price: productsInventory.current_price,
            construction_category: productsInventory.construction_category,
          }
        })
        .from(invoiceProductJunction)
        .leftJoin(productsInventory, eq(invoiceProductJunction.product_id, productsInventory.id))
        .where(eq(invoiceProductJunction.invoice_id, id))
        .orderBy(desc(invoiceProductJunction.created_at));

      return {
        ...invoice,
        products: invoiceProducts
      };
    } catch (error) {
      console.error('Error in getInvoiceById service:', error);
      throw error;
    }
  },

  // Get invoice statistics
  async getInvoiceStats() {
    try {
      const [totalInvoices] = await db.select({ count: count() }).from(invoices);
      
      const statusBreakdown = await db
        .select({
          status: invoices.status,
          count: count(invoices.id),
        })
        .from(invoices)
        .groupBy(invoices.status);

      const totalAmount = await db
        .select({
          total: sql<number>`COALESCE(SUM(${invoices.total_amount}), 0)`,
        })
        .from(invoices);

      const accountReceivableBreakdown = await db
        .select({
          account_receivable_id: invoices.account_receivable_id,
          account_receivable_name: accountReceivables.name,
          invoice_count: count(invoices.id),
          total_amount: sql<number>`COALESCE(SUM(${invoices.total_amount}), 0)`,
        })
        .from(invoices)
        .leftJoin(accountReceivables, eq(invoices.account_receivable_id, accountReceivables.id))
        .groupBy(invoices.account_receivable_id, accountReceivables.name)
        .orderBy(desc(count(invoices.id)));

      return {
        totalInvoices: totalInvoices?.count || 0,
        totalAmount: totalAmount[0]?.total || 0,
        statusBreakdown,
        accountReceivableBreakdown,
      };
    } catch (error) {
      console.error('Error in getInvoiceStats service:', error);
      throw error;
    }
  },

  // Create new invoice
  async createInvoice(invoiceData: InsertInvoice): Promise<Invoice> {
    try {
      const processedInvoice = await insertWithDefaults('invoices', invoiceData);
      const [newInvoice] = await db
        .insert(invoices)
        .values(processedInvoice)
        .returning();
      return newInvoice;
    } catch (error) {
      console.error('Error in createInvoice service:', error);
      throw error;
    }
  },

  // Update invoice
  async updateInvoice(id: string, invoiceData: Partial<InsertInvoice>): Promise<Invoice | null> {
    try {
      const processedInvoice = await insertWithDefaults('invoices', invoiceData);
      const [updatedInvoice] = await db
        .update(invoices)
        .set({ ...processedInvoice, updated_at: new Date() })
        .where(eq(invoices.id, id))
        .returning();
      return updatedInvoice || null;
    } catch (error) {
      console.error('Error in updateInvoice service:', error);
      throw error;
    }
  },

  // Delete invoice
  async deleteInvoice(id: string): Promise<{ success: boolean; message: string }> {
    try {
      // First delete all invoice-product relationships
      await db.delete(invoiceProductJunction).where(eq(invoiceProductJunction.invoice_id, id));
      
      // Then delete the invoice
      const result = await db.delete(invoices).where(eq(invoices.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Invoice deleted successfully' : 'Invoice not found'
      };
    } catch (error) {
      console.error('Error in deleteInvoice service:', error);
      throw error;
    }
  }
};

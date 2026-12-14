import { accountPayableProductionJunction, accountPayables as accountPayablesTable, productsInventory, type AccountPayableProductionJunction, type InsertAccountPayableProductionJunction, type AccountPayable, type Product } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, inArray } from 'drizzle-orm';

export const accountPayableProductsService = {
  // Get all account payable-product relationships with account payable and product details
  async getAllAccountPayableProducts(filters?: {
    accountPayableId?: string;
    productId?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db
        .select({
          id: accountPayableProductionJunction.id,
          account_payable_id: accountPayableProductionJunction.account_payable_id,
          product_id: accountPayableProductionJunction.product_id,
          created_at: accountPayableProductionJunction.created_at,
          updated_at: accountPayableProductionJunction.updated_at,
          accountPayable: {
            id: accountPayablesTable.id,
            name: accountPayablesTable.name,
            status: accountPayablesTable.status,
            city: accountPayablesTable.city,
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
        .from(accountPayableProductionJunction)
        .leftJoin(accountPayablesTable, eq(accountPayableProductionJunction.account_payable_id, accountPayablesTable.id))
        .leftJoin(productsInventory, eq(accountPayableProductionJunction.product_id, productsInventory.id))
        .orderBy(desc(accountPayableProductionJunction.created_at))
        .$dynamic();

      // Apply filters
      if (filters?.accountPayableId) {
        query = query.where(eq(accountPayableProductionJunction.account_payable_id, filters.accountPayableId));
      }
      
      if (filters?.productId) {
        query = query.where(eq(accountPayableProductionJunction.product_id, filters.productId));
      }

      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error('Error in getAllAccountPayableProducts service:', error);
      throw error;
    }
  },

  // Get products by account payable ID (optional company filter = vendor ∩ company)
  async getProductsByAccountPayable(accountPayableId: string, companyId?: string) {
    try {
      const conditions = [
        eq(accountPayableProductionJunction.account_payable_id, accountPayableId),
      ];
      if (companyId) {
        conditions.push(eq(productsInventory.company_id, companyId));
      }

      const products = await db
        .select({
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          current_price: productsInventory.current_price,
          construction_category: productsInventory.construction_category,
          company_id: productsInventory.company_id,
          company_name: productsInventory.company_name,
          nominal_id: productsInventory.nominal_id,
          created_at: productsInventory.created_at,
          updated_at: productsInventory.updated_at,
          junction_id: accountPayableProductionJunction.id,
          junction_created_at: accountPayableProductionJunction.created_at,
        })
        .from(accountPayableProductionJunction)
        .leftJoin(productsInventory, eq(accountPayableProductionJunction.product_id, productsInventory.id))
        .where(and(...conditions))
        .orderBy(desc(accountPayableProductionJunction.created_at));
      
      return products;
    } catch (error) {
      console.error('Error in getProductsByAccountPayable service:', error);
      throw error;
    }
  },

  // Get account payables by product ID
  async getAccountPayablesByProduct(productId: string) {
    try {
      const accountPayablesList = await db
        .select({
          id: accountPayablesTable.id,
          name: accountPayablesTable.name,
          number: accountPayablesTable.number,
          address: accountPayablesTable.address,
          city: accountPayablesTable.city,
          status: accountPayablesTable.status,
          created_at: accountPayablesTable.created_at,
          updated_at: accountPayablesTable.updated_at,
          junction_id: accountPayableProductionJunction.id,
          junction_created_at: accountPayableProductionJunction.created_at,
        })
        .from(accountPayableProductionJunction)
        .leftJoin(accountPayablesTable, eq(accountPayableProductionJunction.account_payable_id, accountPayablesTable.id))
        .where(eq(accountPayableProductionJunction.product_id, productId))
        .orderBy(desc(accountPayableProductionJunction.created_at));
      
      return accountPayablesList;
    } catch (error) {
      console.error('Error in getAccountPayablesByProduct service:', error);
      throw error;
    }
  },

  // Get account payable-product statistics
  async getAccountPayableProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: count() }).from(accountPayableProductionJunction);
      
      const accountPayableStats = await db
        .select({
          account_payable_id: accountPayableProductionJunction.account_payable_id,
          account_payable_name: accountPayablesTable.name,
          product_count: count(accountPayableProductionJunction.product_id),
        })
        .from(accountPayableProductionJunction)
        .leftJoin(accountPayablesTable, eq(accountPayableProductionJunction.account_payable_id, accountPayablesTable.id))
        .groupBy(accountPayableProductionJunction.account_payable_id, accountPayablesTable.name)
        .orderBy(desc(count(accountPayableProductionJunction.product_id)));

      const productStats = await db
        .select({
          product_id: accountPayableProductionJunction.product_id,
          product_name: productsInventory.name,
          account_payable_count: count(accountPayableProductionJunction.account_payable_id),
        })
        .from(accountPayableProductionJunction)
        .leftJoin(productsInventory, eq(accountPayableProductionJunction.product_id, productsInventory.id))
        .groupBy(accountPayableProductionJunction.product_id, productsInventory.name)
        .orderBy(desc(count(accountPayableProductionJunction.account_payable_id)));

      return {
        totalRelationships: totalRelationships?.count || 0,
        accountPayableStats,
        productStats,
      };
    } catch (error) {
      console.error('Error in getAccountPayableProductStats service:', error);
      throw error;
    }
  },

  // Create account payable-product relationship
  async createAccountPayableProduct(relationshipData: InsertAccountPayableProductionJunction): Promise<AccountPayableProductionJunction> {
    try {
      const processedRelationship = await insertWithDefaults('account_payable_production_junction', relationshipData);
      const [newRelationship] = await db
        .insert(accountPayableProductionJunction)
        .values(processedRelationship)
        .returning();
      return newRelationship;
    } catch (error) {
      console.error('Error in createAccountPayableProduct service:', error);
      throw error;
    }
  },

  // Delete account payable-product relationship by ID
  async deleteAccountPayableProduct(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(accountPayableProductionJunction).where(eq(accountPayableProductionJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Account Payable-product relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deleteAccountPayableProduct service:', error);
      throw error;
    }
  },

  // Delete account payable-product relationship by account payable and product IDs
  async deleteAccountPayableProductByIds(accountPayableId: string, productId: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db
        .delete(accountPayableProductionJunction)
        .where(
          and(
            eq(accountPayableProductionJunction.account_payable_id, accountPayableId),
            eq(accountPayableProductionJunction.product_id, productId)
          )
        );
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Account Payable-product relationship deleted successfully' : 'Relationship not found'
      };
    } catch (error) {
      console.error('Error in deleteAccountPayableProductByIds service:', error);
      throw error;
    }
  },

  // Check if account payable-product relationship exists
  async relationshipExists(accountPayableId: string, productId: string): Promise<boolean> {
    try {
      const [relationship] = await db
        .select({ id: accountPayableProductionJunction.id })
        .from(accountPayableProductionJunction)
        .where(
          and(
            eq(accountPayableProductionJunction.account_payable_id, accountPayableId),
            eq(accountPayableProductionJunction.product_id, productId)
          )
        );
      
      return !!relationship;
    } catch (error) {
      console.error('Error in relationshipExists service:', error);
      throw error;
    }
  },

  // Get account payables by multiple product IDs
  async getAccountPayablesByProductIds(productIds: string[]): Promise<AccountPayable[]> {
    try {
      if (productIds.length === 0) {
        return [];
      }

      const accountPayables = await db
        .selectDistinct({
          id: accountPayablesTable.id,
          ap_id: accountPayablesTable.ap_id,
          name: accountPayablesTable.name,
          number: accountPayablesTable.number,
          address: accountPayablesTable.address,
          city: accountPayablesTable.city,
          status: accountPayablesTable.status,
          balance: accountPayablesTable.balance,
          initial_balance: accountPayablesTable.initial_balance,
          created_at: accountPayablesTable.created_at,
          updated_at: accountPayablesTable.updated_at,
        })
        .from(accountPayableProductionJunction)
        .innerJoin(
          accountPayablesTable,
          eq(
            accountPayableProductionJunction.account_payable_id,
            accountPayablesTable.id,
          ),
        )
        .where(inArray(accountPayableProductionJunction.product_id, productIds))
        .orderBy(accountPayablesTable.name);

      return accountPayables as AccountPayable[];
    } catch (error) {
      console.error('Error in getAccountPayablesByProductIds service:', error);
      throw error;
    }
  }
};


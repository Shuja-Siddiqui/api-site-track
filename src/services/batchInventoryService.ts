import { 
  batchInventory, 
  productsInventory,
  transactions,
  purchasers,
  accountPayables,
  accountReceivables,
  transactionProductJunction,
  transactionProductSaleJunction,
  type BatchInventory, 
  type InsertBatchInventory 
} from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, and, or, gte, gt, asc, inArray } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

export const batchInventoryService = {
  // Create a new batch
  // Optional dbClient allows running inside an explicit transaction
  async createBatch(batchData: InsertBatchInventory, dbClient: any = db): Promise<BatchInventory> {
    try {
      const processedBatch = await insertWithDefaults('batch_inventory', batchData);
      
      const [newBatch] = await dbClient
        .insert(batchInventory)
        .values(processedBatch)
        .returning();
      
      // Update product quantity (sum of all batches)
      await this.updateProductQuantityFromBatches(newBatch.product_id, dbClient);
      
      return newBatch;
    } catch (error) {
      console.error('Error in createBatch service:', error);
      throw error;
    }
  },

  // Generate batch number for a product.
  // Optional dbClient — must use the open transaction on Vercel (pool max=1).
  async generateBatchNumber(productId: string, dbClient: any = db): Promise<string> {
    try {
      // Get product name to create short code
      const [product] = await dbClient
        .select({ name: productsInventory.name })
        .from(productsInventory)
        .where(eq(productsInventory.id, productId));

      if (!product) {
        throw new Error('Product not found');
      }

      // Create short code from product name (first 3 letters, uppercase)
      const productCode = product.name.substring(0, 3).toUpperCase().replace(/\s/g, '');

      // Get existing batches for this product
      const existingBatches = await dbClient
        .select({ batch_number: batchInventory.batch_number })
        .from(batchInventory)
        .where(eq(batchInventory.product_id, productId))
        .orderBy(desc(batchInventory.created_at));

      // Find the highest batch number
      let maxNumber = 0;
      for (const batch of existingBatches) {
        const match = batch.batch_number.match(new RegExp(`^BATCH-${productCode}-(\\d+)$`));
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNumber) {
            maxNumber = num;
          }
        }
      }

      const nextNumber = maxNumber + 1;
      return `BATCH-${productCode}-${nextNumber.toString().padStart(3, '0')}`;
    } catch (error) {
      console.error('Error in generateBatchNumber service:', error);
      throw error;
    }
  },

  // Get all batches for a product
  async getBatchesByProduct(productId: string, includeExhausted: boolean = false) {
    try {
      const conditions = [eq(batchInventory.product_id, productId)];
      
      if (!includeExhausted) {
        conditions.push(sql`${batchInventory.available_quantity} > 0`);
      }

      const batches = await db
        .select({
          id: batchInventory.id,
          product_id: batchInventory.product_id,
          batch_number: batchInventory.batch_number,
          original_quantity: batchInventory.original_quantity,
          available_quantity: batchInventory.available_quantity,
          purchase_price_per_unit: batchInventory.purchase_price_per_unit,
          purchase_total_price: batchInventory.purchase_total_price,
          discount_per_unit: batchInventory.discount_per_unit,
          freight_per_unit: batchInventory.freight_per_unit,
          freight_amount: batchInventory.freight_amount,
          transaction_id: batchInventory.transaction_id,
          purchaser_id: batchInventory.purchaser_id,
          purchase_date: batchInventory.purchase_date,
          status: batchInventory.status,
          unit: batchInventory.unit,
          location: batchInventory.location,
          location_account_receivable_id: batchInventory.location_account_receivable_id,
          location_client_name: accountReceivables.name,
          created_at: batchInventory.created_at,
          updated_at: batchInventory.updated_at,
          product_name: productsInventory.name,
          // Fallback sources for pre-migration rows
          junction_discount: transactionProductJunction.discount,
          junction_discount_per_unit: transactionProductJunction.discount_per_unit,
          purchase_freight_amount: transactions.freight_amount,
        })
        .from(batchInventory)
        .leftJoin(productsInventory, eq(batchInventory.product_id, productsInventory.id))
        .leftJoin(
          accountReceivables,
          eq(batchInventory.location_account_receivable_id, accountReceivables.id)
        )
        .leftJoin(transactions, eq(batchInventory.transaction_id, transactions.id))
        // Only the original purchase line — sale_return / other junctions share batch_id and would duplicate rows
        .leftJoin(
          transactionProductJunction,
          and(
            eq(batchInventory.id, transactionProductJunction.batch_id),
            or(
              eq(transactionProductJunction.type, 'purchase'),
              eq(transactionProductJunction.type, 'advance_purchase_inventory'),
              eq(transactionProductJunction.type, 'dispatch_purchase'),
              sql`${transactionProductJunction.type} IS NULL`
            )
          )
        )
        .where(and(...conditions))
        .orderBy(asc(batchInventory.purchase_price_per_unit), asc(batchInventory.purchase_date));

      // Fallback allocation for rows not yet backfilled (stored freight 0 but txn has freight)
      const purchaseIds = Array.from(
        new Set(batches.map((b) => b.transaction_id).filter(Boolean))
      ) as string[];
      const purchaseQtyMap = new Map<string, number>();
      if (purchaseIds.length > 0) {
        const qtyRows = await db
          .select({
            transaction_id: batchInventory.transaction_id,
            total_qty: sql<number>`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`,
          })
          .from(batchInventory)
          .where(inArray(batchInventory.transaction_id, purchaseIds))
          .groupBy(batchInventory.transaction_id);
        for (const row of qtyRows) {
          purchaseQtyMap.set(row.transaction_id, Number(row.total_qty) || 0);
        }
      }

      return batches.map((b) => {
        const purchaseQty = purchaseQtyMap.get(b.transaction_id) || 0;
        const batchQty = Number(b.original_quantity ?? 0) || 0;
        const cost = Number(b.purchase_price_per_unit ?? 0) || 0;
        const productTotal = Number(b.purchase_total_price ?? 0) || 0;

        let discountPerUnit = Number(b.discount_per_unit ?? 0) || 0;
        if (discountPerUnit <= 0 && b.junction_discount_per_unit != null) {
          discountPerUnit = Number(b.junction_discount_per_unit) || 0;
        }

        let freightPerUnit = Number(b.freight_per_unit ?? 0) || 0;
        let freightForBatch = Number(b.freight_amount ?? 0) || 0;
        const txnFreight = Number(b.purchase_freight_amount ?? 0) || 0;
        if (freightPerUnit <= 0 && freightForBatch <= 0 && txnFreight > 0 && purchaseQty > 0) {
          freightPerUnit = txnFreight / purchaseQty;
          freightForBatch = txnFreight * (batchQty / purchaseQty);
        }

        return {
          ...b,
          discount: b.junction_discount,
          discount_per_unit: discountPerUnit.toFixed(2),
          purchase_total_qty: purchaseQty.toFixed(2),
          freight_per_unit: freightPerUnit.toFixed(4),
          freight_amount: freightForBatch.toFixed(2),
          cost_plus_freight_per_unit: (cost + freightPerUnit).toFixed(4),
          total_with_freight: (productTotal + freightForBatch).toFixed(2),
        };
      });
    } catch (error) {
      console.error('Error in getBatchesByProduct service:', error);
      throw error;
    }
  },

  // Get batches for a product with purchase transaction details (for purchase return)
  async getBatchesWithPurchaseDetails(productId: string) {
    try {
      const batches = await db
        .select({
          id: batchInventory.id,
          product_id: batchInventory.product_id,
          batch_number: batchInventory.batch_number,
          original_quantity: batchInventory.original_quantity,
          available_quantity: batchInventory.available_quantity,
          purchase_price_per_unit: batchInventory.purchase_price_per_unit,
          purchase_total_price: batchInventory.purchase_total_price,
          transaction_id: batchInventory.transaction_id,
          purchaser_id: batchInventory.purchaser_id,
          purchase_date: batchInventory.purchase_date,
          status: batchInventory.status,
          unit: batchInventory.unit,
          created_at: batchInventory.created_at,
          updated_at: batchInventory.updated_at,
          // Product details
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          // Purchase transaction details
          purchase_transaction_date: transactions.date,
          purchase_invoice_number: transactions.purchase_invoice_number,
          account_payable_id: transactions.account_payable_id,
          company_id: transactions.company_id,
          purchase_freight_amount: transactions.freight_amount,
          purchase_freight_paid: transactions.freight_paid,
          // Account payable (vendor) details
          vendor_id: accountPayables.id,
          vendor_name: accountPayables.name,
          vendor_number: accountPayables.number,
          vendor_city: accountPayables.city,
          vendor_address: accountPayables.address,
          // Discount fields from transaction_product_junction
          discount: transactionProductJunction.discount,
          discount_per_unit: transactionProductJunction.discount_per_unit,
        })
        .from(batchInventory)
        .leftJoin(productsInventory, eq(batchInventory.product_id, productsInventory.id))
        .leftJoin(transactions, eq(batchInventory.transaction_id, transactions.id))
        .leftJoin(accountPayables, eq(transactions.account_payable_id, accountPayables.id))
        .leftJoin(
          transactionProductJunction,
          and(
            eq(batchInventory.id, transactionProductJunction.batch_id),
            or(
              eq(transactionProductJunction.type, 'purchase'),
              eq(transactionProductJunction.type, 'advance_purchase_inventory'),
              sql`${transactionProductJunction.type} IS NULL`
            )
          )
        )
        .where(
          and(
            eq(batchInventory.product_id, productId),
            sql`${batchInventory.available_quantity} > 0`,
            eq(batchInventory.status, 'active')
          )
        )
        .orderBy(desc(batchInventory.purchase_date));

      return batches;
    } catch (error) {
      console.error('Error in getBatchesWithPurchaseDetails service:', error);
      throw error;
    }
  },

  // Get batches with sale details for a product (for sale return)
  async getBatchesWithSaleDetails(productId: string) {
    try {
      const batches = await db
        .select({
          id: transactionProductSaleJunction.id,
          batch_id: transactionProductSaleJunction.batch_id,
          product_id: transactionProductSaleJunction.product_id,
          transaction_id: transactionProductSaleJunction.transaction_id,
          quantity_sold: transactionProductSaleJunction.quantity,
          sale_price: transactionProductSaleJunction.sale_price,
          purchase_price: transactionProductSaleJunction.purchase_price,
          profit_loss: transactionProductSaleJunction.profit_loss,
          // Batch details
          batch_number: batchInventory.batch_number,
          // Product details
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          // Sale transaction details
          sale_date: transactions.date,
          sale_invoice_number: transactions.sale_invoice_number,
          account_receivable_id: transactions.account_receivable_id,
          // Account receivable (customer) details
          customer_id: accountReceivables.id,
          customer_name: accountReceivables.name,
          customer_number: accountReceivables.number,
          customer_city: accountReceivables.city,
          customer_address: accountReceivables.address,
          // Discount fields from transaction_product_junction
          discount: transactionProductJunction.discount,
          discount_per_unit: transactionProductJunction.discount_per_unit,
        })
        .from(transactionProductSaleJunction)
        .innerJoin(transactions, eq(transactionProductSaleJunction.transaction_id, transactions.id))
        .leftJoin(batchInventory, eq(transactionProductSaleJunction.batch_id, batchInventory.id))
        .leftJoin(productsInventory, eq(transactionProductSaleJunction.product_id, productsInventory.id))
        .leftJoin(accountReceivables, eq(transactions.account_receivable_id, accountReceivables.id))
        .leftJoin(transactionProductJunction, eq(transactionProductSaleJunction.transaction_product_id, transactionProductJunction.id))
        .where(
          and(
            eq(transactionProductSaleJunction.product_id, productId),
            eq(transactions.type, 'sale')
          )
        )
        .orderBy(desc(transactions.date));

      return batches;
    } catch (error) {
      console.error('Error in getBatchesWithSaleDetails service:', error);
      throw error;
    }
  },

  // Get sale transaction by invoice number with all batches
  async getSaleByInvoiceNumber(invoiceNumber: string) {
    try {
      // First, get the transaction by invoice number
      // Check sale_invoice_number for sale and advance_sale_inventory
      // Check receipt_invoice_number for advance_sale_payment
      const [transaction] = await db
        .select({
          id: transactions.id,
          type: transactions.type,
          date: transactions.date,
          sale_invoice_number: transactions.sale_invoice_number,
          receipt_invoice_number: transactions.receipt_invoice_number,
          account_receivable_id: transactions.account_receivable_id,
          company_id: transactions.company_id,
          total_amount: transactions.total_amount,
          paid_amount: transactions.paid_amount,
          remaining_payment: transactions.remaining_payment,
          mode_of_payment: transactions.mode_of_payment,
          description: transactions.description,
          // Customer details
          customer_id: accountReceivables.id,
          customer_name: accountReceivables.name,
          customer_number: accountReceivables.number,
          customer_city: accountReceivables.city,
          customer_address: accountReceivables.address,
        })
        .from(transactions)
        .leftJoin(accountReceivables, eq(transactions.account_receivable_id, accountReceivables.id))
        .where(
          and(
            or(
              eq(transactions.sale_invoice_number, invoiceNumber),
              eq(transactions.receipt_invoice_number, invoiceNumber)
            ),
            or(
              eq(transactions.type, 'sale'),
              eq(transactions.type, 'advance_sale_inventory'),
              eq(transactions.type, 'advance_sale_payment')
            )
          )
        )
        .limit(1);

      if (!transaction) {
        return null;
      }

      // Get all batches for this transaction
      const batches = await db
        .select({
          id: transactionProductSaleJunction.id,
          batch_id: transactionProductSaleJunction.batch_id,
          product_id: transactionProductSaleJunction.product_id,
          transaction_id: transactionProductSaleJunction.transaction_id,
          quantity_sold: transactionProductSaleJunction.quantity,
          sale_price: transactionProductSaleJunction.sale_price,
          purchase_price: transactionProductSaleJunction.purchase_price,
          profit_loss: transactionProductSaleJunction.profit_loss,
          // Batch details
          batch_number: batchInventory.batch_number,
          // Product details
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          // Discount fields from transaction_product_junction
          discount: transactionProductJunction.discount,
          discount_per_unit: transactionProductJunction.discount_per_unit,
        })
        .from(transactionProductSaleJunction)
        .innerJoin(transactions, eq(transactionProductSaleJunction.transaction_id, transactions.id))
        .leftJoin(batchInventory, eq(transactionProductSaleJunction.batch_id, batchInventory.id))
        .leftJoin(productsInventory, eq(transactionProductSaleJunction.product_id, productsInventory.id))
        .leftJoin(transactionProductJunction, eq(transactionProductSaleJunction.transaction_product_id, transactionProductJunction.id))
        .where(eq(transactionProductSaleJunction.transaction_id, transaction.id))
        .orderBy(asc(productsInventory.name));

      return {
        transaction,
        batches,
      };
    } catch (error) {
      console.error('Error in getSaleByInvoiceNumber service:', error);
      throw error;
    }
  },

  // Reduce batch quantity (for purchase return)
  async reduceBatchQuantity(batchId: string, returnQuantity: number, dbClient: any = db): Promise<void> {
    try {
      const [batch] = await dbClient
        .select()
        .from(batchInventory)
        .where(eq(batchInventory.id, batchId));

      if (!batch) {
        throw new Error(`Batch with ID ${batchId} not found`);
      }

      const currentAvailable = parseFloat(batch.available_quantity.toString());
      const returnQty = parseFloat(returnQuantity.toString());

      if (returnQty > currentAvailable) {
        throw new Error(`Return quantity (${returnQty}) cannot exceed available quantity (${currentAvailable})`);
      }

      const newAvailableQuantity = currentAvailable - returnQty;
      const newStatus = newAvailableQuantity <= 0 ? 'exhausted' : 'active';

      await dbClient
        .update(batchInventory)
        .set({
          available_quantity: newAvailableQuantity.toFixed(2),
          status: newStatus as any,
          updated_at: sql`now()`,
        })
        .where(eq(batchInventory.id, batchId));

      // Update product quantity from batches
      await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
    } catch (error) {
      console.error('Error in reduceBatchQuantity service:', error);
      throw error;
    }
  },

  // Increase batch quantity (for sale return - items coming back)
  async increaseBatchQuantity(batchId: string, returnQuantity: number, dbClient: any = db): Promise<void> {
    try {
      const [batch] = await dbClient
        .select()
        .from(batchInventory)
        .where(eq(batchInventory.id, batchId));

      if (!batch) {
        throw new Error(`Batch with ID ${batchId} not found`);
      }

      const currentAvailable = parseFloat(batch.available_quantity.toString());
      const returnQty = parseFloat(returnQuantity.toString());

      const newAvailableQuantity = currentAvailable + returnQty;
      const newStatus = newAvailableQuantity > 0 ? 'active' : 'exhausted';

      await dbClient
        .update(batchInventory)
        .set({
          available_quantity: newAvailableQuantity.toFixed(2),
          status: newStatus as any,
          updated_at: sql`now()`,
        })
        .where(eq(batchInventory.id, batchId));

      // Update product quantity from batches
      await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
    } catch (error) {
      console.error('Error in increaseBatchQuantity service:', error);
      throw error;
    }
  },

  /** Move an at_client (or any) batch back to warehouse and refresh warehouse product qty. */
  async moveBatchToWarehouse(batchId: string, dbClient: any = db): Promise<BatchInventory> {
    try {
      const [batch] = await dbClient
        .select()
        .from(batchInventory)
        .where(eq(batchInventory.id, batchId));

      if (!batch) {
        throw new Error(`Batch with ID ${batchId} not found`);
      }

      const [updated] = await dbClient
        .update(batchInventory)
        .set({
          location: 'warehouse',
          location_account_receivable_id: null,
          updated_at: sql`now()`,
        })
        .where(eq(batchInventory.id, batchId))
        .returning();

      await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
      return updated;
    } catch (error) {
      console.error('Error in moveBatchToWarehouse service:', error);
      throw error;
    }
  },

  /**
   * Move only `quantity` from an at_client batch to warehouse.
   * Partial returns leave the remainder at the client.
   * Returns the warehouse batch that holds the moved qty (same id if fully moved).
   */
  async moveBatchQuantityToWarehouse(
    batchId: string,
    quantity: number,
    dbClient: any = db
  ): Promise<{ sourceBatch: BatchInventory; warehouseBatch: BatchInventory }> {
    try {
      const qty = parseFloat(String(quantity));
      if (!(qty > 0)) {
        throw new Error('Move quantity must be greater than 0');
      }

      const [batch] = await dbClient
        .select()
        .from(batchInventory)
        .where(eq(batchInventory.id, batchId));

      if (!batch) {
        throw new Error(`Batch with ID ${batchId} not found`);
      }

      if (batch.location === 'warehouse') {
        return { sourceBatch: batch, warehouseBatch: batch };
      }

      const available = parseFloat(batch.available_quantity.toString());
      if (qty > available + 0.00001) {
        throw new Error(
          `Cannot move ${qty} from batch ${batch.batch_number}; available at client: ${available}`
        );
      }

      // Full remaining qty → relocate original batch
      if (qty >= available - 0.00001) {
        const warehouseBatch = await this.moveBatchToWarehouse(batchId, dbClient);
        return { sourceBatch: warehouseBatch, warehouseBatch };
      }

      // Partial: keep remainder at client, split returned qty to a warehouse batch
      const remain = available - qty;
      const unitPrice = parseFloat(batch.purchase_price_per_unit.toString());
      const discountPerUnit = parseFloat(String((batch as any).discount_per_unit ?? 0)) || 0;
      const freightPerUnit = parseFloat(String((batch as any).freight_per_unit ?? 0)) || 0;
      const movedFreightAmount = freightPerUnit * qty;
      const remainFreightAmount = freightPerUnit * remain;
      await dbClient
        .update(batchInventory)
        .set({
          available_quantity: remain.toFixed(2),
          freight_amount: remainFreightAmount.toFixed(2),
          status: remain > 0 ? ('active' as any) : ('exhausted' as any),
          updated_at: sql`now()`,
        })
        .where(eq(batchInventory.id, batchId));
      let warehouseBatchNumber = `${batch.batch_number}-R`;
      const existingWithPrefix = await dbClient
        .select({ batch_number: batchInventory.batch_number })
        .from(batchInventory)
        .where(sql`${batchInventory.batch_number} LIKE ${`${batch.batch_number}-R%`}`);
      if (existingWithPrefix.length > 0) {
        warehouseBatchNumber = `${batch.batch_number}-R${existingWithPrefix.length + 1}`;
      }

      const processed = await insertWithDefaults('batch_inventory', {
        product_id: batch.product_id,
        batch_number: warehouseBatchNumber,
        original_quantity: qty.toFixed(2),
        available_quantity: qty.toFixed(2),
        purchase_price_per_unit: batch.purchase_price_per_unit,
        purchase_total_price: (unitPrice * qty).toFixed(2),
        discount_per_unit: discountPerUnit.toFixed(2),
        freight_per_unit: freightPerUnit.toFixed(4),
        freight_amount: movedFreightAmount.toFixed(2),
        transaction_id: batch.transaction_id,
        purchaser_id: batch.purchaser_id || undefined,
        purchase_date: batch.purchase_date,
        status: 'active',
        location: 'warehouse',
        location_account_receivable_id: null,
        unit: batch.unit || undefined,
      });

      const [warehouseBatch] = await dbClient
        .insert(batchInventory)
        .values(processed)
        .returning();

      await this.updateProductQuantityFromBatches(batch.product_id, dbClient);

      const [sourceBatch] = await dbClient
        .select()
        .from(batchInventory)
        .where(eq(batchInventory.id, batchId));

      return { sourceBatch: sourceBatch || batch, warehouseBatch };
    } catch (error) {
      console.error('Error in moveBatchQuantityToWarehouse service:', error);
      throw error;
    }
  },

  /**
   * Batches / sold lines returnable for a client-dispatch return wizard.
   * Prefer sale_invoice_number (or sale_transaction_id) so the UI loads one invoice,
   * not every open line for a client.
   */
  async getClientDispatchReturnable(options: {
    accountReceivableId?: string;
    saleInvoiceNumber?: string;
    saleTransactionId?: string;
  }) {
    try {
      const invoice = (options.saleInvoiceNumber || '').trim();
      let accountReceivableId = options.accountReceivableId || '';
      let saleTransactionId = options.saleTransactionId || '';
      let saleSummary: {
        id: string;
        type: string;
        date: string | null;
        sale_invoice_number: string | null;
        total_amount: string | null;
        account_receivable_id: string | null;
        company_id: string | null;
        customer_name: string | null;
        customer_city: string | null;
        customer_number: string | null;
      } | null = null;

      if (invoice || saleTransactionId) {
        const saleWhere = invoice
          ? and(
              eq(transactions.sale_invoice_number, invoice),
              inArray(transactions.type, [
                'dispatch_sale',
                'advance_sale_inventory',
                'sale',
              ])
            )
          : and(
              eq(transactions.id, saleTransactionId),
              inArray(transactions.type, [
                'dispatch_sale',
                'advance_sale_inventory',
                'sale',
              ])
            );

        const [saleRow] = await db
          .select({
            id: transactions.id,
            type: transactions.type,
            date: transactions.date,
            sale_invoice_number: transactions.sale_invoice_number,
            total_amount: transactions.total_amount,
            account_receivable_id: transactions.account_receivable_id,
            company_id: transactions.company_id,
            customer_name: accountReceivables.name,
            customer_city: accountReceivables.city,
            customer_number: accountReceivables.number,
          })
          .from(transactions)
          .leftJoin(
            accountReceivables,
            eq(transactions.account_receivable_id, accountReceivables.id)
          )
          .where(saleWhere!)
          .orderBy(
            // Prefer dedicated dispatch_sale when invoice collides with legacy types
            sql`CASE WHEN ${transactions.type} = 'dispatch_sale' THEN 0 ELSE 1 END`,
            desc(transactions.date)
          )
          .limit(1);

        if (!saleRow?.id || !saleRow.account_receivable_id) {
          return {
            consign: [],
            sold: [],
            sale: null,
            notFound: true as const,
          };
        }
        accountReceivableId = saleRow.account_receivable_id;
        saleTransactionId = saleRow.id;
        saleSummary = {
          id: saleRow.id,
          type: saleRow.type,
          date: saleRow.date ? String(saleRow.date) : null,
          sale_invoice_number: saleRow.sale_invoice_number,
          total_amount: saleRow.total_amount
            ? String(saleRow.total_amount)
            : null,
          account_receivable_id: saleRow.account_receivable_id,
          company_id: saleRow.company_id || null,
          customer_name: saleRow.customer_name,
          customer_city: saleRow.customer_city,
          customer_number: saleRow.customer_number,
        };
      }

      if (!accountReceivableId) {
        throw new Error(
          'account_receivable_id or sale_invoice_number is required'
        );
      }

      const consignBatches = await db
        .select({
          id: batchInventory.id,
          batch_id: batchInventory.id,
          product_id: batchInventory.product_id,
          batch_number: batchInventory.batch_number,
          available_quantity: batchInventory.available_quantity,
          original_quantity: batchInventory.original_quantity,
          purchase_price_per_unit: batchInventory.purchase_price_per_unit,
          status: batchInventory.status,
          location: batchInventory.location,
          location_account_receivable_id: batchInventory.location_account_receivable_id,
          purchase_transaction_id: batchInventory.transaction_id,
          purchase_date: batchInventory.purchase_date,
          unit: batchInventory.unit,
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          purchase_invoice_number: transactions.purchase_invoice_number,
          account_payable_id: transactions.account_payable_id,
          vendor_id: accountPayables.id,
          vendor_name: accountPayables.name,
          vendor_number: accountPayables.number,
          kind: sql<string>`'consign'`.as('kind'),
        })
        .from(batchInventory)
        .leftJoin(productsInventory, eq(batchInventory.product_id, productsInventory.id))
        .leftJoin(transactions, eq(batchInventory.transaction_id, transactions.id))
        .leftJoin(accountPayables, eq(transactions.account_payable_id, accountPayables.id))
        .where(
          and(
            eq(batchInventory.location, 'at_client'),
            eq(batchInventory.location_account_receivable_id, accountReceivableId),
            sql`${batchInventory.available_quantity} > 0`
          )
        )
        .orderBy(desc(batchInventory.purchase_date));

      const purchaseTx = alias(transactions, 'purchase_tx');
      const soldFilters = [
        // Client dispatch writes dispatch_sale; legacy unpaid path used advance_sale_inventory
        inArray(transactions.type, [
          'sale',
          'advance_sale_inventory',
          'dispatch_sale',
        ]),
        eq(transactions.account_receivable_id, accountReceivableId),
        or(
          inArray(transactionProductSaleJunction.type, [
            'sale',
            'advance_sale_inventory',
            'dispatch_sale',
          ]),
          sql`${transactionProductSaleJunction.type} IS NULL`
        ),
        or(
          eq(batchInventory.location, 'at_client'),
          eq(batchInventory.location_account_receivable_id, accountReceivableId),
          eq(purchaseTx.stock_destination, 'client')
        )!,
      ];
      if (saleTransactionId) {
        soldFilters.push(
          eq(transactionProductSaleJunction.transaction_id, saleTransactionId)
        );
      }

      const soldLines = await db
        .select({
          id: transactionProductSaleJunction.id,
          batch_id: transactionProductSaleJunction.batch_id,
          product_id: transactionProductSaleJunction.product_id,
          sale_transaction_id: transactionProductSaleJunction.transaction_id,
          quantity_sold: transactionProductSaleJunction.quantity,
          sale_price: transactionProductSaleJunction.sale_price,
          purchase_price: transactionProductSaleJunction.purchase_price,
          batch_number: batchInventory.batch_number,
          available_quantity: batchInventory.available_quantity,
          status: batchInventory.status,
          location: batchInventory.location,
          location_account_receivable_id: batchInventory.location_account_receivable_id,
          purchase_transaction_id: batchInventory.transaction_id,
          purchase_price_per_unit: batchInventory.purchase_price_per_unit,
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          sale_invoice_number: transactions.sale_invoice_number,
          sale_date: transactions.date,
          account_payable_id: purchaseTx.account_payable_id,
          purchase_invoice_number: purchaseTx.purchase_invoice_number,
          purchase_freight_amount: purchaseTx.freight_amount,
          sale_freight_amount: transactions.freight_amount,
          vendor_id: accountPayables.id,
          vendor_name: accountPayables.name,
          vendor_number: accountPayables.number,
          kind: sql<string>`'sold'`.as('kind'),
        })
        .from(transactionProductSaleJunction)
        .innerJoin(transactions, eq(transactionProductSaleJunction.transaction_id, transactions.id))
        .innerJoin(batchInventory, eq(transactionProductSaleJunction.batch_id, batchInventory.id))
        .leftJoin(productsInventory, eq(transactionProductSaleJunction.product_id, productsInventory.id))
        .leftJoin(purchaseTx, eq(batchInventory.transaction_id, purchaseTx.id))
        .leftJoin(accountPayables, eq(purchaseTx.account_payable_id, accountPayables.id))
        .where(and(...soldFilters))
        .orderBy(desc(transactions.date));

      // Purchase total qty for outbound freight-per-unit defaults
      const purchaseIds = Array.from(
        new Set(
          soldLines
            .map((l) => l.purchase_transaction_id)
            .filter((id): id is string => !!id)
        )
      );
      const purchaseQtyMap = new Map<string, number>();
      if (purchaseIds.length > 0) {
        const qtyRows = await db
          .select({
            transaction_id: transactionProductJunction.transaction_id,
            total_qty: sql<number>`COALESCE(SUM(${transactionProductJunction.quantity}::numeric), 0)`,
          })
          .from(transactionProductJunction)
          .where(inArray(transactionProductJunction.transaction_id, purchaseIds))
          .groupBy(transactionProductJunction.transaction_id);
        for (const row of qtyRows) {
          purchaseQtyMap.set(row.transaction_id, Number(row.total_qty) || 0);
        }
      }

      // Subtract prior sale_return qty per sale junction (batch + sale tx)
      const soldWithRemaining = [];
      for (const line of soldLines) {
        const priorReturns = await db
          .select({
            returned: sql<number>`COALESCE(SUM(${transactionProductSaleJunction.quantity}::numeric), 0)`,
          })
          .from(transactionProductSaleJunction)
          .innerJoin(transactions, eq(transactionProductSaleJunction.transaction_id, transactions.id))
          .where(
            and(
              eq(transactionProductSaleJunction.batch_id, line.batch_id),
              inArray(transactions.type, ['sale_return', 'dispatch_sale_return']),
              eq(transactions.account_receivable_id, accountReceivableId)
            )
          );

        const soldQty = parseFloat(String(line.quantity_sold || 0));
        const returnedQty = parseFloat(String(priorReturns[0]?.returned || 0));
        const remaining = Math.max(0, soldQty - returnedQty);
        if (remaining <= 0) continue;
        const purchaseQty = line.purchase_transaction_id
          ? purchaseQtyMap.get(line.purchase_transaction_id) || 0
          : 0;
        const purchaseFreight = parseFloat(String(line.purchase_freight_amount || 0)) || 0;
        const freightPerUnit =
          purchaseFreight > 0 && purchaseQty > 0 ? purchaseFreight / purchaseQty : 0;
        soldWithRemaining.push({
          ...line,
          quantity_sold: soldQty.toFixed(2),
          quantity_returnable: remaining.toFixed(2),
          purchase_total_quantity: purchaseQty.toFixed(2),
          outbound_freight_per_unit: freightPerUnit.toFixed(4),
        });
      }

      return {
        consign: consignBatches,
        sold: soldWithRemaining,
        sale: saleSummary,
        account_receivable_id: accountReceivableId,
        notFound: false as const,
      };
    } catch (error) {
      console.error('Error in getClientDispatchReturnable service:', error);
      throw error;
    }
  },

  /**
   * Sellable qty per product for Create Sale dropdown:
   * warehouse stock + at_client stock for the given AR (if provided).
   */
  async getSellableQuantities(options?: {
    account_receivable_id?: string;
    company_id?: string;
  }): Promise<Array<{ product_id: string; available_quantity: string }>> {
    try {
      const conditions = [
        eq(batchInventory.status, 'active'),
        gt(batchInventory.available_quantity, '0'),
      ];

      if (options?.account_receivable_id) {
        conditions.push(
          or(
            eq(batchInventory.location, 'warehouse'),
            and(
              eq(batchInventory.location, 'at_client'),
              eq(
                batchInventory.location_account_receivable_id,
                options.account_receivable_id
              )
            )
          )!
        );
      } else {
        conditions.push(eq(batchInventory.location, 'warehouse'));
      }

      if (options?.company_id) {
        conditions.push(eq(productsInventory.company_id, options.company_id));
      }

      const rows = await db
        .select({
          product_id: batchInventory.product_id,
          available_quantity: sql<string>`COALESCE(SUM(${batchInventory.available_quantity}::numeric), 0)::text`,
        })
        .from(batchInventory)
        .innerJoin(
          productsInventory,
          eq(batchInventory.product_id, productsInventory.id)
        )
        .where(and(...conditions))
        .groupBy(batchInventory.product_id);

      return rows.map((r) => ({
        product_id: r.product_id,
        available_quantity: Number(r.available_quantity || 0).toFixed(2),
      }));
    } catch (error) {
      console.error('Error in getSellableQuantities service:', error);
      throw error;
    }
  },

  // Get available batches (quantity > 0) sorted by lowest price first
  // location: 'warehouse' | 'at_client' | 'all' (default warehouse for backward-compatible auto-allocation)
  // Enriches with purchase freight meta for sale UI (cost + freight per unit).
  async getAvailableBatches(
    productId: string,
    options?: {
      location?: 'warehouse' | 'at_client' | 'all';
      account_receivable_id?: string;
    }
  ) {
    try {
      const locationFilter = options?.location ?? 'warehouse';
      const conditions = [
        eq(batchInventory.product_id, productId),
        gt(batchInventory.available_quantity, '0'),
        eq(batchInventory.status, 'active'),
      ];

      if (locationFilter === 'warehouse') {
        conditions.push(eq(batchInventory.location, 'warehouse'));
      } else if (locationFilter === 'at_client') {
        conditions.push(eq(batchInventory.location, 'at_client'));
        if (options?.account_receivable_id) {
          conditions.push(eq(batchInventory.location_account_receivable_id, options.account_receivable_id));
        }
      } else if (locationFilter === 'all') {
        // Warehouse + at_client for the given AR only (warehouse-only if no AR yet)
        if (options?.account_receivable_id) {
          conditions.push(
            or(
              eq(batchInventory.location, 'warehouse'),
              and(
                eq(batchInventory.location, 'at_client'),
                eq(batchInventory.location_account_receivable_id, options.account_receivable_id)
              )
            )!
          );
        } else {
          conditions.push(eq(batchInventory.location, 'warehouse'));
        }
      }

      const batches = await db
        .select({
          id: batchInventory.id,
          product_id: batchInventory.product_id,
          batch_number: batchInventory.batch_number,
          original_quantity: batchInventory.original_quantity,
          available_quantity: batchInventory.available_quantity,
          purchase_price_per_unit: batchInventory.purchase_price_per_unit,
          purchase_total_price: batchInventory.purchase_total_price,
          discount_per_unit: batchInventory.discount_per_unit,
          freight_per_unit: batchInventory.freight_per_unit,
          freight_amount: batchInventory.freight_amount,
          transaction_id: batchInventory.transaction_id,
          purchaser_id: batchInventory.purchaser_id,
          purchase_date: batchInventory.purchase_date,
          status: batchInventory.status,
          location: batchInventory.location,
          location_account_receivable_id: batchInventory.location_account_receivable_id,
          unit: batchInventory.unit,
          created_at: batchInventory.created_at,
          updated_at: batchInventory.updated_at,
          purchase_freight_amount: transactions.freight_amount,
          purchase_freight_paid: transactions.freight_paid,
          purchase_freight_source_account_id: transactions.freight_source_account_id,
          purchase_stock_destination: transactions.stock_destination,
        })
        .from(batchInventory)
        .leftJoin(transactions, eq(batchInventory.transaction_id, transactions.id))
        .where(and(...conditions))
        .orderBy(
          asc(batchInventory.purchase_price_per_unit),
          asc(batchInventory.purchase_date)
        );

      // Fallback qty map when stored freight_per_unit is still 0
      const purchaseIds = Array.from(
        new Set(batches.map((b) => b.transaction_id).filter(Boolean))
      ) as string[];
      const purchaseQtyMap = new Map<string, number>();
      if (purchaseIds.length > 0) {
        const qtyRows = await db
          .select({
            transaction_id: batchInventory.transaction_id,
            total_qty: sql<number>`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`,
          })
          .from(batchInventory)
          .where(inArray(batchInventory.transaction_id, purchaseIds))
          .groupBy(batchInventory.transaction_id);
        for (const row of qtyRows) {
          purchaseQtyMap.set(row.transaction_id, Number(row.total_qty) || 0);
        }
      }

      return batches.map((b) => {
        const freightAmt = Number(b.purchase_freight_amount ?? 0) || 0;
        const purchaseQty = purchaseQtyMap.get(b.transaction_id) || 0;
        const clientPaidFreight =
          freightAmt > 0 &&
          b.purchase_freight_paid === true &&
          !b.purchase_freight_source_account_id;
        // Vendor or company freight is recoverable from client; client-paid is not
        const billableFreight =
          freightAmt > 0 && !clientPaidFreight ? freightAmt : 0;

        let freightPerUnit = Number(b.freight_per_unit ?? 0) || 0;
        if (clientPaidFreight || billableFreight <= 0) {
          freightPerUnit = 0;
        } else if (freightPerUnit <= 0 && purchaseQty > 0) {
          freightPerUnit = billableFreight / purchaseQty;
        }

        const cost = Number(b.purchase_price_per_unit ?? 0) || 0;

        return {
          ...b,
          purchase_total_qty: purchaseQty.toFixed(2),
          freight_per_unit: freightPerUnit.toFixed(4),
          cost_plus_freight_per_unit: (cost + freightPerUnit).toFixed(4),
          billable_freight_to_client: billableFreight > 0,
        };
      });
    } catch (error) {
      console.error('Error in getAvailableBatches service:', error);
      throw error;
    }
  },

  // Select batches for sale (lowest price first algorithm)
  async selectBatchesForSale(productId: string, quantity: number): Promise<Array<{
    batch: BatchInventory;
    quantityToUse: number;
  }>> {
    try {
      const availableBatches = await this.getAvailableBatches(productId);
      
      if (availableBatches.length === 0) {
        throw new Error(`No available batches found for product ${productId}`);
      }

      // Calculate total available quantity
      const totalAvailable = availableBatches.reduce((sum, batch) => {
        return sum + parseFloat(batch.available_quantity.toString());
      }, 0);

      if (totalAvailable < quantity) {
        throw new Error(`Insufficient inventory. Available: ${totalAvailable}, Required: ${quantity}`);
      }

      // Allocate quantity to batches (lowest price first)
      const allocation: Array<{ batch: BatchInventory; quantityToUse: number }> = [];
      let remainingQuantity = quantity;

      for (const batch of availableBatches) {
        if (remainingQuantity <= 0) break;

        const batchQuantity = parseFloat(batch.available_quantity.toString());
        const quantityToUse = Math.min(batchQuantity, remainingQuantity);

        allocation.push({
          batch,
          quantityToUse
        });

        remainingQuantity -= quantityToUse;
      }

      return allocation;
    } catch (error) {
      console.error('Error in selectBatchesForSale service:', error);
      throw error;
    }
  },

  // Update batch quantity
  // Optional dbClient allows running inside an explicit transaction
  async updateBatchQuantity(batchId: string, quantityChange: number, dbClient: any = db): Promise<BatchInventory | null> {
    try {
      const [batch] = await dbClient
        .select()
        .from(batchInventory)
        .where(eq(batchInventory.id, batchId));

      if (!batch) {
        throw new Error('Batch not found');
      }

      const currentQuantity = parseFloat(batch.available_quantity.toString());
      const newQuantity = currentQuantity + quantityChange;

      if (newQuantity < 0) {
        throw new Error('Batch quantity cannot be negative');
      }

      const [updatedBatch] = await dbClient
        .update(batchInventory)
        .set({
          available_quantity: newQuantity.toFixed(2),
          status: newQuantity === 0 ? 'exhausted' : 'active',
          updated_at: sql`now()`
        })
        .where(eq(batchInventory.id, batchId))
        .returning();

      // Update product quantity - pass dbClient to use same transaction
      await this.updateProductQuantityFromBatches(batch.product_id, dbClient);

      return updatedBatch || null;
    } catch (error) {
      console.error('Error in updateBatchQuantity service:', error);
      throw error;
    }
  },

  // Update product warehouse quantity from sum of warehouse batches only
  // Optional dbClient allows running inside an explicit transaction
  async updateProductQuantityFromBatches(productId: string, dbClient: any = db): Promise<void> {
    try {
      const [result] = await dbClient
        .select({
          totalQuantity: sql<number>`COALESCE(SUM(${batchInventory.available_quantity}), 0)`
        })
        .from(batchInventory)
        .where(
          and(
            eq(batchInventory.product_id, productId),
            eq(batchInventory.location, 'warehouse')
          )
        );

      const totalQuantity = result?.totalQuantity || 0;

      await dbClient
        .update(productsInventory)
        .set({
          quantity: totalQuantity,
          updated_at: sql`now()`
        })
        .where(eq(productsInventory.id, productId));
    } catch (error) {
      console.error('Error in updateProductQuantityFromBatches service:', error);
      throw error;
    }
  },

  // Calculate product value from batches
  async calculateProductValue(productId: string): Promise<number> {
    try {
      const [result] = await db
        .select({
          totalValue: sql<number>`COALESCE(SUM(${batchInventory.available_quantity} * ${batchInventory.purchase_price_per_unit}), 0)`
        })
        .from(batchInventory)
        .where(eq(batchInventory.product_id, productId));

      return result?.totalValue || 0;
    } catch (error) {
      console.error('Error in calculateProductValue service:', error);
      throw error;
    }
  },

  // Get batch by ID
  async getBatchById(batchId: string): Promise<BatchInventory | null> {
    try {
      const [batch] = await db
        .select()
        .from(batchInventory)
        .where(eq(batchInventory.id, batchId));

      return batch || null;
    } catch (error) {
      console.error('Error in getBatchById service:', error);
      throw error;
    }
  },

  // Get all batches with optional filtering
  async getAllBatches(filters?: {
    productId?: string;
    transactionId?: string;
    includeExhausted?: boolean;
    company_ids?: string[];
    purchaser_id?: string;
  }) {
    try {
      if (filters?.company_ids && filters.company_ids.length === 0) {
        return [];
      }

      const conditions = [];

      if (filters?.productId) {
        conditions.push(eq(batchInventory.product_id, filters.productId));
      }

      if (filters?.transactionId) {
        conditions.push(eq(batchInventory.transaction_id, filters.transactionId));
      }

      if (!filters?.includeExhausted) {
        conditions.push(sql`${batchInventory.available_quantity} > 0`);
      }

      if (filters?.company_ids && filters.company_ids.length > 0) {
        conditions.push(inArray(productsInventory.company_id, filters.company_ids));
      }

      if (filters?.purchaser_id) {
        conditions.push(eq(batchInventory.purchaser_id, filters.purchaser_id));
      }

      const batches = await db
        .select({
          id: batchInventory.id,
          product_id: batchInventory.product_id,
          batch_number: batchInventory.batch_number,
          original_quantity: batchInventory.original_quantity,
          available_quantity: batchInventory.available_quantity,
          purchase_price_per_unit: batchInventory.purchase_price_per_unit,
          purchase_total_price: batchInventory.purchase_total_price,
          transaction_id: batchInventory.transaction_id,
          purchaser_id: batchInventory.purchaser_id,
          purchase_date: batchInventory.purchase_date,
          created_at: batchInventory.created_at,
          updated_at: batchInventory.updated_at,
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
        })
        .from(batchInventory)
        .leftJoin(productsInventory, eq(batchInventory.product_id, productsInventory.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(batchInventory.created_at));

      return batches;
    } catch (error) {
      console.error('Error in getAllBatches service:', error);
      throw error;
    }
  }
};


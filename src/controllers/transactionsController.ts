import { Request, Response } from 'express';
import { transactionsService } from '../services/transactionsService';
import { insertTransactionSchema, insertTransactionSchemaPartial } from '../shared/schema';
import { z } from 'zod';
import { getRoleCompanyScope, mergePurchaserScopeFilters } from '../utils/purchaserScope';

export const transactionsController = {
  // Get all transactions
  async getAllTransactions(req: Request, res: Response) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const filters = mergePurchaserScopeFilters(
        {
          search: req.query.search as string,
          type: req.query.type as string,
          account_payable_id: req.query.account_payable_id as string,
          account_receivable_id: req.query.account_receivable_id as string,
          agency_id: req.query.agency_id as string,
          company_id: req.query.company_id as string,
          product_id: req.query.product_id as string,
          site_purchases: req.query.site_purchases as string,
          purchaser_id: req.query.purchaser_id as string,
          source_account_id: req.query.source_account_id as string,
          destination_account_id: req.query.destination_account_id as string,
          mode_of_payment: req.query.mode_of_payment as string,
          stock_destination: req.query.stock_destination as string,
          date_from: req.query.date_from as string,
          date_to: req.query.date_to as string,
          page: req.query.page ? parseInt(req.query.page as string) : undefined,
          limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        },
        scope
      );

      const transactions = await transactionsService.getAllTransactions(filters);
      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transactions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transaction statistics
  async getTransactionStats(req: Request, res: Response) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const stats = await transactionsService.getTransactionStats(
        scope.scoped
          ? {
              company_ids: scope.companyIds,
              ...(scope.kind === 'purchaser' && scope.purchaserId
                ? { purchaser_id: scope.purchaserId }
                : {}),
            }
          : undefined
      );
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching transaction stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transaction by ID
  async getTransactionById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const transaction = await transactionsService.getTransactionById(id);
      
      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      const scope = await getRoleCompanyScope(req.user);
      const txCompanyId = (transaction as any).company_id as string | null | undefined;
      const txPurchaserId = (transaction as any).purchaser_id as string | null | undefined;
      if (
        scope.scoped &&
        txCompanyId &&
        !scope.companyIds.includes(txCompanyId)
      ) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }
      if (
        scope.kind === 'purchaser' &&
        scope.scoped &&
        scope.purchaserId &&
        txPurchaserId &&
        txPurchaserId !== scope.purchaserId
      ) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }
      if (scope.kind === 'purchaser' && scope.scoped && !txCompanyId) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      res.json({
        success: true,
        data: transaction
      });
    } catch (error) {
      console.error('Error fetching transaction:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transaction with relations by ID
  async getTransactionWithRelations(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const transaction = await transactionsService.getTransactionWithRelations(id);
      
      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      res.json({
        success: true,
        data: transaction
      });
    } catch (error) {
      console.error('Error fetching transaction with relations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create new transaction
  async createTransaction(req: Request, res: Response) {
    try {
      const clearFreightFirst = req.body?.clear_freight_first === true;
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await transactionsService.createTransaction(validatedData, {
        clearFreightFirst,
      });
      
      res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        data: transaction
      });
    } catch (error) {
      console.error('Error creating transaction:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create transaction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update transaction
  async updateTransaction(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertTransactionSchemaPartial.parse(req.body);
      
      const transaction = await transactionsService.updateTransaction(id, validatedData);
      
      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      res.json({
        success: true,
        message: 'Transaction updated successfully',
        data: transaction
      });
    } catch (error) {
      console.error('Error updating transaction:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update transaction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete transaction
  async deleteTransaction(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await transactionsService.deleteTransaction(id);
      
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }

      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error('Error deleting transaction:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete transaction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transactions by type
  async getTransactionsByType(req: Request, res: Response) {
    try {
      const { type } = req.params;
      const transactions = await transactionsService.getTransactionsByType(type);
      
      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error fetching transactions by type:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transactions by type',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transactions by account
  async getTransactionsByAccount(req: Request, res: Response) {
    try {
      const { accountId } = req.params;
      const transactions = await transactionsService.getTransactionsByAccount(accountId);
      
      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error fetching transactions by account:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transactions by account',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transactions by account payable
  async getTransactionsByAccountPayable(req: Request, res: Response) {
    try {
      const { accountPayableId } = req.params;
      const { type } = req.query; // Optional filter by transaction type
      const transactions = await transactionsService.getTransactionsByAccountPayable(
        accountPayableId,
        type as string | undefined
      );

      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error fetching transactions by account payable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transactions by account payable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get all payment transactions (pay_able)
  async getPaymentTransactions(req: Request, res: Response) {
    try {
      const { account_payable_id, date_from, date_to, page, limit } = req.query;
      
      const filters: any = {};
      if (account_payable_id) filters.account_payable_id = account_payable_id as string;
      if (date_from) filters.date_from = date_from as string;
      if (date_to) filters.date_to = date_to as string;
      if (page) filters.page = parseInt(page as string, 10);
      if (limit) filters.limit = parseInt(limit as string, 10);

      const paymentTransactions = await transactionsService.getPaymentTransactions(filters);

      res.json({
        success: true,
        data: paymentTransactions,
        count: paymentTransactions.length
      });
    } catch (error) {
      console.error('Error fetching payment transactions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payment transactions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transactions by account receivable
  async getTransactionsByAccountReceivable(req: Request, res: Response) {
    try {
      const { accountReceivableId } = req.params;
      const transactions = await transactionsService.getTransactionsByAccountReceivable(accountReceivableId);
      
      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error fetching transactions by account receivable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transactions by account receivable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transactions by purchaser
  async getTransactionsByPurchaser(req: Request, res: Response) {
    try {
      let { purchaserId } = req.params;
      const scope = await getRoleCompanyScope(req.user);
      if (scope.kind === 'purchaser' && scope.scoped) {
        if (!scope.purchaserId) {
          return res.json({ success: true, data: [], count: 0 });
        }
        if (purchaserId !== scope.purchaserId) {
          return res.status(403).json({
            success: false,
            message: 'Cannot access another purchaser ledger',
          });
        }
        purchaserId = scope.purchaserId;
      }
      const transactions = await transactionsService.getTransactionsByPurchaser(purchaserId);
      
      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error fetching transactions by purchaser:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transactions by purchaser',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },


  // Search transactions
  async searchTransactions(req: Request, res: Response) {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required'
        });
      }

      const transactions = await transactionsService.searchTransactions(q as string);
      
      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error searching transactions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search transactions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get recent transactions
  async getRecentTransactions(req: Request, res: Response) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const transactions = await transactionsService.getRecentTransactions(limit);
      
      res.json({
        success: true,
        data: transactions,
        count: transactions.length
      });
    } catch (error) {
      console.error('Error fetching recent transactions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch recent transactions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create sale transaction with multiple products
  async createSaleTransactionWithProducts(req: Request, res: Response) {
    try {
      const { transaction, products } = req.body;
      
      if (!transaction || !products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Transaction data and products array are required'
        });
      }

      const validatedTransaction = insertTransactionSchema.parse(transaction);
      const result = await transactionsService.createSaleTransactionWithProducts(validatedTransaction, products);
      
      res.status(201).json({
        success: true,
        message: 'Sale transaction with products created successfully',
        data: result
      });
    } catch (error) {
      console.error('Error creating sale transaction with products:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create sale transaction with products',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get batches with purchase details for a product (for purchase return)
  async getBatchesWithPurchaseDetails(req: Request, res: Response) {
    try {
      const { product_id } = req.query;
      
      if (!product_id) {
        return res.status(400).json({
          success: false,
          message: 'Product ID is required'
        });
      }

      const { batchInventoryService } = await import('../services/batchInventoryService');
      const batches = await batchInventoryService.getBatchesWithPurchaseDetails(product_id as string);

      res.json({
        success: true,
        data: batches,
        count: batches.length
      });
    } catch (error) {
      console.error('Error fetching batches with purchase details:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch batches with purchase details',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get batches with sale details for a product (for sale return)
  async getBatchesWithSaleDetails(req: Request, res: Response) {
    try {
      const { product_id } = req.query;
      
      if (!product_id) {
        return res.status(400).json({
          success: false,
          message: 'Product ID is required'
        });
      }

      const { batchInventoryService } = await import('../services/batchInventoryService');
      const batches = await batchInventoryService.getBatchesWithSaleDetails(product_id as string);

      res.json({
        success: true,
        data: batches,
        count: batches.length
      });
    } catch (error) {
      console.error('Error fetching batches with sale details:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch batches with sale details',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  async getSaleByInvoiceNumber(req: Request, res: Response) {
    try {
      const { invoice_number } = req.query;
      
      if (!invoice_number) {
        return res.status(400).json({
          success: false,
          message: 'Invoice number is required'
        });
      }

      const { batchInventoryService } = await import('../services/batchInventoryService');
      const result = await batchInventoryService.getSaleByInvoiceNumber(invoice_number as string);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Sale transaction not found with the provided invoice number'
        });
      }

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Error fetching sale by invoice number:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch sale by invoice number',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create purchase return transaction
  async createPurchaseReturnTransaction(req: Request, res: Response) {
    try {
      const returnsSchema = z.object({
        returns: z.array(z.object({
          batch_id: z.string().min(1, 'Batch ID is required'),
          quantity: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid quantity format'),
          price_per_unit: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid price per unit format'),
          total_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid total amount format'),
          discount: z.union([z.string().regex(/^\d+(\.\d{1,2})?$/), z.null(), z.undefined()]).optional(),
          discount_per_unit: z.union([z.string().regex(/^\d+(\.\d{1,2})?$/), z.null(), z.undefined()]).optional(),
        })).min(1, 'At least one return item is required'),
      });

      // Set type to purchase_return automatically
      const bodyWithType = {
        ...req.body,
        type: 'purchase_return',
      };

      // Validate transaction data
      const validatedTransaction = insertTransactionSchema.parse(bodyWithType);
      
      // Validate returns data
      const validatedReturns = returnsSchema.parse(bodyWithType);
      
      // Combine validated data
      const validatedData = {
        ...validatedTransaction,
        returns: validatedReturns.returns,
      };
      
      const { returns, ...transactionData } = validatedData;

      const normalizedReturns = returns.map((r) => ({
        ...r,
        discount: r.discount ?? undefined,
        discount_per_unit: r.discount_per_unit ?? undefined,
      }));
      // Optional split: company share of return freight (cash debit); rest is vendor share
      const freightCompanyShare = bodyWithType.freight_company_share;
      const result = await transactionsService.createPurchaseReturnTransaction(
        {
          ...transactionData,
          ...(freightCompanyShare !== undefined && freightCompanyShare !== null
            ? { freight_company_share: freightCompanyShare }
            : {}),
        } as any,
        normalizedReturns
      );

      res.status(201).json({
        success: true,
        data: result,
        message: 'Purchase return transaction created successfully',
      });
    } catch (error) {
      console.error('Error creating purchase return transaction:', error);
      const detail = error instanceof Error ? error.message : 'Unknown error';
      const isClientError =
        /insufficient balance|not found|required|cannot exceed|must be/i.test(detail);
      res.status(isClientError ? 400 : 500).json({
        success: false,
        message: detail,
        error: detail,
      });
    }
  },

  // Create sale return transaction
  async createSaleReturnTransaction(req: Request, res: Response) {
    try {
      const returnsSchema = z.object({
        returns: z.array(z.object({
          batch_id: z.string().min(1, 'Batch ID is required'),
          quantity: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid quantity format'),
          price_per_unit: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid price per unit format'),
          total_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid total amount format'),
          discount: z.union([z.string().regex(/^\d+(\.\d{1,2})?$/), z.null(), z.undefined()]).optional(),
          discount_per_unit: z.union([z.string().regex(/^\d+(\.\d{1,2})?$/), z.null(), z.undefined()]).optional(),
          transaction_id: z.string().min(1, 'Transaction ID is required'),
        })).min(1, 'At least one return item is required'),
      });

      // Set type to sale_return automatically
      const bodyWithType = {
        ...req.body,
        type: 'sale_return',
      };

      // Validate transaction data
      const validatedTransaction = insertTransactionSchema.parse(bodyWithType);
      
      // Validate returns data
      const validatedReturns = returnsSchema.parse(bodyWithType);
      
      // Combine validated data
      const validatedData = {
        ...validatedTransaction,
        returns: validatedReturns.returns,
      };
      
      const { returns, ...transactionData } = validatedData;

      const normalizedReturns = returns.map((r) => ({
        ...r,
        discount: r.discount ?? undefined,
        discount_per_unit: r.discount_per_unit ?? undefined,
      }));
      // Optional split: company share of return freight (cash debit); rest is client share
      const freightCompanyShare = bodyWithType.freight_company_share;
      const result = await transactionsService.createSaleReturnTransaction(
        {
          ...transactionData,
          ...(freightCompanyShare !== undefined && freightCompanyShare !== null
            ? { freight_company_share: freightCompanyShare }
            : {}),
        } as any,
        normalizedReturns
      );

      res.status(201).json({
        success: true,
        data: result,
        message: 'Sale return transaction created successfully',
      });
    } catch (error) {
      console.error('Error creating sale return transaction:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      const detail = error instanceof Error ? error.message : 'Unknown error';
      const isClientError =
        /insufficient balance|not found|required|cannot exceed|must be/i.test(detail);
      res.status(isClientError ? 400 : 500).json({
        success: false,
        message: detail,
        error: detail,
      });
    }
  },

  async getClientDispatchReturnable(req: Request, res: Response) {
    try {
      const accountReceivableId = req.query.account_receivable_id as
        | string
        | undefined;
      const saleInvoiceNumber = req.query.sale_invoice_number as
        | string
        | undefined;
      const saleTransactionId = req.query.sale_transaction_id as
        | string
        | undefined;

      if (!accountReceivableId && !saleInvoiceNumber && !saleTransactionId) {
        return res.status(400).json({
          success: false,
          message:
            'sale_invoice_number (preferred) or account_receivable_id is required',
        });
      }

      const { batchInventoryService } = await import('../services/batchInventoryService');
      const data = await batchInventoryService.getClientDispatchReturnable({
        accountReceivableId,
        saleInvoiceNumber,
        saleTransactionId,
      });

      if (data.notFound) {
        return res.status(404).json({
          success: false,
          message: 'No dispatch sale found for this invoice number',
        });
      }

      res.json({ success: true, data });
    } catch (error) {
      console.error('Error fetching client dispatch returnable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch returnable dispatch stock',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async createClientDispatchReturn(req: Request, res: Response) {
    try {
      const bodySchema = z.object({
        account_receivable_id: z.string().min(1),
        date: z.string().min(1),
        destination: z.enum(['warehouse', 'vendor', 'warehouse_then_vendor']),
        description: z.string().optional().nullable(),
        user_id: z.string().optional().nullable(),
        mode_of_payment: z.string().optional().nullable(),
        freight_amount: z.union([z.string(), z.number()]).optional().nullable(),
        freight_paid: z.boolean().optional().nullable(),
        freight_source_account_id: z.string().optional().nullable(),
        absorb_freight_as_loss: z.boolean().optional().nullable(),
        outbound_freight: z
          .object({
            amount: z.union([z.string(), z.number()]),
            company: z.union([z.string(), z.number()]),
            client: z.union([z.string(), z.number()]),
            vendor: z.union([z.string(), z.number()]),
            company_pay: z.enum(['bank', 'ap']).optional().nullable(),
            source_account_id: z.string().optional().nullable(),
          })
          .optional()
          .nullable(),
        return_freight: z
          .object({
            amount: z.union([z.string(), z.number()]),
            company: z.union([z.string(), z.number()]),
            client: z.union([z.string(), z.number()]),
            vendor: z.union([z.string(), z.number()]),
            company_pay: z.enum(['bank', 'ap']).optional().nullable(),
            source_account_id: z.string().optional().nullable(),
          })
          .optional()
          .nullable(),
        consign_items: z
          .array(
            z.object({
              batch_id: z.string().min(1),
              quantity: z.string().optional(),
            })
          )
          .optional(),
        sale_return: z
          .object({
            source_account_id: z.string().min(1),
            paid_amount: z.string().optional(),
            total_amount: z.string().min(1),
            mode_of_payment: z.string().optional().nullable(),
            description: z.string().optional().nullable(),
            returns: z
              .array(
                z.object({
                  batch_id: z.string().min(1),
                  quantity: z.string().min(1),
                  price_per_unit: z.string().min(1),
                  total_amount: z.string().min(1),
                  discount: z.string().optional(),
                  discount_per_unit: z.string().optional(),
                  transaction_id: z.string().min(1),
                })
              )
              .min(1),
          })
          .optional(),
        purchase_return: z
          .object({
            destination_account_id: z.string().min(1),
            paid_amount: z.string().optional(),
            total_amount: z.string().min(1),
            mode_of_payment: z.string().optional().nullable(),
            description: z.string().optional().nullable(),
            returns: z
              .array(
                z.object({
                  batch_id: z.string().min(1),
                  quantity: z.string().min(1),
                  price_per_unit: z.string().min(1),
                  total_amount: z.string().min(1),
                  discount: z.string().optional(),
                  discount_per_unit: z.string().optional(),
                })
              )
              .min(1),
          })
          .optional(),
      }).superRefine((data, ctx) => {
        const checkFreight = (
          leg: typeof data.outbound_freight,
          path: 'outbound_freight' | 'return_freight'
        ) => {
          if (!leg) return;
          const amount = parseFloat(String(leg.amount ?? 0)) || 0;
          if (!(amount > 0)) return;
          const company = parseFloat(String(leg.company ?? 0)) || 0;
          const client = parseFloat(String(leg.client ?? 0)) || 0;
          const vendor = parseFloat(String(leg.vendor ?? 0)) || 0;
          if (Math.abs(company + client + vendor - amount) > 0.02) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: [path],
              message: `${path}: company+client+vendor must equal amount`,
            });
          }
          if (company > 0.00001 && (leg.company_pay === 'bank' || !leg.company_pay) && !leg.source_account_id) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: [path, 'source_account_id'],
              message: `${path}: source_account_id required when company pays from bank`,
            });
          }
        };
        checkFreight(data.outbound_freight, 'outbound_freight');
        checkFreight(data.return_freight, 'return_freight');
        if (data.destination === 'vendor' && data.sale_return) {
          if (!data.sale_return.returns?.length) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['sale_return', 'returns'],
              message: 'At least one sold line with qty > 0 is required',
            });
          }
        }
      });

      const validated = bodySchema.parse(req.body);
      const result = await transactionsService.createClientDispatchReturn(validated);

      res.status(201).json({
        success: true,
        data: result,
        message: 'Client dispatch return completed successfully',
      });
    } catch (error) {
      console.error('Error creating client dispatch return:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }
      res.status(500).json({
        success: false,
        message: 'Failed to create client dispatch return',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  // Create purchase transaction with multiple products
  async createPurchaseTransactionWithProducts(req: Request, res: Response) {
    try {
      const { transaction, products, sale } = req.body;
      
      if (!transaction || !products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Transaction data and products array are required'
        });
      }

      const scope = await getRoleCompanyScope(req.user);
      let purchasePayload = { ...transaction };
      if (scope.kind === 'purchaser' && scope.scoped) {
        if (!scope.purchaserId || scope.companyIds.length === 0) {
          return res.status(403).json({
            success: false,
            message: 'No companies assigned to this purchaser',
          });
        }
        purchasePayload.purchaser_id = scope.purchaserId;
        const companyId = String(purchasePayload.company_id || '').trim();
        if (!companyId || !scope.companyIds.includes(companyId)) {
          return res.status(403).json({
            success: false,
            message: 'Company is outside purchaser scope',
          });
        }
      }

      const validatedTransaction = insertTransactionSchema.parse(purchasePayload);

      // Same-moment sale: atomic purchase + dispatch + sale
      if (sale?.transaction && sale?.products) {
        const validatedSaleTransaction = insertTransactionSchema.parse({
          ...sale.transaction,
          account_receivable_id:
            sale.transaction.account_receivable_id || validatedTransaction.account_receivable_id,
        });
        const result = await transactionsService.createPurchaseWithDispatchAndOptionalSale(
          validatedTransaction,
          products,
          { transaction: validatedSaleTransaction, products: sale.products }
        );
        return res.status(201).json({
          success: true,
          message: 'Purchase with dispatch and sale created successfully',
          data: result
        });
      }

      // Client dispatch without sale is allowed: stock sits at_client; freight stays on AP
      // until a later sale bills proportional unrecovered freight to AR.
      const result = await transactionsService.createPurchaseTransactionWithProducts(
        validatedTransaction,
        products
      );
      
      res.status(201).json({
        success: true,
        message: 'Purchase transaction with products created successfully',
        data: result
      });
    } catch (error) {
      console.error('Error creating purchase transaction with products:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create purchase transaction with products',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};

import { Request, Response } from 'express';
import {
  accountReceivablesService,
  getArCompanyBalance,
  listArCompanyBalances,
} from '../services/accountReceivablesService';
import { insertAccountReceivableSchema } from '../shared/schema';
import { z } from 'zod';
import { getAccountantScope } from '../utils/accountantScope';

export const accountReceivablesController = {
  // AR masters are global for accountants. Ledgers / P&L / txs stay company-scoped via transactions.company_id.
  async getAllAccountReceivables(req: Request, res: Response) {
    try {
      const accountReceivables = await accountReceivablesService.getAllAccountReceivables(
        req.query as any
      );
      res.json({
        success: true,
        data: accountReceivables,
        count: accountReceivables.length
      });
    } catch (error) {
      console.error('Error fetching account receivables:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account receivables',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get account receivable by ID
  async getAccountReceivableById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const accountReceivable = await accountReceivablesService.getAccountReceivableById(id);
      
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: 'Account Receivable not found'
        });
      }

      res.json({
        success: true,
        data: accountReceivable
      });
    } catch (error) {
      console.error('Error fetching account receivable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account receivable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get account receivable statistics
  async getAccountReceivableStats(req: Request, res: Response) {
    try {
      const stats = await accountReceivablesService.getAccountReceivableStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching account receivable stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account receivable statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create new account receivable
  async createAccountReceivable(req: Request, res: Response) {
    try {
      const validatedData = insertAccountReceivableSchema.parse(req.body);
      const accountReceivable = await accountReceivablesService.createAccountReceivable(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Account Receivable created successfully',
        data: accountReceivable
      });
    } catch (error) {
      console.error('Error creating account receivable:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }

      const message = error instanceof Error ? error.message : 'Unknown error';
      const isClientError =
        /company|opening balance|duplicate/i.test(message);
      res.status(isClientError ? 400 : 500).json({
        success: false,
        message: isClientError ? message : 'Failed to create account receivable',
        error: message
      });
    }
  },

  // Update account receivable
  async updateAccountReceivable(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertAccountReceivableSchema.partial().parse(req.body);
      const accountReceivable = await accountReceivablesService.updateAccountReceivable(id, validatedData);
      
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: 'Account Receivable not found'
        });
      }

      res.json({
        success: true,
        message: 'Account Receivable updated successfully',
        data: accountReceivable
      });
    } catch (error) {
      console.error('Error updating account receivable:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update account receivable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete account receivable
  async deleteAccountReceivable(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await accountReceivablesService.deleteAccountReceivable(id);
      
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
      console.error('Error deleting account receivable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete account receivable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  async getInventoryHistory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const accountReceivable =
        await accountReceivablesService.getAccountReceivableById(id);
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: 'Account Receivable not found',
        });
      }

      const history = await accountReceivablesService.getInventoryHistory(id);
      res.json({
        success: true,
        data: history,
        count: history.length,
      });
    } catch (error) {
      console.error('Error fetching AR inventory history:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch inventory history',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getCompanyBalances(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const accountReceivable =
        await accountReceivablesService.getAccountReceivableById(id);
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: 'Account Receivable not found',
        });
      }

      const scope = await getAccountantScope(req.user);
      const companyId = req.query.company_id as string | undefined;

      if (companyId) {
        if (scope.scoped && !scope.companyIds.includes(companyId)) {
          return res.json({ success: true, data: null });
        }
        const row = await getArCompanyBalance(id, companyId);
        return res.json({
          success: true,
          data: row,
        });
      }

      let rows = await listArCompanyBalances(id);
      if (scope.scoped) {
        rows = rows.filter((r) => scope.companyIds.includes(r.company_id));
      }
      res.json({
        success: true,
        data: rows,
        count: rows.length,
      });
    } catch (error) {
      console.error('Error fetching AR company balances:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch company balances',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};


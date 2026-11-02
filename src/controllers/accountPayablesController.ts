import { Request, Response } from 'express';
import { accountPayablesService } from '../services/accountPayablesService';
import { accountPayableProductsService } from '../services/accountPayableProductsService';
import { purchaserAccountPayablesService } from '../services/purchaserAccountPayablesService';
import { insertAccountPayableSchema } from '../shared/schema';
import { z } from 'zod';
import { getAccountantScope, mergeCompanyScopeFilters } from '../utils/accountantScope';

export const accountPayablesController = {
  // Get all accountPayables
  async getAllAccountPayables(req: Request, res: Response) {
    try {
      const scope = await getAccountantScope(req.user);
      const filters = mergeCompanyScopeFilters({ ...(req.query as any) }, scope);
      const accountPayables = await accountPayablesService.getAllAccountPayables(filters);
      res.json({
        success: true,
        data: accountPayables,
        count: accountPayables.length
      });
    } catch (error) {
      console.error('Error fetching accountPayables:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accountPayables',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get accountPayable statistics
  async getAccountPayableStats(req: Request, res: Response) {
    try {
      const stats = await accountPayablesService.getAccountPayableStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching accountPayable stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accountPayable statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get accountPayable by ID
  async getAccountPayableById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const accountPayable = await accountPayablesService.getAccountPayableById(id);
      
      if (!accountPayable) {
        return res.status(404).json({
          success: false,
          message: 'AccountPayable not found'
        });
      }

      res.json({
        success: true,
        data: accountPayable
      });
    } catch (error) {
      console.error('Error fetching accountPayable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accountPayable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  /** Warehouse + AR site payable buckets for Create Payment */
  async getPaymentBuckets(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const scope = await getAccountantScope(req.user);
      const companyIds = scope.scoped ? scope.companyIds : null;
      const data = await accountPayablesService.getPaymentBuckets(id, companyIds);
      res.json({ success: true, data });
    } catch (error) {
      console.error('Error fetching AP payment buckets:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      const status = message === 'Account Payable not found' ? 404 : 500;
      res.status(status).json({
        success: false,
        message: status === 404 ? message : 'Failed to fetch payment buckets',
        error: message,
      });
    }
  },

  // Create new accountPayable
  async createAccountPayable(req: Request, res: Response) {
    try {
      const validatedData = insertAccountPayableSchema.parse(req.body);
      const accountPayable = await accountPayablesService.createAccountPayable(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'AccountPayable created successfully',
        data: accountPayable
      });
    } catch (error) {
      console.error('Error creating accountPayable:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create accountPayable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update accountPayable
  async updateAccountPayable(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertAccountPayableSchema.partial().parse(req.body);
      
      const accountPayable = await accountPayablesService.updateAccountPayable(id, validatedData);
      
      if (!accountPayable) {
        return res.status(404).json({
          success: false,
          message: 'AccountPayable not found'
        });
      }

      res.json({
        success: true,
        message: 'AccountPayable updated successfully',
        data: accountPayable
      });
    } catch (error) {
      console.error('Error updating accountPayable:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update accountPayable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete accountPayable
  async deleteAccountPayable(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await accountPayablesService.deleteAccountPayable(id);
      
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
      console.error('Error deleting accountPayable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete accountPayable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get products linked to an account payable (optional ?company_id= for vendor ∩ company)
  async getProductsForAccountPayable(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const companyId =
        typeof req.query.company_id === 'string' && req.query.company_id.trim()
          ? req.query.company_id.trim()
          : undefined;
      const products = await accountPayableProductsService.getProductsByAccountPayable(
        id,
        companyId,
      );

      res.json({
        success: true,
        data: products,
        count: products.length,
      });
    } catch (error) {
      console.error('Error fetching products for account payable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products for account payable',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  // Get purchasers linked to an account payable
  async getPurchasersForAccountPayable(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const purchasers = await purchaserAccountPayablesService.getPurchasersByAccountPayable(id);

      res.json({
        success: true,
        data: purchasers,
        count: purchasers.length,
      });
    } catch (error) {
      console.error('Error fetching purchasers for account payable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchasers for account payable',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};

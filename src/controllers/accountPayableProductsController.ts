import { Request, Response } from 'express';
import { accountPayableProductsService } from '../services/accountPayableProductsService';
import { insertAccountPayableProductionJunctionSchema } from '../shared/schema';
import { z } from 'zod';

export const accountPayableProductsController = {
  // Get all account-payable-product relationships
  async getAllAccountPayableProducts(req: Request, res: Response) {
    try {
      const relationships = await accountPayableProductsService.getAllAccountPayableProducts(req.query as any);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error('Error fetching account-payable-product relationships:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account-payable-product relationships',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get products by account payable ID (optional ?company_id=)
  async getProductsByAccountPayable(req: Request, res: Response) {
    try {
      const { accountPayableId } = req.params;
      const companyId =
        typeof req.query.company_id === 'string' && req.query.company_id.trim()
          ? req.query.company_id.trim()
          : undefined;
      const products = await accountPayableProductsService.getProductsByAccountPayable(
        accountPayableId,
        companyId,
      );
      
      res.json({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error('Error fetching products for account payable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products for account payable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get accountPayables by product ID
  async getAccountPayablesByProduct(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const accountPayables = await accountPayableProductsService.getAccountPayablesByProduct(productId);
      
      res.json({
        success: true,
        data: accountPayables,
        count: accountPayables.length
      });
    } catch (error) {
      console.error('Error fetching accountPayables for product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accountPayables for product',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get account-payable-product statistics
  async getAccountPayableProductStats(req: Request, res: Response) {
    try {
      const stats = await accountPayableProductsService.getAccountPayableProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching account-payable-product stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account-payable-product statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create account-payable-product relationship
  async createAccountPayableProduct(req: Request, res: Response) {
    try {
      const validatedData = insertAccountPayableProductionJunctionSchema.parse(req.body);
      const relationship = await accountPayableProductsService.createAccountPayableProduct(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Account payable-product relationship created successfully',
        data: relationship
      });
    } catch (error) {
      console.error('Error creating account-payable-product relationship:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create account-payable-product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete account-payable-product relationship by ID
  async deleteAccountPayableProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await accountPayableProductsService.deleteAccountPayableProduct(id);
      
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
      console.error('Error deleting account-payable-product relationship:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete account-payable-product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete account-payable-product relationship by account payable and product IDs
  async deleteAccountPayableProductByIds(req: Request, res: Response) {
    try {
      const { accountPayableId, productId } = req.params;
      const result = await accountPayableProductsService.deleteAccountPayableProductByIds(accountPayableId, productId);
      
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
      console.error('Error deleting account-payable-product relationship:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete account-payable-product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get accountPayables by multiple product IDs
  async getAccountPayablesByProductIds(req: Request, res: Response) {
    try {
      const { productIds } = req.body;
      
      if (!Array.isArray(productIds)) {
        return res.status(400).json({
          success: false,
          message: 'productIds must be an array'
        });
      }

      const accountPayables = await accountPayableProductsService.getAccountPayablesByProductIds(productIds);
      
      res.json({
        success: true,
        data: accountPayables,
        count: accountPayables.length
      });
    } catch (error) {
      console.error('Error fetching accountPayables by product IDs:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accountPayables by product IDs',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};

import { Request, Response } from 'express';
import { purchaserProductsService } from '../services/purchaserProductsService';
import { insertPurchasersProductJunctionSchema } from '../shared/schema';
import { z } from 'zod';

export const purchaserProductsController = {
  // Get all purchaser-product relationships
  async getAllPurchaserProducts(req: Request, res: Response) {
    try {
      const relationships = await purchaserProductsService.getAllPurchaserProducts(req.query as any);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error('Error fetching purchaser-product relationships:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchaser-product relationships',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get products by purchaser ID
  async getProductsByPurchaser(req: Request, res: Response) {
    try {
      const { purchaserId } = req.params;
      const products = await purchaserProductsService.getProductsByPurchaser(purchaserId);
      
      res.json({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error('Error fetching products for purchaser:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products for purchaser',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get purchasers by product ID
  async getPurchasersByProduct(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const purchasers = await purchaserProductsService.getPurchasersByProduct(productId);
      
      res.json({
        success: true,
        data: purchasers,
        count: purchasers.length
      });
    } catch (error) {
      console.error('Error fetching purchasers for product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchasers for product',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get purchasers by multiple product IDs
  async getPurchasersByProductIds(req: Request, res: Response) {
    try {
      const { productIds } = req.body;
      
      if (!Array.isArray(productIds) || productIds.length === 0) {
        return res.json({
          success: true,
          data: [],
          count: 0
        });
      }

      const purchasers = await purchaserProductsService.getPurchasersByProductIds(productIds);
      
      res.json({
        success: true,
        data: purchasers,
        count: purchasers.length
      });
    } catch (error) {
      console.error('Error fetching purchasers for products:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchasers for products',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get purchaser-product statistics
  async getPurchaserProductStats(req: Request, res: Response) {
    try {
      const stats = await purchaserProductsService.getPurchaserProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching purchaser-product stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchaser-product statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create purchaser-product relationship
  async createPurchaserProduct(req: Request, res: Response) {
    try {
      const validatedData = insertPurchasersProductJunctionSchema.parse(req.body);
      const relationship = await purchaserProductsService.createPurchaserProduct(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Purchaser-product relationship created successfully',
        data: relationship
      });
    } catch (error) {
      console.error('Error creating purchaser-product relationship:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create purchaser-product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete purchaser-product relationship by ID
  async deletePurchaserProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await purchaserProductsService.deletePurchaserProduct(id);
      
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
      console.error('Error deleting purchaser-product relationship:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete purchaser-product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete purchaser-product relationship by purchaser and product IDs
  async deletePurchaserProductByIds(req: Request, res: Response) {
    try {
      const { purchaserId, productId } = req.params;
      const result = await purchaserProductsService.deletePurchaserProductByIds(purchaserId, productId);
      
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
      console.error('Error deleting purchaser-product relationship:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete purchaser-product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};

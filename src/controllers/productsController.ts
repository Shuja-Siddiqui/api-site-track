import { Request, Response } from 'express';
import { productsService } from '../services/productsService';
import { insertProductSchema } from '../shared/schema';
import { z } from 'zod';
import { getRoleCompanyScope, mergePurchaserScopeFilters } from '../utils/purchaserScope';

export const productsController = {
  // Get all products
  async getAllProducts(req: Request, res: Response) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const filters = mergePurchaserScopeFilters(
        {
          ...req.query,
          page: req.query.page ? parseInt(req.query.page as string) : undefined,
          limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
          available_only: String(req.query.available_only) === 'true',
        },
        scope
      );
      const result = await productsService.getAllProducts(filters as any);
      res.json({
        success: true,
        data: result.data,
        count: result.data.length,
        totalCount: result.totalCount
      });
    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get product statistics
  async getProductStats(req: Request, res: Response) {
    try {
      const stats = await productsService.getProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching product stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch product statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get product by ID
  async getProductById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await productsService.getProductById(id);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      const scope = await getRoleCompanyScope(req.user);
      if (
        scope.scoped &&
        product.company_id &&
        !scope.companyIds.includes(product.company_id)
      ) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      if (scope.scoped && scope.kind === 'purchaser' && !product.company_id) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('Error fetching product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch product',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create new product
  async createProduct(req: Request, res: Response) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const validatedData = insertProductSchema.parse(req.body);
      if (scope.kind === 'purchaser' && scope.scoped) {
        const companyId = validatedData.company_id?.trim() || '';
        if (!companyId || !scope.companyIds.includes(companyId)) {
          return res.status(403).json({
            success: false,
            message: 'Company is outside purchaser scope',
          });
        }
      }
      const product = await productsService.createProduct(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: product
      });
    } catch (error) {
      console.error('Error creating product:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create product',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update product
  async updateProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const scope = await getRoleCompanyScope(req.user);
      if (scope.scoped) {
        const existing = await productsService.getProductById(id);
        if (!existing) {
          return res.status(404).json({
            success: false,
            message: 'Product not found',
          });
        }
        if (
          !existing.company_id ||
          !scope.companyIds.includes(existing.company_id)
        ) {
          return res.status(404).json({
            success: false,
            message: 'Product not found',
          });
        }
      }
      const validatedData = insertProductSchema.partial().parse(req.body);
      if (
        scope.kind === 'purchaser' &&
        scope.scoped &&
        validatedData.company_id &&
        !scope.companyIds.includes(validatedData.company_id)
      ) {
        return res.status(403).json({
          success: false,
          message: 'Company is outside purchaser scope',
        });
      }

      const product = await productsService.updateProduct(id, validatedData);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        message: 'Product updated successfully',
        data: product
      });
    } catch (error) {
      console.error('Error updating product:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update product',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete product
  async deleteProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await productsService.deleteProduct(id);
      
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
      console.error('Error deleting product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete product',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get product inventory history
  async getProductInventoryHistory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const history = await productsService.getProductInventoryHistory(id);
      
      res.json({
        success: true,
        data: history,
        count: history.length
      });
    } catch (error) {
      console.error('Error fetching product inventory history:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch inventory history',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};

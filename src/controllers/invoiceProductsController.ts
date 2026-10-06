import { Request, Response } from 'express';
import { invoiceProductsService } from '../services/invoiceProductsService';
import { insertInvoiceProductJunctionSchema } from '../shared/schema';
import { z } from 'zod';

export const invoiceProductsController = {
  // Get all invoice-product relationships
  async getAllInvoiceProducts(req: Request, res: Response) {
    try {
      const relationships = await invoiceProductsService.getAllInvoiceProducts(req.query as any);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error('Error fetching invoice products:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch invoice products',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get products by invoice ID
  async getProductsByInvoice(req: Request, res: Response) {
    try {
      const { invoiceId } = req.params;
      const products = await invoiceProductsService.getProductsByInvoice(invoiceId);
      
      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error('Error fetching products for invoice:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products for invoice',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get invoice-product statistics
  async getInvoiceProductStats(req: Request, res: Response) {
    try {
      const stats = await invoiceProductsService.getInvoiceProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching invoice product stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch invoice product statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create invoice-product relationship
  async createInvoiceProduct(req: Request, res: Response) {
    try {
      const validatedData = insertInvoiceProductJunctionSchema.parse(req.body);
      const relationship = await invoiceProductsService.createInvoiceProduct(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Invoice product relationship created successfully',
        data: relationship
      });
    } catch (error) {
      console.error('Error creating invoice product:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create invoice product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update invoice-product relationship
  async updateInvoiceProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertInvoiceProductJunctionSchema.partial().parse(req.body);
      const relationship = await invoiceProductsService.updateInvoiceProduct(id, validatedData);
      
      if (!relationship) {
        return res.status(404).json({
          success: false,
          message: 'Invoice product relationship not found'
        });
      }

      res.json({
        success: true,
        message: 'Invoice product relationship updated successfully',
        data: relationship
      });
    } catch (error) {
      console.error('Error updating invoice product:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update invoice product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete invoice-product relationship
  async deleteInvoiceProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await invoiceProductsService.deleteInvoiceProduct(id);
      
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
      console.error('Error deleting invoice product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete invoice product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete invoice-product relationship by invoice and product IDs
  async deleteInvoiceProductByInvoiceAndProduct(req: Request, res: Response) {
    try {
      const { invoiceId, productId } = req.params;
      const result = await invoiceProductsService.deleteInvoiceProductByIds(invoiceId, productId);
      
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
      console.error('Error deleting invoice product by IDs:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete invoice product relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};







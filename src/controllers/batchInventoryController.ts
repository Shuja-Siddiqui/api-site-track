import { Request, Response } from 'express';
import { batchInventoryService } from '../services/batchInventoryService';
import { getRoleCompanyScope } from '../utils/purchaserScope';

export const batchInventoryController = {
  // Get all batches with optional filtering
  async getAllBatches(req: Request, res: Response) {
    try {
      const { productId, transactionId, includeExhausted } = req.query;
      const scope = await getRoleCompanyScope(req.user);

      const filters = {
        productId: productId as string | undefined,
        transactionId: transactionId as string | undefined,
        includeExhausted: includeExhausted === 'true',
        company_ids: scope.scoped ? scope.companyIds : undefined,
        purchaser_id:
          scope.kind === 'purchaser' && scope.purchaserId
            ? scope.purchaserId
            : undefined,
      };

      const batches = await batchInventoryService.getAllBatches(filters);
      
      res.status(200).json({
        success: true,
        data: batches
      });
    } catch (error) {
      console.error('Error in getAllBatches controller:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch batches',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get batch by ID
  async getBatchById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      const batch = await batchInventoryService.getBatchById(id);
      
      if (!batch) {
        return res.status(404).json({
          success: false,
          message: 'Batch not found'
        });
      }

      res.status(200).json({
        success: true,
        data: batch
      });
    } catch (error) {
      console.error('Error in getBatchById controller:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch batch',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get batches by product ID
  async getBatchesByProduct(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const { includeExhausted } = req.query;
      
      const batches = await batchInventoryService.getBatchesByProduct(
        productId,
        includeExhausted === 'true'
      );
      
      res.status(200).json({
        success: true,
        data: batches
      });
    } catch (error) {
      console.error('Error in getBatchesByProduct controller:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch batches for product',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get available batches for a product (quantity > 0)
  async getAvailableBatches(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const location = (req.query.location as string) || 'warehouse';
      const accountReceivableId = req.query.account_receivable_id as string | undefined;

      const validLocations = ['warehouse', 'at_client', 'all'];
      if (!validLocations.includes(location)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid location filter. Use warehouse, at_client, or all',
        });
      }

      if (location === 'at_client' && !accountReceivableId) {
        return res.status(400).json({
          success: false,
          message: 'account_receivable_id is required when location=at_client',
        });
      }

      const batches = await batchInventoryService.getAvailableBatches(productId, {
        location: location as 'warehouse' | 'at_client' | 'all',
        account_receivable_id: accountReceivableId,
      });
      
      res.status(200).json({
        success: true,
        data: batches
      });
    } catch (error) {
      console.error('Error in getAvailableBatches controller:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch available batches',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Calculate product value from batches
  async getProductValue(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      
      const value = await batchInventoryService.calculateProductValue(productId);
      
      res.status(200).json({
        success: true,
        data: {
          productId,
          totalValue: value
        }
      });
    } catch (error) {
      console.error('Error in getProductValue controller:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to calculate product value',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Sellable qty per product (warehouse + at_client for AR) for Create Sale dropdown
  async getSellableQuantities(req: Request, res: Response) {
    try {
      const accountReceivableId = req.query.account_receivable_id as string | undefined;
      const companyId = req.query.company_id as string | undefined;
      const rows = await batchInventoryService.getSellableQuantities({
        account_receivable_id: accountReceivableId,
        company_id: companyId,
      });
      res.status(200).json({
        success: true,
        data: rows,
      });
    } catch (error) {
      console.error('Error in getSellableQuantities controller:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch sellable quantities',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};


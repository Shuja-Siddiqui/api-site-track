import { Request, Response } from 'express';
import { purchaserAccountPayablesService } from '../services/purchaserAccountPayablesService';
import { insertPurchaserAccountPayableJunctionSchema } from '../shared/schema';
import { z } from 'zod';

export const purchaserAccountPayablesController = {
  // Get all purchaser-account-payable relationships
  async getAllPurchaserAccountPayables(req: Request, res: Response) {
    try {
      const relationships = await purchaserAccountPayablesService.getAllPurchaserAccountPayables(req.query as any);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error('Error fetching purchaser-account-payable relationships:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchaser-account-payable relationships',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get accountPayables by purchaser ID
  async getAccountPayablesByPurchaser(req: Request, res: Response) {
    try {
      const { purchaserId } = req.params;
      const accountPayables = await purchaserAccountPayablesService.getAccountPayablesByPurchaser(purchaserId);
      
      res.json({
        success: true,
        data: accountPayables,
        count: accountPayables.length
      });
    } catch (error) {
      console.error('Error fetching accountPayables for purchaser:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accountPayables for purchaser',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get purchasers by account payable ID
  async getPurchasersByAccountPayable(req: Request, res: Response) {
    try {
      const { accountPayableId } = req.params;
      const purchasers = await purchaserAccountPayablesService.getPurchasersByAccountPayable(accountPayableId);
      
      res.json({
        success: true,
        data: purchasers,
        count: purchasers.length
      });
    } catch (error) {
      console.error('Error fetching purchasers for account payable:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchasers for account payable',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get purchaser-account-payable statistics
  async getPurchaserAccountPayableStats(req: Request, res: Response) {
    try {
      const stats = await purchaserAccountPayablesService.getPurchaserAccountPayableStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching purchaser-account-payable stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchaser-account-payable statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create purchaser-account-payable relationship
  async createPurchaserAccountPayable(req: Request, res: Response) {
    try {
      const validatedData = insertPurchaserAccountPayableJunctionSchema.parse(req.body);
      const relationship = await purchaserAccountPayablesService.createPurchaserAccountPayable(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Purchaser-account payable relationship created successfully',
        data: relationship
      });
    } catch (error) {
      console.error('Error creating purchaser-account-payable relationship:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create purchaser-account-payable relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete purchaser-account-payable relationship by ID
  async deletePurchaserAccountPayable(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await purchaserAccountPayablesService.deletePurchaserAccountPayable(id);
      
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
      console.error('Error deleting purchaser-account-payable relationship:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete purchaser-account-payable relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete purchaser-account-payable relationship by purchaser and account payable IDs
  async deletePurchaserAccountPayableByIds(req: Request, res: Response) {
    try {
      const { purchaserId, accountPayableId } = req.params;
      const result = await purchaserAccountPayablesService.deletePurchaserAccountPayableByIds(purchaserId, accountPayableId);
      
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
      console.error('Error deleting purchaser-account-payable relationship:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete purchaser-account-payable relationship',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};

import { Request, Response } from 'express';
import { purchasersService } from '../services/purchasersService';
import { insertPurchaserSchema, createPurchaserWithUserSchema } from '../shared/schema';
import { z } from 'zod';

export const purchasersController = {
  // Get all purchasers
  async getAllPurchasers(req: Request, res: Response) {
    try {
      const purchasers = await purchasersService.getAllPurchasers(req.query as any);
      res.json({
        success: true,
        data: purchasers,
        count: purchasers.length
      });
    } catch (error) {
      console.error('Error fetching purchasers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchasers',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get purchaser by ID
  async getPurchaserById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const purchaser = await purchasersService.getPurchaserById(id);
      
      if (!purchaser) {
        return res.status(404).json({
          success: false,
          message: 'Purchaser not found'
        });
      }

      res.json({
        success: true,
        data: purchaser
      });
    } catch (error) {
      console.error('Error fetching purchaser:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchaser',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get purchaser statistics
  async getPurchaserStats(req: Request, res: Response) {
    try {
      const stats = await purchasersService.getPurchaserStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching purchaser stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch purchaser statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create new purchaser (optional email → linked purchaser-role user)
  async createPurchaser(req: Request, res: Response) {
    try {
      const validatedData = createPurchaserWithUserSchema.parse(req.body);
      const { email, ...purchaserFields } = validatedData;
      const result = await purchasersService.createPurchaser(purchaserFields, { email });

      res.status(201).json({
        success: true,
        message: result.userCreated
          ? 'Purchaser created. Login user created — set password in User Management.'
          : 'Purchaser created successfully',
        data: result.purchaser,
        userCreated: result.userCreated,
      });
    } catch (error) {
      console.error('Error creating purchaser:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }

      const statusCode =
        typeof error === 'object' && error && 'statusCode' in error
          ? Number((error as { statusCode?: number }).statusCode) || 500
          : 500;
      if (statusCode === 409) {
        return res.status(409).json({
          success: false,
          message: error instanceof Error ? error.message : 'Conflict',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create purchaser',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update purchaser
  async updatePurchaser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertPurchaserSchema.partial().parse(req.body);
      const purchaser = await purchasersService.updatePurchaser(id, validatedData);
      
      if (!purchaser) {
        return res.status(404).json({
          success: false,
          message: 'Purchaser not found'
        });
      }

      res.json({
        success: true,
        message: 'Purchaser updated successfully',
        data: purchaser
      });
    } catch (error) {
      console.error('Error updating purchaser:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update purchaser',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete purchaser
  async deletePurchaser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await purchasersService.deletePurchaser(id);
      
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
      console.error('Error deleting purchaser:', error);
      const statusCode =
        error && typeof error === 'object' && 'statusCode' in error
          ? Number((error as { statusCode?: number }).statusCode) || 500
          : 500;
      const detail = error instanceof Error ? error.message : 'Unknown error';
      res.status(statusCode).json({
        success: false,
        message: statusCode === 409 ? detail : 'Failed to delete purchaser',
        error: detail,
      });
    }
  }
};

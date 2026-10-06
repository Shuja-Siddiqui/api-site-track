import { Request, Response } from 'express';
import { transactionProductJunctionService } from '../services/transactionProductJunctionService';
import { insertTransactionProductJunctionSchema } from '../shared/schema';
import { z } from 'zod';

export const transactionProductJunctionController = {
  // Get all transaction product junctions
  async getAllTransactionProductJunctions(req: Request, res: Response) {
    try {
      const filters = {
        transaction_id: req.query.transaction_id as string,
        product_id: req.query.product_id as string,
        inventory_history_id: req.query.inventory_history_id as string,
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      };

      const junctions = await transactionProductJunctionService.getAllTransactionProductJunctions(filters);
      res.json({
        success: true,
        data: junctions,
        count: junctions.length
      });
    } catch (error) {
      console.error('Error fetching transaction product junctions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction product junctions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transaction product junction by ID
  async getTransactionProductJunctionById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const junction = await transactionProductJunctionService.getTransactionProductJunctionById(id);
      
      if (!junction) {
        return res.status(404).json({
          success: false,
          message: 'Transaction product junction not found'
        });
      }

      res.json({
        success: true,
        data: junction
      });
    } catch (error) {
      console.error('Error fetching transaction product junction:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction product junction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transaction product junctions by transaction ID
  async getTransactionProductJunctionsByTransactionId(req: Request, res: Response) {
    try {
      const { transactionId } = req.params;
      const junctions = await transactionProductJunctionService.getTransactionProductJunctionsByTransactionId(transactionId);
      
      res.json({
        success: true,
        data: junctions,
        count: junctions.length
      });
    } catch (error) {
      console.error('Error fetching transaction product junctions by transaction ID:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction product junctions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get transaction product junctions by product ID
  async getTransactionProductJunctionsByProductId(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const junctions = await transactionProductJunctionService.getTransactionProductJunctionsByProductId(productId);
      
      res.json({
        success: true,
        data: junctions,
        count: junctions.length
      });
    } catch (error) {
      console.error('Error fetching transaction product junctions by product ID:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction product junctions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create new transaction product junction
  async createTransactionProductJunction(req: Request, res: Response) {
    try {
      const validatedData = insertTransactionProductJunctionSchema.parse(req.body);
      const junction = await transactionProductJunctionService.createTransactionProductJunction(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Transaction product junction created successfully',
        data: junction
      });
    } catch (error) {
      console.error('Error creating transaction product junction:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create transaction product junction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create multiple transaction product junctions
  async createMultipleTransactionProductJunctions(req: Request, res: Response) {
    try {
      const { transaction_id, products } = req.body;
      
      if (!transaction_id || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Transaction ID and products array are required'
        });
      }

      const junctions = await transactionProductJunctionService.createMultipleTransactionProductJunctions(transaction_id, products);
      
      res.status(201).json({
        success: true,
        message: 'Transaction product junctions created successfully',
        data: junctions,
        count: junctions.length
      });
    } catch (error) {
      console.error('Error creating multiple transaction product junctions:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create transaction product junctions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update transaction product junction
  async updateTransactionProductJunction(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertTransactionProductJunctionSchema.partial().parse(req.body);
      
      const junction = await transactionProductJunctionService.updateTransactionProductJunction(id, validatedData);
      
      if (!junction) {
        return res.status(404).json({
          success: false,
          message: 'Transaction product junction not found'
        });
      }

      res.json({
        success: true,
        message: 'Transaction product junction updated successfully',
        data: junction
      });
    } catch (error) {
      console.error('Error updating transaction product junction:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update transaction product junction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete transaction product junction
  async deleteTransactionProductJunction(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await transactionProductJunctionService.deleteTransactionProductJunction(id);
      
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
      console.error('Error deleting transaction product junction:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete transaction product junction',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete all transaction product junctions for a transaction
  async deleteTransactionProductJunctionsByTransactionId(req: Request, res: Response) {
    try {
      const { transactionId } = req.params;
      const result = await transactionProductJunctionService.deleteTransactionProductJunctionsByTransactionId(transactionId);
      
      res.json({
        success: true,
        message: result.message,
        deletedCount: result.deletedCount
      });
    } catch (error) {
      console.error('Error deleting transaction product junctions by transaction ID:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete transaction product junctions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};




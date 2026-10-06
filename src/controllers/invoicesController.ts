import { Request, Response } from 'express';
import { invoicesService } from '../services/invoicesService';
import { insertInvoiceSchema } from '../shared/schema';
import { z } from 'zod';

export const invoicesController = {
  // Get all invoices
  async getAllInvoices(req: Request, res: Response) {
    try {
      const invoices = await invoicesService.getAllInvoices(req.query as any);
      res.json({
        success: true,
        data: invoices,
        count: invoices.length
      });
    } catch (error) {
      console.error('Error fetching invoices:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch invoices',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get invoice by ID
  async getInvoiceById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const invoice = await invoicesService.getInvoiceById(id);
      
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not found'
        });
      }

      res.json({
        success: true,
        data: invoice
      });
    } catch (error) {
      console.error('Error fetching invoice:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch invoice',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get invoice statistics
  async getInvoiceStats(req: Request, res: Response) {
    try {
      const stats = await invoicesService.getInvoiceStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching invoice stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch invoice statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create new invoice
  async createInvoice(req: Request, res: Response) {
    try {
      const validatedData = insertInvoiceSchema.parse(req.body);
      const invoice = await invoicesService.createInvoice(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Invoice created successfully',
        data: invoice
      });
    } catch (error) {
      console.error('Error creating invoice:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create invoice',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update invoice
  async updateInvoice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertInvoiceSchema.partial().parse(req.body);
      const invoice = await invoicesService.updateInvoice(id, validatedData);
      
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not found'
        });
      }

      res.json({
        success: true,
        message: 'Invoice updated successfully',
        data: invoice
      });
    } catch (error) {
      console.error('Error updating invoice:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update invoice',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete invoice
  async deleteInvoice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await invoicesService.deleteInvoice(id);
      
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
      console.error('Error deleting invoice:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete invoice',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
};







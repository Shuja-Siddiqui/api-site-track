import { Request, Response } from 'express';
import { agenciesService } from '../services/agenciesService';
import { insertAgencySchema } from '../shared/schema';
import { z } from 'zod';

export const agenciesController = {
  async getAllAgencies(req: Request, res: Response) {
    try {
      const agenciesList = await agenciesService.getAllAgencies(req.query as any);
      res.json({
        success: true,
        data: agenciesList,
        count: agenciesList.length,
      });
    } catch (error) {
      console.error('Error fetching agencies:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch agencies',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getAgencyDetail(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const detail = await agenciesService.getAgencyDetail(id);

      if (!detail) {
        return res.status(404).json({
          success: false,
          message: 'Agency not found',
        });
      }

      res.json({
        success: true,
        data: detail,
      });
    } catch (error) {
      console.error('Error fetching agency detail:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch agency detail',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getAgencyById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const agency = await agenciesService.getAgencyById(id);

      if (!agency) {
        return res.status(404).json({
          success: false,
          message: 'Agency not found',
        });
      }

      res.json({
        success: true,
        data: agency,
      });
    } catch (error) {
      console.error('Error fetching agency:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch agency',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getAgencyStats(req: Request, res: Response) {
    try {
      const stats = await agenciesService.getAgencyStats();
      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error fetching agency stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch agency statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async createAgency(req: Request, res: Response) {
    try {
      const validatedData = insertAgencySchema.parse(req.body);
      const agency = await agenciesService.createAgency(validatedData);

      res.status(201).json({
        success: true,
        message: 'Agency created successfully',
        data: agency,
      });
    } catch (error) {
      console.error('Error creating agency:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create agency',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async updateAgency(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertAgencySchema.partial().parse(req.body);
      const agency = await agenciesService.updateAgency(id, validatedData);

      if (!agency) {
        return res.status(404).json({
          success: false,
          message: 'Agency not found',
        });
      }

      res.json({
        success: true,
        message: 'Agency updated successfully',
        data: agency,
      });
    } catch (error) {
      console.error('Error updating agency:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update agency',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async deleteAgency(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await agenciesService.deleteAgency(id);

      if (!result.success) {
        return res.status(result.message.includes('not found') ? 404 : 400).json({
          success: false,
          message: result.message,
        });
      }

      res.json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      console.error('Error deleting agency:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete agency',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};

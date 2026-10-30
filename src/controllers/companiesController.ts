import { Request, Response } from 'express';
import { companiesService } from '../services/companiesService';
import { insertCompanySchema } from '../shared/schema';
import { z } from 'zod';
import { getAccountantScope, mergeCompanyScopeFilters } from '../utils/accountantScope';

export const companiesController = {
  async getAllCompanies(req: Request, res: Response) {
    try {
      const scope = await getAccountantScope(req.user);
      const filters = mergeCompanyScopeFilters({ ...(req.query as any) }, scope);
      // When scoped, restrict to assigned company rows (ids), not accountant_id query alone
      if (scope.scoped) {
        filters.company_ids = scope.companyIds;
        delete filters.company_id;
      }
      const companiesList = await companiesService.getAllCompanies(filters);
      res.json({
        success: true,
        data: companiesList,
        count: companiesList.length,
      });
    } catch (error) {
      console.error('Error fetching companies:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch companies',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getCompanyById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const company = await companiesService.getCompanyById(id);

      if (!company) {
        return res.status(404).json({
          success: false,
          message: 'Company not found',
        });
      }

      const scope = await getAccountantScope(req.user);
      if (scope.scoped && !scope.companyIds.includes(company.id)) {
        return res.status(404).json({
          success: false,
          message: 'Company not found',
        });
      }

      res.json({
        success: true,
        data: company,
      });
    } catch (error) {
      console.error('Error fetching company:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch company',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getCompanyStats(req: Request, res: Response) {
    try {
      const stats = await companiesService.getCompanyStats();
      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error fetching company stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch company statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async createCompany(req: Request, res: Response) {
    try {
      const validatedData = insertCompanySchema.parse(req.body);
      const { company, linkedProducts } = await companiesService.createCompany(validatedData);

      res.status(201).json({
        success: true,
        message:
          linkedProducts > 0
            ? `Company created successfully. Linked ${linkedProducts} product(s) to purchaser.`
            : 'Company created successfully',
        data: company,
        linkedProducts,
      });
    } catch (error) {
      console.error('Error creating company:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      const message = error instanceof Error ? error.message : 'Unknown error';
      const status = message.includes('already linked') || message.includes('not found') ? 400 : 500;

      res.status(status).json({
        success: false,
        message: status === 400 ? message : 'Failed to create company',
        error: message,
      });
    }
  },

  async updateCompany(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertCompanySchema.partial().parse(req.body);
      const result = await companiesService.updateCompany(id, validatedData);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Company not found',
        });
      }

      const { company, linkedProducts } = result;

      res.json({
        success: true,
        message:
          linkedProducts > 0
            ? `Company updated successfully. Linked ${linkedProducts} product(s) to purchaser.`
            : 'Company updated successfully',
        data: company,
        linkedProducts,
      });
    } catch (error) {
      console.error('Error updating company:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      const message = error instanceof Error ? error.message : 'Unknown error';
      const status = message.includes('already linked') || message.includes('not found') ? 400 : 500;

      res.status(status).json({
        success: false,
        message: status === 400 ? message : 'Failed to update company',
        error: message,
      });
    }
  },

  async deleteCompany(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await companiesService.deleteCompany(id);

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
      console.error('Error deleting company:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete company',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};

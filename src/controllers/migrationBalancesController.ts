import { Request, Response } from 'express';
import { migrationBalancesService } from '../services/migrationBalancesService';
import { migrationCutoverService } from '../services/migrationCutoverService';

function errStatus(msg: string, fallback = 500) {
  if (msg.includes('not found') || msg.includes('Not found')) return 404;
  if (
    msg.includes('required') ||
    msg.includes('Each') ||
    msg.includes('array') ||
    msg.includes('Invalid')
  ) {
    return 400;
  }
  return fallback;
}

export const migrationBalancesController = {
  async getApDestinations(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = await migrationBalancesService.listApDestinations(id);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg)).json({ success: false, message: msg });
    }
  },

  async putApDestinations(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const destinations = req.body?.destinations;
      if (!Array.isArray(destinations)) {
        return res.status(400).json({
          success: false,
          message: 'Body must include destinations: []',
        });
      }
      const data = await migrationBalancesService.putApDestinations(id, destinations);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },

  async getArCompanyBalances(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = await migrationBalancesService.listArCompanyBalancesForMigration(id);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg)).json({ success: false, message: msg });
    }
  },

  async putArCompanyBalances(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const company_balances = req.body?.company_balances;
      if (!Array.isArray(company_balances)) {
        return res.status(400).json({
          success: false,
          message: 'Body must include company_balances: []',
        });
      }
      const data = await migrationBalancesService.putArCompanyBalances(
        id,
        company_balances
      );
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },

  // —— phase 1b ——
  async getAccounts(_req: Request, res: Response) {
    try {
      const data = await migrationCutoverService.listAccounts();
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ success: false, message: msg });
    }
  },

  async putAccounts(req: Request, res: Response) {
    try {
      const accounts = req.body?.accounts;
      if (!Array.isArray(accounts)) {
        return res.status(400).json({
          success: false,
          message: 'Body must include accounts: []',
        });
      }
      const data = await migrationCutoverService.putAccounts(accounts);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },

  async getProductBatches(req: Request, res: Response) {
    try {
      const data = await migrationCutoverService.listProductBatches(req.params.id);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg)).json({ success: false, message: msg });
    }
  },

  async putBatches(req: Request, res: Response) {
    try {
      const batches = req.body?.batches;
      if (!Array.isArray(batches)) {
        return res.status(400).json({
          success: false,
          message: 'Body must include batches: []',
        });
      }
      const data = await migrationCutoverService.putBatches(batches);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },

  async getCompaniesAssign(_req: Request, res: Response) {
    try {
      const data = await migrationCutoverService.listCompaniesForAssign();
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ success: false, message: msg });
    }
  },

  async putCompanyAssign(req: Request, res: Response) {
    try {
      const data = await migrationCutoverService.putCompanyAssign(req.params.id, {
        accountant_id: req.body?.accountant_id,
        purchaser_id: req.body?.purchaser_id,
      });
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },

  async getProductsCompany(_req: Request, res: Response) {
    try {
      const data = await migrationCutoverService.listProductsForCompany();
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ success: false, message: msg });
    }
  },

  async putProductsCompany(req: Request, res: Response) {
    try {
      const products = req.body?.products;
      if (!Array.isArray(products)) {
        return res.status(400).json({
          success: false,
          message: 'Body must include products: []',
        });
      }
      const data = await migrationCutoverService.putProductCompanies(products);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },
};

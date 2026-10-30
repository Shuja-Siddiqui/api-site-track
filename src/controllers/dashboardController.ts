import { Request, Response } from 'express';
import { getAccountantScope } from '../utils/accountantScope';
import { getCompanyPartyBalances } from '../services/dashboardFinancialService';

export const dashboardController = {
  /** Company-wise AP/AR for dashboard cards (respects accountant company wall). */
  async getCompanyPartyBalances(req: Request, res: Response) {
    try {
      const scope = await getAccountantScope(req.user);
      const data = await getCompanyPartyBalances(
        scope.scoped ? scope.companyIds : null
      );
      res.json({
        success: true,
        data,
        scoped: scope.scoped,
        companyIds: scope.scoped ? scope.companyIds : null,
      });
    } catch (error) {
      console.error('Error fetching company party balances:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch company party balances',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};

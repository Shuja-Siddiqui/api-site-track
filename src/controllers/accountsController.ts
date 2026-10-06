import { Request, Response } from 'express';
import { accountsService } from '../services/accountsService';
import { insertAccountSchema } from '../shared/schema';
import { z } from 'zod';
import {
  shouldMaskAccountBalances,
  maskAccountRecord,
  maskAccountsList,
  maskAccountStats,
} from '../utils/roleAccess';

function maybeMaskAccount(req: Request, account: any) {
  if (shouldMaskAccountBalances(req.user?.role)) {
    return maskAccountRecord(account);
  }
  return account;
}

export const accountsController = {
  async getAllAccounts(req: Request, res: Response) {
    try {
      const accounts = await accountsService.getAllAccounts();
      const data = shouldMaskAccountBalances(req.user?.role)
        ? maskAccountsList(accounts)
        : accounts;
      res.json({
        success: true,
        data,
        count: data.length,
        balancesMasked: shouldMaskAccountBalances(req.user?.role) || undefined,
      });
    } catch (error) {
      console.error('Error fetching accounts:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accounts',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getAccountStats(req: Request, res: Response) {
    try {
      const stats = await accountsService.getAccountStats();
      const data = shouldMaskAccountBalances(req.user?.role)
        ? maskAccountStats(stats)
        : stats;
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('Error fetching account stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getAccountById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const account = await accountsService.getAccountById(id);

      if (!account) {
        return res.status(404).json({
          success: false,
          message: 'Account not found',
        });
      }

      res.json({
        success: true,
        data: maybeMaskAccount(req, account),
        balancesMasked: shouldMaskAccountBalances(req.user?.role) || undefined,
      });
    } catch (error) {
      console.error('Error fetching account:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async createAccount(req: Request, res: Response) {
    try {
      const validatedData = insertAccountSchema.parse(req.body);
      const account = await accountsService.createAccount(validatedData);

      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: maybeMaskAccount(req, account),
      });
    } catch (error) {
      console.error('Error creating account:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      if (error instanceof Error && error.message.includes('unique')) {
        return res.status(409).json({
          success: false,
          message: 'Account number already exists',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create account',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async updateAccount(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validatedData = insertAccountSchema.partial().parse(req.body);

      // Accountant cannot mutate balances via API
      if (shouldMaskAccountBalances(req.user?.role) && 'balance' in validatedData) {
        delete (validatedData as any).balance;
        delete (validatedData as any).initial_balance;
      }

      const account = await accountsService.updateAccount(id, validatedData);

      if (!account) {
        return res.status(404).json({
          success: false,
          message: 'Account not found',
        });
      }

      res.json({
        success: true,
        message: 'Account updated successfully',
        data: maybeMaskAccount(req, account),
      });
    } catch (error) {
      console.error('Error updating account:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      if (error instanceof Error && error.message.includes('unique')) {
        return res.status(409).json({
          success: false,
          message: 'Account number already exists',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update account',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getAccountTransactions(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const transactions = await accountsService.getAccountTransactions(id);

      res.json({
        success: true,
        data: transactions,
        count: transactions.length,
      });
    } catch (error) {
      console.error('Error fetching account transactions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch account transactions',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async deleteAccount(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await accountsService.deleteAccount(id);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.message,
        });
      }

      res.json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      console.error('Error deleting account:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete account',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  async getTrialBalance(req: Request, res: Response) {
    try {
      // Trial balance exposes account balances — mask for accountant
      if (shouldMaskAccountBalances(req.user?.role)) {
        return res.status(403).json({
          success: false,
          message: 'Account balances are not available for your role',
        });
      }

      const trialBalance = await accountsService.getTrialBalance();
      res.json({
        success: true,
        data: trialBalance,
      });
    } catch (error) {
      console.error('Error fetching trial balance:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch trial balance',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};

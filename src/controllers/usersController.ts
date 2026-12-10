import { Request, Response } from 'express';
import { usersService } from '../services/usersService';
import { insertUserSchema, type InsertUser } from '../shared/schema';
import { z } from 'zod';

/** Accept Site Tracking camelCase aliases on create/update payloads. */
function normalizeUserPayload(body: Record<string, unknown>) {
  const next = { ...body };
  if (next.phone == null && next.number != null) next.phone = next.number;
  if (next.purchaser_all_products == null && next.purchaserAllProducts != null) {
    next.purchaser_all_products = next.purchaserAllProducts;
  }
  if (next.already_assigned == null && next.alreadyAssigned != null) {
    next.already_assigned = next.alreadyAssigned;
  }
  if (next.is_edit == null && next.isEdit != null) {
    next.is_edit = next.isEdit;
  }
  return next;
}

export const usersController = {
  // Get all users
  async getAllUsers(req: Request, res: Response) {
    try {
      const users = await usersService.getAllUsers(req.query as any);
      res.json({
        success: true,
        data: users,
        count: users.length
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  /** Lightweight list for company assign dropdown (masters) */
  async getAccountants(req: Request, res: Response) {
    try {
      const users = await usersService.getAllUsers({ role: 'accountant' } as any);
      const data = users.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        status: u.status,
        role: u.role,
      }));
      res.json({
        success: true,
        data,
        count: data.length,
      });
    } catch (error) {
      console.error('Error fetching accountants:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch accountants',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  // Get user statistics
  async getUserStats(req: Request, res: Response) {
    try {
      const stats = await usersService.getUserStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user statistics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Get user by ID
  async getUserById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = await usersService.getUserById(id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Create new user
  async createUser(req: Request, res: Response) {
    console.log('Creating user:', req.body);
    try {
      const validatedData = insertUserSchema.parse(
        normalizeUserPayload((req.body || {}) as Record<string, unknown>)
      );
      const user = await usersService.createUser(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: user
      });
    } catch (error) {
      console.error('Error creating user:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      if (error instanceof Error && error.message.includes('unique')) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create user',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Update user
  async updateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      // Create update schema with password as optional
      const updateSchema = insertUserSchema.partial().extend({
        password: insertUserSchema.shape.password.optional().or(z.literal("")),
      });
      const validatedData = updateSchema.parse(
        normalizeUserPayload((req.body || {}) as Record<string, unknown>)
      );
      
      // Remove password from data if it's empty string
      const updateData: Partial<InsertUser> = { ...validatedData };
      if (updateData.password === "" || !updateData.password) {
        delete updateData.password;
      }
      
      const user = await usersService.updateUser(id, updateData);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      console.error('Error updating user:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors
        });
      }
      
      if (error instanceof Error && error.message.includes('unique')) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update user',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  },

  // Delete user
  async deleteUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }

      const result = await usersService.deleteUser(id);
      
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
      console.error('Error deleting user:', error);
      
      // Check for foreign key constraint violations
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('foreign key') || errorMessage.includes('constraint')) {
        return res.status(409).json({
          success: false,
          message: 'Cannot delete user: User is referenced by other records',
          error: errorMessage
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to delete user',
        error: errorMessage
      });
    }
  }
};


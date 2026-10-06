import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { z } from 'zod';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or phone number is required'),
  password: z.string().min(1, 'Password is required'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const authController = {
  // Login
  async login(req: Request, res: Response) {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await authService.login(validatedData.identifier, validatedData.password);

      if (!result) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error) {
      // Avoid console.error(error) for ZodError — Node 25 inspect can crash the process
      if (error instanceof z.ZodError) {
        console.error('Error in login controller: validation failed', error.errors);
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      console.error(
        'Error in login controller:',
        error instanceof Error ? error.message : String(error),
      );

      if (error instanceof Error && error.message === 'User account is inactive') {
        return res.status(403).json({
          success: false,
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to login',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  // Refresh token
  async refreshToken(req: Request, res: Response) {
    try {
      const validatedData = refreshTokenSchema.parse(req.body);
      const result = await authService.refreshAccessToken(validatedData.refreshToken);

      if (!result) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired refresh token',
        });
      }

      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error) {
      console.error('Error in refreshToken controller:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to refresh token',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  // Logout
  async logout(req: Request, res: Response) {
    try {
      const validatedData = refreshTokenSchema.parse(req.body);
      await authService.logout(validatedData.refreshToken);

      res.json({
        success: true,
        message: 'Logout successful',
      });
    } catch (error) {
      console.error('Error in logout controller:', error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to logout',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },

  // Get current user
  async getCurrentUser(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const user = await authService.getCurrentUser(req.user.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      console.error('Error in getCurrentUser controller:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get current user',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
};


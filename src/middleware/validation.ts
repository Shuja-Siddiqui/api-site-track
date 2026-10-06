import { Request, Response, NextFunction } from 'express';
import { insertAccountSchema, insertTransactionSchema, insertTransactionSchemaPartial, insertUserSchema } from '../shared/schema';
import { z } from 'zod';

// Account validation middleware
export const validateAccount = (req: Request, res: Response, next: NextFunction) => {
  try {
    // For POST requests, validate all required fields
    if (req.method === 'POST') {
      insertAccountSchema.parse(req.body);
    }
    // For PUT requests, validate partial data
    else if (req.method === 'PUT') {
      insertAccountSchema.partial().parse(req.body);
    }
    
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      });
    }
    
    res.status(400).json({
      success: false,
      message: 'Invalid request data'
    });
  }
};

// Generic validation middleware factory
export const createValidationMiddleware = (schema: z.ZodObject<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code
          }))
        });
      }
      
      res.status(400).json({
        success: false,
        message: 'Invalid request data'
      });
    }
  };
};

// Transaction validation middleware
export const validateTransaction = (req: Request, res: Response, next: NextFunction) => {
  try {
    // For POST requests, validate all required fields
    if (req.method === 'POST') {
      insertTransactionSchema.parse(req.body);
    }
    // For PUT requests, validate partial data
    else if (req.method === 'PUT') {
      insertTransactionSchemaPartial.parse(req.body);
    }
    
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      });
    }
    
    res.status(400).json({
      success: false,
      message: 'Invalid request data'
    });
  }
};

// User validation middleware
export const validateUser = (req: Request, res: Response, next: NextFunction) => {
  try {
    // For POST requests, validate all required fields
    if (req.method === 'POST') {
      insertUserSchema.parse(req.body);
    }
    // For PUT requests, validate partial data with password as optional
    else if (req.method === 'PUT') {
      const updateSchema = insertUserSchema.partial().extend({
        password: z.string().min(8, "Password must be at least 8 characters").optional().or(z.literal("")),
      });
      updateSchema.parse(req.body);
    }
    
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }))
      });
    }
    
    res.status(400).json({
      success: false,
      message: 'Invalid request data'
    });
  }
};

// Partial validation middleware factory (for updates)
export const createPartialValidationMiddleware = (schema: z.ZodObject<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.partial().parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code
          }))
        });
      }
      
      res.status(400).json({
        success: false,
        message: 'Invalid request data'
      });
    }
  };
};

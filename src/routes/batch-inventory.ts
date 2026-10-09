import { Router } from 'express';
import { batchInventoryController } from '../controllers/batchInventoryController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Get all batches with optional filtering
router.get('/', batchInventoryController.getAllBatches);

// Sellable qty map for Create Sale (must be before /:id)
router.get('/sellable-quantities', batchInventoryController.getSellableQuantities);

// Get available batches for a product
router.get('/product/:productId/available', batchInventoryController.getAvailableBatches);

// Get product value from batches
router.get('/product/:productId/value', batchInventoryController.getProductValue);

// Get batches by product
router.get('/product/:productId', batchInventoryController.getBatchesByProduct);

// Get batch by ID (after specific routes)
router.get('/:id', batchInventoryController.getBatchById);

export default router;


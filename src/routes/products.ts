import { Router } from 'express';
import { productsController } from '../controllers/productsController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertProductSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/** Require JWT — missing token must 401 (never return unscoped global data). */
router.use(authenticateToken);

// Product CRUD routes
router.get('/', productsController.getAllProducts);
router.get('/stats', productsController.getProductStats);
router.get('/:id', productsController.getProductById);
router.get('/:id/inventory-history', productsController.getProductInventoryHistory);
router.post('/', createValidationMiddleware(insertProductSchema), productsController.createProduct);
router.put('/:id', createValidationMiddleware(insertProductSchema.partial()), productsController.updateProduct);
router.delete('/:id', productsController.deleteProduct);

export default router;

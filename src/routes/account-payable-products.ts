import { Router } from 'express';
import { accountPayableProductsController } from '../controllers/accountPayableProductsController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertAccountPayableProductionJunctionSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

// Account Payable-Product Junction CRUD routes
router.get('/', accountPayableProductsController.getAllAccountPayableProducts);
router.get('/account-payable/:accountPayableId', accountPayableProductsController.getProductsByAccountPayable);
router.get('/product/:productId', accountPayableProductsController.getAccountPayablesByProduct);
router.get('/stats', accountPayableProductsController.getAccountPayableProductStats);
router.post('/', createValidationMiddleware(insertAccountPayableProductionJunctionSchema), accountPayableProductsController.createAccountPayableProduct);
router.post('/account-payables-by-products', accountPayableProductsController.getAccountPayablesByProductIds);
router.delete('/:id', accountPayableProductsController.deleteAccountPayableProduct);
router.delete('/account-payable/:accountPayableId/product/:productId', accountPayableProductsController.deleteAccountPayableProductByIds);

export default router;

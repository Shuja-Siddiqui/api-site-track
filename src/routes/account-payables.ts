import { Router } from 'express';
import { accountPayablesController } from '../controllers/accountPayablesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertAccountPayableSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/** Require JWT — missing token must 401 (never return unscoped global data). */
router.use(authenticateToken);

// Account Payable CRUD routes
router.get('/', accountPayablesController.getAllAccountPayables);
router.get('/stats', accountPayablesController.getAccountPayableStats);
router.get('/:id/products', accountPayablesController.getProductsForAccountPayable);
router.get('/:id/purchasers', accountPayablesController.getPurchasersForAccountPayable);
router.get('/:id/payment-buckets', accountPayablesController.getPaymentBuckets);
router.get('/:id', accountPayablesController.getAccountPayableById);
router.post('/', createValidationMiddleware(insertAccountPayableSchema), accountPayablesController.createAccountPayable);
router.put('/:id', createValidationMiddleware(insertAccountPayableSchema.partial()), accountPayablesController.updateAccountPayable);
router.delete('/:id', accountPayablesController.deleteAccountPayable);

export default router;

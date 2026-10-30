import { Router } from 'express';
import { accountReceivablesController } from '../controllers/accountReceivablesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertAccountReceivableSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/** Require JWT — missing token must 401 (never return unscoped global data). */
router.use(authenticateToken);

router.get('/', accountReceivablesController.getAllAccountReceivables);
router.get('/stats', accountReceivablesController.getAccountReceivableStats);
router.get('/:id/inventory-history', accountReceivablesController.getInventoryHistory);
router.get('/:id/company-balances', accountReceivablesController.getCompanyBalances);
router.get('/:id', accountReceivablesController.getAccountReceivableById);
router.post('/', createValidationMiddleware(insertAccountReceivableSchema), accountReceivablesController.createAccountReceivable);
router.put('/:id', createValidationMiddleware(insertAccountReceivableSchema.partial()), accountReceivablesController.updateAccountReceivable);
router.delete('/:id', accountReceivablesController.deleteAccountReceivable);

export default router;


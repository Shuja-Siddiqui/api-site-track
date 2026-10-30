import { Router } from 'express';
import { purchaserAccountPayablesController } from '../controllers/purchaserAccountPayablesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertPurchaserAccountPayableJunctionSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

// Purchaser-Account Payable Junction CRUD routes
router.get('/', purchaserAccountPayablesController.getAllPurchaserAccountPayables);
router.get('/purchaser/:purchaserId', purchaserAccountPayablesController.getAccountPayablesByPurchaser);
router.get('/account-payable/:accountPayableId', purchaserAccountPayablesController.getPurchasersByAccountPayable);
router.get('/stats', purchaserAccountPayablesController.getPurchaserAccountPayableStats);
router.post('/', createValidationMiddleware(insertPurchaserAccountPayableJunctionSchema), purchaserAccountPayablesController.createPurchaserAccountPayable);
router.delete('/:id', purchaserAccountPayablesController.deletePurchaserAccountPayable);
router.delete('/purchaser/:purchaserId/account-payable/:accountPayableId', purchaserAccountPayablesController.deletePurchaserAccountPayableByIds);

export default router;

import { Router } from 'express';
import { purchasersController } from '../controllers/purchasersController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertPurchaserSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', purchasersController.getAllPurchasers);
router.get('/stats', purchasersController.getPurchaserStats);
router.get('/:id', purchasersController.getPurchaserById);
router.post('/', createValidationMiddleware(insertPurchaserSchema), purchasersController.createPurchaser);
router.put('/:id', createValidationMiddleware(insertPurchaserSchema.partial()), purchasersController.updatePurchaser);
router.delete('/:id', purchasersController.deletePurchaser);

export default router;

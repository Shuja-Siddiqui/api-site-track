import { Router } from 'express';
import { purchaserProductsController } from '../controllers/purchaserProductsController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertPurchasersProductJunctionSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

// Purchaser-Product Junction CRUD routes
router.get('/', purchaserProductsController.getAllPurchaserProducts);
router.get('/purchaser/:purchaserId', purchaserProductsController.getProductsByPurchaser);
router.get('/product/:productId', purchaserProductsController.getPurchasersByProduct);
router.post('/purchasers-by-products', purchaserProductsController.getPurchasersByProductIds);
router.get('/stats', purchaserProductsController.getPurchaserProductStats);
router.post('/', createValidationMiddleware(insertPurchasersProductJunctionSchema), purchaserProductsController.createPurchaserProduct);
router.delete('/:id', purchaserProductsController.deletePurchaserProduct);
router.delete('/purchaser/:purchaserId/product/:productId', purchaserProductsController.deletePurchaserProductByIds);

export default router;

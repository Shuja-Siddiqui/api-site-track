import { Router } from 'express';
import { transactionProductJunctionController } from '../controllers/transactionProductJunctionController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

// Transaction Product Junction CRUD routes
router.get('/', transactionProductJunctionController.getAllTransactionProductJunctions);
router.get('/transaction/:transactionId', transactionProductJunctionController.getTransactionProductJunctionsByTransactionId);
router.get('/product/:productId', transactionProductJunctionController.getTransactionProductJunctionsByProductId);
router.get('/:id', transactionProductJunctionController.getTransactionProductJunctionById);
router.post('/', transactionProductJunctionController.createTransactionProductJunction);
router.post('/multiple', transactionProductJunctionController.createMultipleTransactionProductJunctions);
router.put('/:id', transactionProductJunctionController.updateTransactionProductJunction);
router.delete('/:id', transactionProductJunctionController.deleteTransactionProductJunction);
router.delete('/transaction/:transactionId', transactionProductJunctionController.deleteTransactionProductJunctionsByTransactionId);

export default router;




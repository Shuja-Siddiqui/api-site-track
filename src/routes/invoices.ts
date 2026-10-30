import { Router } from 'express';
import { invoicesController } from '../controllers/invoicesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertInvoiceSchema } from '../shared/schema';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', invoicesController.getAllInvoices);
router.get('/stats', invoicesController.getInvoiceStats);
router.get('/:id', invoicesController.getInvoiceById);
router.post('/', createValidationMiddleware(insertInvoiceSchema), invoicesController.createInvoice);
router.put('/:id', createValidationMiddleware(insertInvoiceSchema.partial()), invoicesController.updateInvoice);
router.delete('/:id', invoicesController.deleteInvoice);

export default router;








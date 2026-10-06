import { Router } from 'express';
import { invoicesController } from '../controllers/invoicesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertInvoiceSchema } from '../shared/schema';

const router = Router();

router.get('/', invoicesController.getAllInvoices);
router.get('/stats', invoicesController.getInvoiceStats);
router.get('/:id', invoicesController.getInvoiceById);
router.post('/', createValidationMiddleware(insertInvoiceSchema), invoicesController.createInvoice);
router.put('/:id', createValidationMiddleware(insertInvoiceSchema.partial()), invoicesController.updateInvoice);
router.delete('/:id', invoicesController.deleteInvoice);

export default router;








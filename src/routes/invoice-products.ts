import { Router } from 'express';
import { invoiceProductsController } from '../controllers/invoiceProductsController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertInvoiceProductJunctionSchema } from '../shared/schema';

const router = Router();

router.get('/', invoiceProductsController.getAllInvoiceProducts);
router.get('/invoice/:invoiceId', invoiceProductsController.getProductsByInvoice);
router.get('/stats', invoiceProductsController.getInvoiceProductStats);
router.post('/', createValidationMiddleware(insertInvoiceProductJunctionSchema), invoiceProductsController.createInvoiceProduct);
router.put('/:id', createValidationMiddleware(insertInvoiceProductJunctionSchema.partial()), invoiceProductsController.updateInvoiceProduct);
router.delete('/:id', invoiceProductsController.deleteInvoiceProduct);
router.delete('/invoice/:invoiceId/product/:productId', invoiceProductsController.deleteInvoiceProductByInvoiceAndProduct);

export default router;







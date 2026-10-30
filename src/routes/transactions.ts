import { Router } from 'express';
import { transactionsController } from '../controllers/transactionsController';
import { validateTransaction } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/** Require JWT — missing token must 401 (never return unscoped global data). */
router.use(authenticateToken);

// Transaction CRUD routes
router.get('/', transactionsController.getAllTransactions);
router.get('/stats', transactionsController.getTransactionStats);
router.get('/recent', transactionsController.getRecentTransactions);
router.get('/search', transactionsController.searchTransactions);
router.get('/type/:type', transactionsController.getTransactionsByType);
router.get('/account/:accountId', transactionsController.getTransactionsByAccount);
router.get('/account-payable/:accountPayableId', transactionsController.getTransactionsByAccountPayable);
router.get('/account-receivable/:accountReceivableId', transactionsController.getTransactionsByAccountReceivable);
router.get('/purchaser/:purchaserId', transactionsController.getTransactionsByPurchaser);
router.get('/payments', transactionsController.getPaymentTransactions);
router.get('/batches/purchase-details', transactionsController.getBatchesWithPurchaseDetails);
router.get('/batches/sale-details', transactionsController.getBatchesWithSaleDetails);
router.get('/client-dispatch-returnable', transactionsController.getClientDispatchReturnable);
router.get('/sale-by-invoice', transactionsController.getSaleByInvoiceNumber);
router.get('/:id/relations', transactionsController.getTransactionWithRelations);
router.get('/:id', transactionsController.getTransactionById);
router.post('/', validateTransaction, transactionsController.createTransaction);
router.post('/purchase-return', transactionsController.createPurchaseReturnTransaction);
router.post('/sale-return', transactionsController.createSaleReturnTransaction);
router.post('/client-dispatch-return', transactionsController.createClientDispatchReturn);
router.post('/purchase-with-products', transactionsController.createPurchaseTransactionWithProducts);
router.post('/sale-with-products', transactionsController.createSaleTransactionWithProducts);
router.put('/:id', validateTransaction, transactionsController.updateTransaction);
router.delete('/:id', transactionsController.deleteTransaction);

export default router;

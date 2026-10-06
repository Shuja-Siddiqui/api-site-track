import { Router } from 'express';
import { accountsController } from '../controllers/accountsController';
import { validateAccount } from '../middleware/validation';
import { authenticateToken, requireResource, requireRoles } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);
router.use(requireResource('accounts'));

router.get('/', accountsController.getAllAccounts);
router.get('/stats', accountsController.getAccountStats);
router.get('/trial-balance', requireRoles('admin'), accountsController.getTrialBalance);
router.get('/:id', accountsController.getAccountById);
router.get('/:id/transactions', accountsController.getAccountTransactions);
router.post('/', requireResource('accounts_write'), validateAccount, accountsController.createAccount);
router.put('/:id', requireResource('accounts_write'), validateAccount, accountsController.updateAccount);
router.delete('/:id', requireResource('accounts_write'), accountsController.deleteAccount);

export default router;

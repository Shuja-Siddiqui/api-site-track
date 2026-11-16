import { Router } from 'express';
import { authenticateToken, requireAdmin } from '../middleware/auth';
import { migrationBalancesController } from '../controllers/migrationBalancesController';

const router = Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/ap/:id/destinations', migrationBalancesController.getApDestinations);
router.put('/ap/:id/destinations', migrationBalancesController.putApDestinations);
router.get('/ar/:id/company-balances', migrationBalancesController.getArCompanyBalances);
router.put('/ar/:id/company-balances', migrationBalancesController.putArCompanyBalances);

// Phase 1b
router.get('/accounts', migrationBalancesController.getAccounts);
router.put('/accounts', migrationBalancesController.putAccounts);
router.get('/products/:id/batches', migrationBalancesController.getProductBatches);
router.put('/batches', migrationBalancesController.putBatches);
router.get('/companies-assign', migrationBalancesController.getCompaniesAssign);
router.put('/companies/:id', migrationBalancesController.putCompanyAssign);
router.get('/products-company', migrationBalancesController.getProductsCompany);
router.put('/products-company', migrationBalancesController.putProductsCompany);

export default router;

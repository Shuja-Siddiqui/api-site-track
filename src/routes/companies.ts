import { Router } from 'express';
import { companiesController } from '../controllers/companiesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertCompanySchema } from '../shared/schema';
import { authenticateToken, requireResource } from '../middleware/auth';

const router = Router();

/** Require JWT — missing token must 401 (never return unscoped global data). */
router.use(authenticateToken);

router.get('/', companiesController.getAllCompanies);
router.get('/stats', companiesController.getCompanyStats);
router.get('/:id', companiesController.getCompanyById);
router.post('/', requireResource('masters'), createValidationMiddleware(insertCompanySchema), companiesController.createCompany);
router.put('/:id', requireResource('masters'), createValidationMiddleware(insertCompanySchema.partial()), companiesController.updateCompany);
router.delete('/:id', requireResource('masters'), companiesController.deleteCompany);

export default router;

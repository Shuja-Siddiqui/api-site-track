import { Router } from 'express';
import { companiesController } from '../controllers/companiesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertCompanySchema } from '../shared/schema';
import { authenticateToken, optionalAuth, requireResource } from '../middleware/auth';

const router = Router();

router.use(optionalAuth);

router.get('/', companiesController.getAllCompanies);
router.get('/stats', companiesController.getCompanyStats);
router.get('/:id', companiesController.getCompanyById);
router.post('/', authenticateToken, requireResource('masters'), createValidationMiddleware(insertCompanySchema), companiesController.createCompany);
router.put('/:id', authenticateToken, requireResource('masters'), createValidationMiddleware(insertCompanySchema.partial()), companiesController.updateCompany);
router.delete('/:id', authenticateToken, requireResource('masters'), companiesController.deleteCompany);

export default router;

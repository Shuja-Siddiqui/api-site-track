import { Router } from 'express';
import { agenciesController } from '../controllers/agenciesController';
import { createValidationMiddleware } from '../middleware/validation';
import { insertAgencySchema } from '../shared/schema';
import { authenticateToken, requireResource } from '../middleware/auth';

const router = Router();

router.get('/', agenciesController.getAllAgencies);
router.get('/stats', agenciesController.getAgencyStats);
router.get('/:id/detail', agenciesController.getAgencyDetail);
router.get('/:id', agenciesController.getAgencyById);
router.post('/', authenticateToken, requireResource('masters'), createValidationMiddleware(insertAgencySchema), agenciesController.createAgency);
router.put('/:id', authenticateToken, requireResource('masters'), createValidationMiddleware(insertAgencySchema.partial()), agenciesController.updateAgency);
router.delete('/:id', authenticateToken, requireResource('masters'), agenciesController.deleteAgency);

export default router;

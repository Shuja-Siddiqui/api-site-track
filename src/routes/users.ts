import { Router } from 'express';
import { usersController } from '../controllers/usersController';
import { validateUser } from '../middleware/validation';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

// All user management routes require authentication and admin role
router.use(authenticateToken);
router.use(requireAdmin);

// User CRUD routes
router.get('/', usersController.getAllUsers);
router.get('/stats', usersController.getUserStats);
router.get('/:id', usersController.getUserById);
router.post('/', validateUser, usersController.createUser);
router.put('/:id', validateUser, usersController.updateUser);
router.delete('/:id', usersController.deleteUser);

export default router;


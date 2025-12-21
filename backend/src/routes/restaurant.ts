import { Router } from 'express';
import * as restaurantController from '../controllers/restaurantController';
import verifyToken, { requireRole } from '../middleware/authMiddleware';

const router = Router();

// GET - informaciok (public)
router.get('/info', restaurantController.getRestaurantInfo);

// PUT - informaciok frissitese (admin only)
router.put('/info', verifyToken, requireRole('admin'), restaurantController.updateRestaurantInfo);

export default router;

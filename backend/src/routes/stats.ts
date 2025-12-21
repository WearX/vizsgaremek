import { Router } from 'express';
import * as statsController from '../controllers/statsController';
import verifyToken, { requireRole } from '../middleware/authMiddleware';

const router = Router();

// GET - napi statisztika (admin only)
router.get('/daily', verifyToken, requireRole('admin'), statsController.getDailyStats);

// GET - heti statisztika (admin only)
router.get('/weekly', verifyToken, requireRole('admin'), statsController.getWeeklyStats);

// GET - havi statisztika (admin only)
router.get('/monthly', verifyToken, requireRole('admin'), statsController.getMonthlyStats);

// GET - népszerű ételek (admin only)
router.get('/popular-items', verifyToken, requireRole('admin'), statsController.getPopularItems);

export default router;

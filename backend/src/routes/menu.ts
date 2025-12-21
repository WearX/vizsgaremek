import { Router } from 'express';
import * as menuController from '../controllers/menuController';
import verifyToken, { requireRole } from '../middleware/authMiddleware';

const router = Router();

// GET - osszes etel lekerese (public)
router.get('/', menuController.getAllMenu);

// GET - etelek lekerese kategoriak szerint (must be before /:id)
router.get('/category/:id', menuController.getMenuByCategory);

// GET - etel lekerese ID alapjan (public)
router.get('/:id', menuController.getMenuById);

// POST - uj etel hozzaadasa (admin only)
router.post('/', verifyToken, requireRole('admin'), menuController.addMenuItem);

// PUT - etel frissitese ID alapjan (admin only)
router.put('/:id', verifyToken, requireRole('admin'), menuController.updateMenuItem);

// DELETE - etel torlese ID alapjan (admin only)
router.delete('/:id', verifyToken, requireRole('admin'), menuController.deleteMenuItem);

export default router;

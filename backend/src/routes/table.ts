import { Router } from 'express';
import * as tableController from '../controllers/tableController';
import verifyToken, { requireRole } from '../middleware/authMiddleware';

const router = Router();

// GET - Összes asztal lekérdezése (all authenticated users)
router.get('/', verifyToken, tableController.getAllTables);

// GET - Asztal lekérdezése ID alapján (all authenticated users)
router.get('/:id', verifyToken, tableController.getTableById);

// POST - Új asztal létrehozása (admin only)
router.post('/', verifyToken, requireRole('admin'), tableController.createTable);

// PATCH - Asztal státusz frissítése (admin and waiter)
router.patch('/:id/status', verifyToken, requireRole('admin', 'waiter'), tableController.updateTableStatus);

// PATCH - Asztal pozíció frissítése (admin only)
router.patch('/:id/position', verifyToken, requireRole('admin'), tableController.updateTablePosition);

// DELETE - Asztal törlése (admin only)
router.delete('/:id', verifyToken, requireRole('admin'), tableController.deleteTable);

export default router;

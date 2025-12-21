import { Router } from 'express';
import * as employeeController from '../controllers/employeeController';
import verifyToken, { requireRole } from '../middleware/authMiddleware';

const router = Router();

// GET - Összes dolgozó lekérése (admin only)
router.get('/', verifyToken, requireRole('admin'), employeeController.getAllEmployees);

// POST - Új dolgozó létrehozása (admin only)
router.post('/', verifyToken, requireRole('admin'), employeeController.createEmployee);

// PUT - Dolgozó módosítása (admin only)
router.put('/:id', verifyToken, requireRole('admin'), employeeController.updateEmployee);

// DELETE - Dolgozó törlése (admin only)
router.delete('/:id', verifyToken, requireRole('admin'), employeeController.deleteEmployee);

export default router;

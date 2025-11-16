import { Router } from 'express';
import * as categoryController from '../controllers/categoryController';
import verifyToken from '../middleware/authMiddleware';

const router = Router();

router.get('/', categoryController.getAllCategories);
router.post('/', verifyToken, categoryController.createCategory);

export default router;

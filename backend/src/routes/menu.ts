import { Router } from 'express';
import * as menuController from '../controllers/menuController';
import verifyToken from '../middleware/authMiddleware';

const router = Router();

// GET - összes étel lekérése (public)
router.get('/', menuController.getAllMenu);

// GET - ételek lekérése kategóriák szerint
router.get('/category/:id', menuController.getMenuByCategory);

// GET - étel lekérése ID alapján (public)
router.get('/:id', menuController.getMenuById);

export default router;

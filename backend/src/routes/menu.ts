import { Router } from 'express';
import * as menuController from '../controllers/menuController';

const router = Router();

router.get('/', menuController.getAllMenu);
router.get('/category/:id', menuController.getMenuByCategory);
router.get('/:id', menuController.getMenuById);

export default router;

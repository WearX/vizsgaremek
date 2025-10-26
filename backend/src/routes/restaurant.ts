import { Router } from 'express';
import * as restaurantController from '../controllers/restaurantController';

const router = Router();

router.get('/info', restaurantController.getRestaurantInfo);

export default router;

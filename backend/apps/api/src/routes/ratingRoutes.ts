import express from 'express';
import { getRatings, getStoreAverageRating, getStoreRatings, updateRatings } from '../controller/ratingsController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const routes = express.Router();

routes.get('/', authenticateToken, getRatings);
routes.put('/update', authenticateToken, updateRatings);
routes.get('/store/:storeId', optionalAuth, getStoreRatings);
routes.get('/store/:storeId/average', optionalAuth, getStoreAverageRating);

export default routes;

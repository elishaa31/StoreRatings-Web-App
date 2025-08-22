import express from 'express';
import * as store from '../controller/storeController';

const routes = express.Router();

routes.post('/', store.getStores);
routes.post("/create", store.createStore);
routes.post("/average-ratings", store.getStoresAverageRatings);

export default routes;

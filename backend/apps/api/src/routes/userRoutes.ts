import express from 'express';
import * as user from '../controller/usersController';
import { authenticateToken, requireOwnerOrAdmin, requireRole } from '../middleware/auth';

const routes = express.Router();


routes.post('/createUser', user.createUser);
routes.post('/login', user.loginUser);
routes.post('/', authenticateToken, requireRole('admin'), user.getUsers);
routes.get('/search', authenticateToken, requireRole('admin'), user.searchUsers);
routes.delete('/:id', authenticateToken, requireRole('admin'), user.deleteUser);
routes.get('/stats', authenticateToken, requireRole('admin'), user.getUsersStats);
routes.get('/me', authenticateToken, user.getCurrentUser);
routes.get('/:id', authenticateToken, requireOwnerOrAdmin, user.getUserById);
routes.put('/profile/:id', authenticateToken, user.updateUserProfile);
routes.put('/password/:id',authenticateToken, user.updatePassword);

export default routes;
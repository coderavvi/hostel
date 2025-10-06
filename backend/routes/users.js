import express from 'express';
import { isAuthenticated, isAdmin } from '../middleware/auth.js';
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getCleanersBySupervisor,
} from '../controllers/usersController.js';
const router = express.Router();

router.get('/all', isAuthenticated, isAdmin, getAllUsers);
router.get('/cleaners', isAuthenticated, getCleanersBySupervisor);
router.post('/', isAuthenticated, isAdmin, createUser);
router.put('/:id', isAuthenticated, isAdmin, updateUser);
router.delete('/:id', isAuthenticated, isAdmin, deleteUser);

export default router;

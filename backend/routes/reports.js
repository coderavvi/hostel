import express from 'express';
import { isAuthenticated, isAdmin } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import {
  getAllReports,
  createReport,
  getReport,
  updateReportStatus,
  getReportsBySupervisor,
  createSupervisorReport,
} from '../controllers/reportsController.js';
const router = express.Router();

router.get('/all', isAuthenticated, getAllReports);
router.get('/supervisor', isAuthenticated, getReportsBySupervisor);
router.post('/', upload.single('image'), createReport);
router.post('/supervisor', isAuthenticated, createSupervisorReport);
router.get('/:id', getReport);
router.put('/:id/status', isAuthenticated, isAdmin, updateReportStatus);

export default router;

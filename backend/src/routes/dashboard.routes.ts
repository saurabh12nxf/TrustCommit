import { Router } from 'express';
import { getDashboardStats, getRepositories } from '../controllers/dashboard.controller';
import { getScanHistory } from '../controllers/scanHistory.controller';
import { asyncHandler } from '../middleware/errorHandler.middleware';

const router = Router();

router.get('/dashboard/stats', asyncHandler(getDashboardStats));
router.get('/dashboard/repositories', asyncHandler(getRepositories));
router.get('/scan-history', asyncHandler(getScanHistory));

export default router;
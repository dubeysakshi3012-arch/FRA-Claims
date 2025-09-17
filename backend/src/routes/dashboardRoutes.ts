import { Router } from 'express';
import { DashboardController } from '../controllers/DashboardController';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const dashboardController = new DashboardController();

// Public routes
router.get('/overview', dashboardController.getOverview);
router.get('/statistics', dashboardController.getStatistics);
router.get('/map-data', dashboardController.getMapData);

// Protected routes (require authentication)
router.use(authMiddleware);

router.get('/admin', dashboardController.getAdminDashboard);
router.get('/reports', dashboardController.getReports);
router.get('/analytics', dashboardController.getAnalytics);
router.get('/export/:type', dashboardController.exportData);

export { router as dashboardRoutes };

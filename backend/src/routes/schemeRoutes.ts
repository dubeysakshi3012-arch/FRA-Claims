import { Router } from 'express';
import { SchemeController } from '../controllers/SchemeController';
import { validateScheme } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const schemeController = new SchemeController();

// Public routes
router.get('/', schemeController.getAllSchemes);
router.get('/search', schemeController.searchSchemes);
router.get('/:id', schemeController.getSchemeById);
router.get('/level/:level', schemeController.getSchemesByLevel);
router.get('/department/:department', schemeController.getSchemesByDepartment);
router.get('/status/:status', schemeController.getSchemesByStatus);
router.post('/', validateScheme, schemeController.createScheme); // Made public for development

// Protected routes (require authentication)
router.use(authMiddleware);
router.put('/:id', validateScheme, schemeController.updateScheme);
router.delete('/:id', schemeController.deleteScheme);
router.patch('/:id/status', schemeController.updateSchemeStatus);
router.get('/:id/beneficiaries', schemeController.getSchemeBeneficiaries);
router.get('/:id/performance', schemeController.getSchemePerformance);

export { router as schemeRoutes };

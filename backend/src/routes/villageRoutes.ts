import { Router } from 'express';
import { VillageController } from '../controllers/VillageController';
import { validateVillage } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const villageController = new VillageController();

// Public routes
router.get('/', villageController.getAllVillages);
router.get('/search', villageController.searchVillages);
router.get('/:id', villageController.getVillageById);
router.get('/:id/claims', villageController.getVillageClaims);
router.get('/:id/assets', villageController.getVillageAssets);
router.get('/:id/recommendations', villageController.getVillageRecommendations);
router.post('/', validateVillage, villageController.createVillage); // Made public for development

// Protected routes (require authentication)
router.use(authMiddleware);
router.put('/:id', validateVillage, villageController.updateVillage);
router.delete('/:id', villageController.deleteVillage);
router.get('/:id/statistics', villageController.getVillageStatistics);

export { router as villageRoutes };

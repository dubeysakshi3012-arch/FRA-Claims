import { Router } from 'express';
import { RecommendationController } from '../controllers/RecommendationController';
import { validateRecommendation } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const recommendationController = new RecommendationController();

// Public routes
router.get('/', recommendationController.getAllRecommendations);
router.get('/search', recommendationController.searchRecommendations);
router.get('/:id', recommendationController.getRecommendationById);
router.get('/village/:villageId', recommendationController.getRecommendationsByVillage);
router.get('/scheme/:schemeId', recommendationController.getRecommendationsByScheme);
router.get('/priority/:priority', recommendationController.getRecommendationsByPriority);
router.post('/', validateRecommendation, recommendationController.createRecommendation); // Made public for development

// Protected routes (require authentication)
router.use(authMiddleware);
router.put('/:id', validateRecommendation, recommendationController.updateRecommendation);
router.delete('/:id', recommendationController.deleteRecommendation);
router.patch('/:id/status', recommendationController.updateRecommendationStatus);
router.post('/generate', recommendationController.generateRecommendations);
router.get('/:id/impact', recommendationController.getRecommendationImpact);

export { router as recommendationRoutes };

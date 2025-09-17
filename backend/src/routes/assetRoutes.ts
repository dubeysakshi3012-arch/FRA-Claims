import { Router } from 'express';
import { AssetController } from '../controllers/AssetController';
import { validateAsset } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const assetController = new AssetController();

// Public routes
router.get('/', assetController.getAllAssets);
router.get('/search', assetController.searchAssets);
router.get('/:id', assetController.getAssetById);
router.get('/type/:type', assetController.getAssetsByType);
router.get('/village/:villageId', assetController.getAssetsByVillage);
router.post('/', validateAsset, assetController.createAsset); // Made public for development

// Protected routes (require authentication)
router.use(authMiddleware);
router.put('/:id', validateAsset, assetController.updateAsset);
router.delete('/:id', assetController.deleteAsset);
router.post('/detect', assetController.detectAssets);
router.post('/:id/verify', assetController.verifyAsset);
router.get('/:id/analysis', assetController.getAssetAnalysis);

export { router as assetRoutes };

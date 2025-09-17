import { Router } from 'express';
import { AIController } from '../controllers/AIController';
import { authMiddleware } from '../middleware/auth';
import { uploadMiddleware } from '../middleware/upload';

const router = Router();
const aiController = new AIController();

// Public routes
router.get('/health', aiController.checkAIHealth);
router.get('/generate/insights', aiController.generateInsights);

// Protected routes (require authentication)
router.use(authMiddleware);

// OCR and document processing
router.post('/ocr/process', uploadMiddleware.single('document'), aiController.processDocument);
router.post('/ocr/batch', uploadMiddleware.array('documents', 10), aiController.processBatchDocuments);

// Asset detection and mapping
router.post('/detect/assets', aiController.detectAssets);
router.post('/classify/land-use', aiController.classifyLandUse);
router.post('/analyze/satellite', aiController.analyzeSatelliteImage);

// NLP processing
router.post('/nlp/extract', aiController.extractEntities);
router.post('/nlp/analyze', aiController.analyzeText);

// ML model operations
router.get('/models/status', aiController.getModelStatus);
router.post('/models/train', aiController.trainModel);
router.post('/models/predict', aiController.predict);

// Data processing
router.post('/process/claims', aiController.processClaimsData);
router.post('/process/villages', aiController.processVillagesData);
router.post('/generate/insights', aiController.generateInsights);

export { router as aiRoutes };

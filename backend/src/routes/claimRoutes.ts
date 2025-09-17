import { Router } from 'express';
import { ClaimController } from '../controllers/ClaimController';
import { validateClaim } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const claimController = new ClaimController();

// Public routes
router.get('/', claimController.getAllClaims);
router.get('/search', claimController.searchClaims);
router.get('/:id', claimController.getClaimById);
router.get('/status/:status', claimController.getClaimsByStatus);
router.get('/type/:type', claimController.getClaimsByType);
router.post('/', validateClaim, claimController.createClaim); // Made public for development

// Protected routes (require authentication)
router.use(authMiddleware);
router.put('/:id', validateClaim, claimController.updateClaim);
router.delete('/:id', claimController.deleteClaim);
router.patch('/:id/status', claimController.updateClaimStatus);
router.post('/:id/verify', claimController.verifyClaim);
router.get('/:id/documents', claimController.getClaimDocuments);

export { router as claimRoutes };

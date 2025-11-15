import { Router } from 'express';
import { statsController } from '../controllers/stats.controller';
import { authenticate } from '../middleware/auth';
import { checkProjectAccess } from '../middleware/project-access';

const router = Router();

// Routes
router.get('/:id/summary', authenticate, checkProjectAccess(), statsController.getProjectSummary);
router.get('/:id/category-stats', authenticate, checkProjectAccess(), statsController.getCategoryStats);
router.get('/:id/timeline', authenticate, checkProjectAccess(), statsController.getTimeline);

export default router;

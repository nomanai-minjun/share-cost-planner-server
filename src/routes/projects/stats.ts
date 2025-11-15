import { Router } from 'express';
import { statsController } from '../../controllers/stats.controller';
import { authenticate } from '../../middleware/auth';
import { checkProjectAccess } from '../../middleware/project-access';

const router = Router({ mergeParams: true });

// /api/projects/:projectId/stats
router.get('/', authenticate, checkProjectAccess(), statsController.getProjectSummary);
router.get('/categories', authenticate, checkProjectAccess(), statsController.getCategoryStats);
router.get('/timeline', authenticate, checkProjectAccess(), statsController.getTimeline);

export default router;

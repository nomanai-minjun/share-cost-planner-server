import { Router } from 'express';
import { body } from 'express-validator';
import { categoryController } from '../controllers/category.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// 입력 검증 규칙
const adViewValidation = [
  body('projectId').notEmpty().withMessage('Project ID is required'),
  body('adType').notEmpty().withMessage('Ad type is required'),
];

// /api/ads/view
router.post('/view', authenticate, adViewValidation, categoryController.recordAdView);

export default router;

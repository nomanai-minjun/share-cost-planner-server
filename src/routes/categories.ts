import { Router } from 'express';
import { body } from 'express-validator';
import { categoryController } from '../controllers/category.controller';
import { authenticate } from '../middleware/auth';
import { checkProjectAccess } from '../middleware/project-access';

const router = Router();

// 입력 검증 규칙
const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('icon').optional().isString(),
  body('color').optional().isString(),
];

const adViewValidation = [
  body('projectId').notEmpty().withMessage('Project ID is required'),
  body('adType').notEmpty().withMessage('Ad type is required'),
];

// Routes
router.get('/:id/categories', authenticate, checkProjectAccess(), categoryController.getCategories);
router.post('/:id/categories', authenticate, checkProjectAccess('editor'), categoryValidation, categoryController.createCategory);
router.put('/categories/:categoryId', authenticate, categoryValidation, categoryController.updateCategory);
router.delete('/categories/:categoryId', authenticate, categoryController.deleteCategory);
router.post('/ads/view', authenticate, adViewValidation, categoryController.recordAdView);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import { categoryController } from '../../controllers/category.controller';
import { authenticate } from '../../middleware/auth';
import { checkProjectAccess } from '../../middleware/project-access';

const router = Router({ mergeParams: true });

// 입력 검증 규칙
const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('icon').optional().isString(),
  body('color').optional().isString(),
];

// /api/projects/:projectId/categories
router.get('/', authenticate, checkProjectAccess(), categoryController.getCategories);
router.post('/', authenticate, checkProjectAccess('editor'), categoryValidation, categoryController.createCategory);

export default router;

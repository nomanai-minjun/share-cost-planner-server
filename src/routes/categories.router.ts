import { Router } from 'express';
import { body } from 'express-validator';
import { categoryController } from '../controllers/category.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// 입력 검증 규칙
const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('icon').optional().isString(),
  body('color').optional().isString(),
];

// /api/categories/:categoryId
router.get('/:categoryId', authenticate, categoryController.getCategory);
router.put('/:categoryId', authenticate, categoryValidation, categoryController.updateCategory);
router.delete('/:categoryId', authenticate, categoryController.deleteCategory);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import { expenseItemController } from '../../controllers/expense-item.controller';
import { authenticate } from '../../middleware/auth';
import { checkProjectAccess } from '../../middleware/project-access';

const router = Router({ mergeParams: true });

// 입력 검증 규칙
const createExpenseItemValidation = [
  body('name').trim().notEmpty().withMessage('Item name is required'),
  body('estimated_cost').isNumeric().withMessage('Estimated cost must be a number'),
  body('category_id').optional().isString(),
  body('assigned_to').optional().isString(),
  body('due_date').optional().isISO8601().withMessage('Invalid date format'),
  body('memo').optional().isString(),
];

// /api/projects/:projectId/items
router.get('/', authenticate, checkProjectAccess(), expenseItemController.getExpenseItems);
router.post('/', authenticate, checkProjectAccess('editor'), createExpenseItemValidation, expenseItemController.createExpenseItem);

export default router;

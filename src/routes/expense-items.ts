import { Router } from 'express';
import { body } from 'express-validator';
import { expenseItemController } from '../controllers/expense-item.controller';
import { authenticate } from '../middleware/auth';
import { checkProjectAccess } from '../middleware/project-access';

const router = Router();

// 입력 검증 규칙
const createExpenseItemValidation = [
  body('name').trim().notEmpty().withMessage('Item name is required'),
  body('estimated_cost').isNumeric().withMessage('Estimated cost must be a number'),
  body('category_id').optional().isString(),
  body('assigned_to').optional().isString(),
  body('due_date').optional().isISO8601().withMessage('Invalid date format'),
  body('memo').optional().isString(),
];

const updateExpenseItemValidation = [
  body('name').optional().trim().notEmpty().withMessage('Item name cannot be empty'),
  body('estimated_cost').optional().isNumeric().withMessage('Estimated cost must be a number'),
  body('status').optional().isIn(['pending', 'in_progress', 'completed', 'over_budget']),
  body('category_id').optional().isString(),
  body('assigned_to').optional().isString(),
  body('due_date').optional().isISO8601().withMessage('Invalid date format'),
  body('memo').optional().isString(),
];

// Routes
router.get('/:id/expense-items', authenticate, checkProjectAccess(), expenseItemController.getExpenseItems);
router.post('/:id/expense-items', authenticate, checkProjectAccess('editor'), createExpenseItemValidation, expenseItemController.createExpenseItem);
router.get('/expense-items/:itemId', authenticate, expenseItemController.getExpenseItem);
router.put('/expense-items/:itemId', authenticate, updateExpenseItemValidation, expenseItemController.updateExpenseItem);
router.delete('/expense-items/:itemId', authenticate, expenseItemController.deleteExpenseItem);

export default router;

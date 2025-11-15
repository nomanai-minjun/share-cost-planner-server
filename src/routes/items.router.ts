import { Router } from 'express';
import { body } from 'express-validator';
import { expenseItemController } from '../controllers/expense-item.controller';
import { authenticate } from '../middleware/auth';
import expensesRouter from './expenses.router';

const router = Router();

// 입력 검증 규칙
const updateExpenseItemValidation = [
  body('name').optional().trim().notEmpty().withMessage('Item name cannot be empty'),
  body('estimated_cost').optional().isNumeric().withMessage('Estimated cost must be a number'),
  body('status').optional().isIn(['pending', 'in_progress', 'completed', 'over_budget']),
  body('category_id').optional().isString(),
  body('assigned_to').optional().isString(),
  body('due_date').optional().isISO8601().withMessage('Invalid date format'),
  body('memo').optional().isString(),
];

// /api/items/:itemId
router.get('/:itemId', authenticate, expenseItemController.getExpenseItem);
router.put('/:itemId', authenticate, updateExpenseItemValidation, expenseItemController.updateExpenseItem);
router.delete('/:itemId', authenticate, expenseItemController.deleteExpenseItem);

// /api/items/:itemId/expenses (서브 라우트)
router.use('/:itemId/expenses', expensesRouter);

export default router;

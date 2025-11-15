import { Router } from 'express';
import { body, param } from 'express-validator';
import { actualExpenseController } from '../controllers/actual-expense.controller';
import { authenticate } from '../middleware/auth';

const router = Router({ mergeParams: true });

// 입력 검증 규칙
const createActualExpenseValidation = [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('expense_date').isISO8601().withMessage('Invalid date format'),
  body('payment_method').optional().isIn(['card', 'cash', 'transfer', 'other']),
  body('receipt_url').optional().isURL().withMessage('Invalid URL'),
  body('memo').optional().isString(),
  body('splits').isArray({ min: 1 }).withMessage('At least one split is required'),
  body('splits.*.user_id').notEmpty().withMessage('User ID is required for split'),
  body('splits.*.amount').isNumeric().withMessage('Split amount must be a number'),
];

const updateActualExpenseValidation = [
  body('amount').optional().isNumeric().withMessage('Amount must be a number'),
  body('expense_date').optional().isISO8601().withMessage('Invalid date format'),
  body('payment_method').optional().isIn(['card', 'cash', 'transfer', 'other']),
  body('receipt_url').optional().isURL().withMessage('Invalid URL'),
  body('memo').optional().isString(),
  body('splits').optional().isArray({ min: 1 }).withMessage('At least one split is required'),
  body('splits.*.user_id').optional().notEmpty().withMessage('User ID is required for split'),
  body('splits.*.amount').optional().isNumeric().withMessage('Split amount must be a number'),
];

// /api/items/:itemId/expenses
router.get('/', authenticate, actualExpenseController.getActualExpenses);
router.post('/', authenticate, createActualExpenseValidation, actualExpenseController.createActualExpense);

// /api/expenses/:expenseId (개별 지출)
router.get('/:expenseId', authenticate, actualExpenseController.getActualExpense);
router.put('/:expenseId', authenticate, updateActualExpenseValidation, actualExpenseController.updateActualExpense);
router.delete('/:expenseId', authenticate, actualExpenseController.deleteActualExpense);

export default router;

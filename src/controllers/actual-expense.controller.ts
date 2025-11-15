import { Request, Response, NextFunction } from 'express';
import { actualExpenseService } from '../services/actual-expense.service';
import { ApiResponse, CreateActualExpenseRequest } from '../types';
import { validationResult } from 'express-validator';
import { AppError } from '../middleware/error-handler';

export class ActualExpenseController {
  async getActualExpenses(req: Request, res: Response, next: NextFunction) {
    try {
      const { itemId } = req.params;
      if (!itemId) {
        throw new AppError(400, 'BAD_REQUEST', 'Item ID is required');
      }

      const expenses = await actualExpenseService.getActualExpenses(itemId);

      const response: ApiResponse = {
        success: true,
        data: expenses,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getActualExpense(req: Request, res: Response, next: NextFunction) {
    try {
      const { expenseId } = req.params;
      if (!expenseId) {
        throw new AppError(400, 'BAD_REQUEST', 'Expense ID is required');
      }

      const expense = await actualExpenseService.getActualExpense(expenseId);

      const response: ApiResponse = {
        success: true,
        data: expense,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async createActualExpense(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const { itemId } = req.params;
      if (!itemId) {
        throw new AppError(400, 'BAD_REQUEST', 'Item ID is required');
      }

      const data: CreateActualExpenseRequest = req.body;
      const expense = await actualExpenseService.createActualExpense(itemId, req.user.id, data);

      const response: ApiResponse = {
        success: true,
        data: expense,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateActualExpense(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      const { expenseId } = req.params;
      if (!expenseId) {
        throw new AppError(400, 'BAD_REQUEST', 'Expense ID is required');
      }

      const data: Partial<CreateActualExpenseRequest> = req.body;
      const expense = await actualExpenseService.updateActualExpense(expenseId, data);

      const response: ApiResponse = {
        success: true,
        data: expense,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteActualExpense(req: Request, res: Response, next: NextFunction) {
    try {
      const { expenseId } = req.params;
      if (!expenseId) {
        throw new AppError(400, 'BAD_REQUEST', 'Expense ID is required');
      }

      await actualExpenseService.deleteActualExpense(expenseId);

      const response: ApiResponse = {
        success: true,
        data: { message: 'Actual expense deleted successfully' },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const actualExpenseController = new ActualExpenseController();

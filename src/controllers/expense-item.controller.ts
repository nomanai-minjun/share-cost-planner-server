import { Request, Response, NextFunction } from 'express';
import { expenseItemService } from '../services/expense-item.service';
import { ApiResponse, CreateExpenseItemRequest, UpdateExpenseItemRequest } from '../types';
import { validationResult } from 'express-validator';
import { AppError } from '../middleware/error-handler';

export class ExpenseItemController {
  async getExpenseItems(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const items = await expenseItemService.getExpenseItems(projectId);

      const response: ApiResponse = {
        success: true,
        data: items,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getExpenseItem(req: Request, res: Response, next: NextFunction) {
    try {
      const { itemId } = req.params;
      if (!itemId) {
        throw new AppError(400, 'BAD_REQUEST', 'Item ID is required');
      }

      const item = await expenseItemService.getExpenseItem(itemId);

      const response: ApiResponse = {
        success: true,
        data: item,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async createExpenseItem(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const data: CreateExpenseItemRequest = req.body;
      const item = await expenseItemService.createExpenseItem(projectId, data);

      const response: ApiResponse = {
        success: true,
        data: item,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateExpenseItem(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      const { itemId } = req.params;
      if (!itemId) {
        throw new AppError(400, 'BAD_REQUEST', 'Item ID is required');
      }

      const data: UpdateExpenseItemRequest = req.body;
      const item = await expenseItemService.updateExpenseItem(itemId, data);

      const response: ApiResponse = {
        success: true,
        data: item,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteExpenseItem(req: Request, res: Response, next: NextFunction) {
    try {
      const { itemId } = req.params;
      if (!itemId) {
        throw new AppError(400, 'BAD_REQUEST', 'Item ID is required');
      }

      await expenseItemService.deleteExpenseItem(itemId);

      const response: ApiResponse = {
        success: true,
        data: { message: 'Expense item deleted successfully' },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const expenseItemController = new ExpenseItemController();

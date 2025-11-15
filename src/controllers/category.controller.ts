import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/category.service';
import { ApiResponse, CreateCategoryRequest } from '../types';
import { validationResult } from 'express-validator';
import { AppError } from '../middleware/error-handler';

export class CategoryController {
  async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const categories = await categoryService.getCategories(projectId);

      const response: ApiResponse = {
        success: true,
        data: categories,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryId } = req.params;
      if (!categoryId) {
        throw new AppError(400, 'BAD_REQUEST', 'Category ID is required');
      }

      const category = await categoryService.getCategory(categoryId);

      const response: ApiResponse = {
        success: true,
        data: category,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const data: CreateCategoryRequest = req.body;
      const category = await categoryService.createCategory(projectId, req.user.id, data);

      const response: ApiResponse = {
        success: true,
        data: category,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      const { categoryId } = req.params;
      if (!categoryId) {
        throw new AppError(400, 'BAD_REQUEST', 'Category ID is required');
      }

      const data: CreateCategoryRequest = req.body;
      const category = await categoryService.updateCategory(categoryId, data);

      const response: ApiResponse = {
        success: true,
        data: category,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryId } = req.params;
      if (!categoryId) {
        throw new AppError(400, 'BAD_REQUEST', 'Category ID is required');
      }

      await categoryService.deleteCategory(categoryId);

      const response: ApiResponse = {
        success: true,
        data: { message: 'Category deleted successfully' },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async recordAdView(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const { projectId, adType } = req.body;
      await categoryService.recordAdView(projectId, req.user.id, adType);

      const response: ApiResponse = {
        success: true,
        data: { message: 'Ad view recorded successfully' },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const categoryController = new CategoryController();

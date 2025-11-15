import { Request, Response, NextFunction } from 'express';
import { statsService } from '../services/stats.service';
import { ApiResponse } from '../types';
import { AppError } from '../middleware/error-handler';

export class StatsController {
  async getProjectSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const summary = await statsService.getProjectSummary(projectId);

      const response: ApiResponse = {
        success: true,
        data: summary,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getCategoryStats(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const stats = await statsService.getCategoryStats(projectId);

      const response: ApiResponse = {
        success: true,
        data: stats,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getTimeline(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const timeline = await statsService.getTimeline(projectId);

      const response: ApiResponse = {
        success: true,
        data: timeline,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const statsController = new StatsController();

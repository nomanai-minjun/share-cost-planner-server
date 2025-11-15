import { Request, Response, NextFunction } from 'express';
import { projectService } from '../services/project.service';
import { ApiResponse, CreateProjectRequest, UpdateProjectRequest } from '../types';
import { validationResult } from 'express-validator';
import { AppError } from '../middleware/error-handler';

export class ProjectController {
  async createProject(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const data: CreateProjectRequest = req.body;
      const project = await projectService.createProject(req.user.id, data);

      const response: ApiResponse = {
        success: true,
        data: project,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getProjects(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const projects = await projectService.getProjects(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: projects,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async getProject(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }
      const project = await projectService.getProject(id);

      const response: ApiResponse = {
        success: true,
        data: project,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      const { id } = req.params;
      if (!id) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }
      const data: UpdateProjectRequest = req.body;
      const project = await projectService.updateProject(id, data);

      const response: ApiResponse = {
        success: true,
        data: project,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteProject(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }
      await projectService.deleteProject(id);

      const response: ApiResponse = {
        success: true,
        data: { message: 'Project deleted successfully' },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const projectController = new ProjectController();

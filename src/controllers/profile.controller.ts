import { Request, Response, NextFunction } from 'express';
import { profileService } from '../services/profile.service';
import { ApiResponse, CreateProfileRequest, UpdateProfileRequest } from '../types';
import { validationResult } from 'express-validator';
import { AppError } from '../middleware/error-handler';

export class ProfileController {
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const profile = await profileService.getProfile(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: profile,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async createProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const data: CreateProfileRequest = req.body;
      const profile = await profileService.createProfile(req.user.id, data);

      const response: ApiResponse = {
        success: true,
        data: profile,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const data: UpdateProfileRequest = req.body;
      const profile = await profileService.updateProfile(req.user.id, data);

      const response: ApiResponse = {
        success: true,
        data: profile,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async checkProfileComplete(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const result = await profileService.checkProfileComplete(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: result,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async uploadAvatar(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      if (!req.file) {
        throw new AppError(400, 'NO_FILE', 'No file uploaded');
      }

      const result = await profileService.uploadAvatar(req.user.id, req.file);

      const response: ApiResponse = {
        success: true,
        data: result,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();

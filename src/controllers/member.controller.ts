import { Request, Response, NextFunction } from 'express';
import { memberService } from '../services/member.service';
import { ApiResponse } from '../types';
import { validationResult } from 'express-validator';
import { AppError } from '../middleware/error-handler';

export class MemberController {
  async getMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const members = await memberService.getMembers(projectId);

      const response: ApiResponse = {
        success: true,
        data: members,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async generateInvite(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      const projectId = req.params.id || req.params.projectId;
      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      const { role } = req.body;
      const token = await memberService.generateInviteToken(projectId, role);

      const response: ApiResponse = {
        success: true,
        data: {
          token,
          inviteUrl: `${process.env.FRONTEND_URL}/invite/${token}`,
        },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async joinProject(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const { token } = req.body;
      const member = await memberService.joinWithToken(token, req.user.id);

      const response: ApiResponse = {
        success: true,
        data: member,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateMemberRole(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(400, 'VALIDATION_ERROR', errors.array()[0]?.msg || 'Validation failed');
      }

      const projectId = req.params.id || req.params.projectId;
      const { userId } = req.params;
      if (!projectId || !userId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID and User ID are required');
      }

      const { role } = req.body;
      const member = await memberService.updateMemberRole(projectId, userId, role);

      const response: ApiResponse = {
        success: true,
        data: member,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.id || req.params.projectId;
      const { userId } = req.params;
      if (!projectId || !userId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID and User ID are required');
      }

      await memberService.removeMember(projectId, userId);

      const response: ApiResponse = {
        success: true,
        data: { message: 'Member removed successfully' },
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}

export const memberController = new MemberController();

import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../services/supabase';
import { AppError } from './error-handler';
import { ProjectMember } from '../types';

export const checkProjectAccess = (requiredRole?: 'admin' | 'editor') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'User not authenticated');
      }

      const projectId = req.params.id || req.params.projectId;

      if (!projectId) {
        throw new AppError(400, 'BAD_REQUEST', 'Project ID is required');
      }

      // 프로젝트 멤버 확인
      const { data: member, error } = await supabaseAdmin
        .from('project_members')
        .select('*')
        .eq('project_id', projectId)
        .eq('user_id', req.user.id)
        .single();

      if (error || !member) {
        throw new AppError(403, 'FORBIDDEN', 'You do not have access to this project');
      }

      // 역할별 권한 확인
      if (requiredRole === 'admin' && member.role !== 'admin') {
        throw new AppError(403, 'FORBIDDEN', 'Admin access required');
      }

      if (requiredRole === 'editor' && !['admin', 'editor'].includes(member.role)) {
        throw new AppError(403, 'FORBIDDEN', 'Editor access required');
      }

      // 멤버 정보를 request에 추가
      req.projectMember = member as ProjectMember;

      next();
    } catch (error) {
      if (error instanceof AppError) {
        next(error);
      } else {
        next(new AppError(500, 'INTERNAL_SERVER_ERROR', 'Failed to check project access'));
      }
    }
  };
};

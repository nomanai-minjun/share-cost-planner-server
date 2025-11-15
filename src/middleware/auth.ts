import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../services/supabase';
import { AppError } from './error-handler';

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'UNAUTHORIZED', 'Missing or invalid authorization header');
    }

    const token = authHeader.substring(7);

    // Supabase JWT 토큰 검증
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token');
    }

    // 사용자 정보를 request에 추가
    req.user = {
      id: user.id,
      email: user.email,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication failed'));
    }
  }
};

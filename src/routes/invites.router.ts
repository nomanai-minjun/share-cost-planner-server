import { Router } from 'express';
import { body } from 'express-validator';
import { memberController } from '../controllers/member.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// 입력 검증 규칙
const joinValidation = [
  body('token').notEmpty().withMessage('Token is required'),
];

// /api/invites/join
router.post('/join', authenticate, joinValidation, memberController.joinProject);

export default router;

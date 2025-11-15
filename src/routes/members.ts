import { Router } from 'express';
import { body } from 'express-validator';
import { memberController } from '../controllers/member.controller';
import { authenticate } from '../middleware/auth';
import { checkProjectAccess } from '../middleware/project-access';

const router = Router();

// 입력 검증 규칙
const inviteValidation = [
  body('role')
    .isIn(['admin', 'editor', 'viewer'])
    .withMessage('Role must be admin, editor, or viewer'),
];

const joinValidation = [
  body('token').notEmpty().withMessage('Token is required'),
];

const updateRoleValidation = [
  body('role')
    .isIn(['admin', 'editor', 'viewer'])
    .withMessage('Role must be admin, editor, or viewer'),
];

// Routes
router.get('/:id/members', authenticate, checkProjectAccess(), memberController.getMembers);
router.post('/:id/invite', authenticate, checkProjectAccess('admin'), inviteValidation, memberController.generateInvite);
router.post('/join', authenticate, joinValidation, memberController.joinProject);
router.put('/:id/members/:userId', authenticate, checkProjectAccess('admin'), updateRoleValidation, memberController.updateMemberRole);
router.delete('/:id/members/:userId', authenticate, checkProjectAccess('admin'), memberController.removeMember);

export default router;

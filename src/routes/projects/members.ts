import { Router } from 'express';
import { body } from 'express-validator';
import { memberController } from '../../controllers/member.controller';
import { authenticate } from '../../middleware/auth';
import { checkProjectAccess } from '../../middleware/project-access';

const router = Router({ mergeParams: true });

// 입력 검증 규칙
const inviteValidation = [
  body('role')
    .isIn(['admin', 'editor', 'viewer'])
    .withMessage('Role must be admin, editor, or viewer'),
];

const updateRoleValidation = [
  body('role')
    .isIn(['admin', 'editor', 'viewer'])
    .withMessage('Role must be admin, editor, or viewer'),
];

// /api/projects/:projectId/members
router.get('/', authenticate, checkProjectAccess(), memberController.getMembers);
router.post('/invite', authenticate, checkProjectAccess('admin'), inviteValidation, memberController.generateInvite);
router.put('/:userId', authenticate, checkProjectAccess('admin'), updateRoleValidation, memberController.updateMemberRole);
router.delete('/:userId', authenticate, checkProjectAccess('admin'), memberController.removeMember);

export default router;

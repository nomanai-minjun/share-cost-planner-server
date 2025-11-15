import { Router } from 'express';
import { body } from 'express-validator';
import { projectController } from '../../controllers/project.controller';
import { authenticate } from '../../middleware/auth';
import { checkProjectAccess } from '../../middleware/project-access';
import membersRouter from './members';
import categoriesRouter from './categories';
import itemsRouter from './items';
import statsRouter from './stats';

const router = Router();

// 입력 검증 규칙
const createProjectValidation = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('template')
    .isIn(['wedding', 'travel', 'other'])
    .withMessage('Template must be wedding, travel, or other'),
  body('currency').optional().isString(),
  body('budget').optional().isNumeric().withMessage('Budget must be a number'),
];

const updateProjectValidation = [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty'),
  body('currency').optional().isString(),
  body('budget').optional().isNumeric().withMessage('Budget must be a number'),
];

// 프로젝트 CRUD
router.post('/', authenticate, createProjectValidation, projectController.createProject);
router.get('/', authenticate, projectController.getProjects);
router.get('/:id', authenticate, checkProjectAccess(), projectController.getProject);
router.put('/:id', authenticate, checkProjectAccess('admin'), updateProjectValidation, projectController.updateProject);
router.delete('/:id', authenticate, checkProjectAccess('admin'), projectController.deleteProject);

// 서브 라우트 등록
router.use('/:projectId/members', membersRouter);
router.use('/:projectId/categories', categoriesRouter);
router.use('/:projectId/items', itemsRouter);
router.use('/:projectId/stats', statsRouter);

export default router;

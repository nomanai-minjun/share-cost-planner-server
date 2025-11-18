import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import { profileController } from '../controllers/profile.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Multer 설정 (메모리 스토리지 사용)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    // 이미지 파일만 허용
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// 입력 검증 규칙
const createProfileValidation = [
  body('nickname')
    .trim()
    .notEmpty()
    .withMessage('Nickname is required')
    .isLength({ min: 2, max: 20 })
    .withMessage('Nickname must be between 2 and 20 characters'),
  body('birth_date')
    .optional()
    .isISO8601()
    .withMessage('Birth date must be a valid date'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  body('interests')
    .optional()
    .isArray()
    .withMessage('Interests must be an array'),
];

const updateProfileValidation = [
  body('nickname')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Nickname cannot be empty')
    .isLength({ min: 2, max: 20 })
    .withMessage('Nickname must be between 2 and 20 characters'),
  body('birth_date')
    .optional()
    .isISO8601()
    .withMessage('Birth date must be a valid date'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  body('interests')
    .optional()
    .isArray()
    .withMessage('Interests must be an array'),
];

// /api/profile
router.get('/', authenticate, profileController.getProfile);
router.post('/', authenticate, createProfileValidation, profileController.createProfile);
router.put('/', authenticate, updateProfileValidation, profileController.updateProfile);
router.get('/check', authenticate, profileController.checkProfileComplete);

// 아바타 업로드
router.post('/avatar', authenticate, upload.single('avatar'), profileController.uploadAvatar);

export default router;

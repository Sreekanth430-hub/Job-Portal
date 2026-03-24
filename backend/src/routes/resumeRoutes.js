import { Router } from 'express';
import multer from 'multer';
import { generateResume, getRecommendedJobs, uploadResume } from '../controllers/resumeController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';
import { validate } from '../middleware/validate.js';
import { USER_ROLES } from '../utils/constants.js';
import { generateResumeSchema, recommendedJobsParamsSchema, recommendedJobsQuerySchema } from '../validators/resumeValidator.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

router.post(
  '/upload-resume',
  authenticate,
  authorizeRoles(USER_ROLES.JOB_SEEKER),
  upload.single('resume'),
  uploadResume
);

router.get('/recommended-jobs', authenticate, validate({ query: recommendedJobsQuerySchema }), getRecommendedJobs);
router.get(
  '/recommended-jobs/:userId',
  authenticate,
  validate({ params: recommendedJobsParamsSchema, query: recommendedJobsQuerySchema }),
  getRecommendedJobs
);

router.post(
  '/generate-resume',
  authenticate,
  authorizeRoles(USER_ROLES.JOB_SEEKER),
  validate({ body: generateResumeSchema }),
  generateResume
);

export default router;

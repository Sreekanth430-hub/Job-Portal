import { Router } from 'express';
import {
  applyForJob,
  createJob,
  getHomeMeta,
  getJobById,
  getRecommendedJobs,
  listFeaturedJobs,
  listJobs,
  listSavedJobs,
  removeSavedJob,
  saveJob
} from '../controllers/jobController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';
import { validate } from '../middleware/validate.js';
import { createJobSchema, applyJobSchema, jobIdParamsSchema, jobQuerySchema } from '../validators/jobValidator.js';
import { USER_ROLES } from '../utils/constants.js';

const router = Router();

router.get('/', validate({ query: jobQuerySchema }), listJobs);
router.get('/featured', listFeaturedJobs);
router.get('/meta/home', getHomeMeta);
router.get('/recommended', authenticate, authorizeRoles(USER_ROLES.JOB_SEEKER), getRecommendedJobs);
router.get('/saved', authenticate, authorizeRoles(USER_ROLES.JOB_SEEKER), listSavedJobs);
router.get('/:jobId', validate({ params: jobIdParamsSchema }), getJobById);

router.post(
  '/',
  authenticate,
  authorizeRoles(USER_ROLES.RECRUITER),
  validate({ body: createJobSchema }),
  createJob
);

router.post(
  '/:jobId/apply',
  authenticate,
  authorizeRoles(USER_ROLES.JOB_SEEKER),
  validate({ params: jobIdParamsSchema, body: applyJobSchema }),
  applyForJob
);

router.post(
  '/:jobId/save',
  authenticate,
  authorizeRoles(USER_ROLES.JOB_SEEKER),
  validate({ params: jobIdParamsSchema }),
  saveJob
);

router.delete(
  '/:jobId/save',
  authenticate,
  authorizeRoles(USER_ROLES.JOB_SEEKER),
  validate({ params: jobIdParamsSchema }),
  removeSavedJob
);

export default router;

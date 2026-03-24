import { Router } from 'express';
import { getRecruiterJobs } from '../controllers/recruiterController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRoles } from '../middleware/authorizeRoles.js';
import { USER_ROLES } from '../utils/constants.js';

const router = Router();

router.get('/jobs', authenticate, authorizeRoles(USER_ROLES.RECRUITER), getRecruiterJobs);

export default router;

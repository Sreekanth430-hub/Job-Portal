import { applicationModel } from '../models/applicationModel.js';
import { jobModel } from '../models/jobModel.js';
import { savedJobModel } from '../models/savedJobModel.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { USER_ROLES } from '../utils/constants.js';

export const getDashboard = asyncHandler(async (req, res) => {
  // Dashboard payload is role-specific to keep frontend rendering straightforward.
  if (req.user.role === USER_ROLES.RECRUITER) {
    const [postedJobs, receivedApplications] = await Promise.all([
      jobModel.getByRecruiterId(req.user.id),
      applicationModel.getByRecruiterId(req.user.id)
    ]);

    return res.json({
      role: USER_ROLES.RECRUITER,
      postedJobs,
      receivedApplications
    });
  }

  const [applications, savedJobs] = await Promise.all([
    applicationModel.getByApplicantId(req.user.id),
    savedJobModel.getByUserId(req.user.id)
  ]);

  return res.json({
    role: USER_ROLES.JOB_SEEKER,
    applications,
    savedJobs
  });
});

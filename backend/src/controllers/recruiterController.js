import { jobModel } from '../models/jobModel.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getRecruiterJobs = asyncHandler(async (req, res) => {
  const jobs = await jobModel.getByRecruiterId(req.user.id);
  return res.json(jobs);
});

import { applicationModel } from '../models/applicationModel.js';
import { jobModel } from '../models/jobModel.js';
import { savedJobModel } from '../models/savedJobModel.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { USER_ROLES } from '../utils/constants.js';

export const createJob = asyncHandler(async (req, res) => {
  const job = await jobModel.create({
    recruiterId: req.user.id,
    ...req.body
  });

  return res.status(201).json(job);
});

export const listJobs = asyncHandler(async (req, res) => {
  const payload = await jobModel.list(req.query);
  return res.json(payload);
});

export const listFeaturedJobs = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 6;
  const jobs = await jobModel.listFeatured(limit);
  return res.json(jobs);
});

export const getHomeMeta = asyncHandler(async (_req, res) => {
  const payload = await jobModel.getHomeMeta();
  return res.json(payload);
});

export const getRecommendedJobs = asyncHandler(async (req, res) => {
  if (!req.user || req.user.role !== USER_ROLES.JOB_SEEKER) {
    throw new ApiError(403, 'Only job seekers can access recommendations', 'FORBIDDEN');
  }

  const [savedJobs, applications] = await Promise.all([
    savedJobModel.getByUserId(req.user.id),
    applicationModel.getByApplicantId(req.user.id)
  ]);

  const historyJobs = [...(savedJobs || []).map((item) => item.job), ...(applications || []).map((item) => item.job)].filter(
    Boolean
  );

  const excludedJobIds = [...new Set(historyJobs.map((job) => job.id))];
  const preferredEmploymentTypes = [...new Set(historyJobs.map((job) => job.employment_type).filter(Boolean))];
  const preferredWorkModes = [...new Set(historyJobs.map((job) => job.work_mode).filter(Boolean))];
  const preferredCategories = [...new Set(historyJobs.map((job) => job.category).filter(Boolean))];

  const jobs = await jobModel.listRecommended({
    limit: Number(req.query.limit) || 6,
    excludedJobIds,
    preferredEmploymentTypes,
    preferredWorkModes,
    preferredCategories,
    seedTitle: req.query.title || '',
    seedLocation: req.query.location || '',
    seedCompany: req.query.company || ''
  });

  return res.json(jobs);
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await jobModel.getById(req.params.jobId);

  if (!job) {
    throw new ApiError(404, 'Job not found', 'JOB_NOT_FOUND');
  }

  return res.json(job);
});

export const applyForJob = asyncHandler(async (req, res) => {
  const existingJob = await jobModel.getById(req.params.jobId);

  if (!existingJob || !existingJob.is_active) {
    throw new ApiError(404, 'Job not found or inactive', 'JOB_NOT_FOUND');
  }

  try {
    const application = await applicationModel.create({
      jobId: req.params.jobId,
      applicantId: req.user.id,
      coverLetter: req.body.coverLetter
    });

    return res.status(201).json(application);
  } catch (error) {
    if (error.code === '23505') {
      throw new ApiError(409, 'You have already applied for this job', 'DUPLICATE_APPLICATION');
    }

    throw error;
  }
});

export const saveJob = asyncHandler(async (req, res) => {
  const existingJob = await jobModel.getById(req.params.jobId);

  if (!existingJob || !existingJob.is_active) {
    throw new ApiError(404, 'Job not found or inactive', 'JOB_NOT_FOUND');
  }

  try {
    const savedJob = await savedJobModel.create({
      jobId: req.params.jobId,
      userId: req.user.id
    });

    return res.status(201).json(savedJob);
  } catch (error) {
    if (error.code === '23505') {
      throw new ApiError(409, 'Job is already saved', 'DUPLICATE_SAVED_JOB');
    }

    throw error;
  }
});

export const removeSavedJob = asyncHandler(async (req, res) => {
  await savedJobModel.remove({
    jobId: req.params.jobId,
    userId: req.user.id
  });

  return res.status(204).send();
});

export const listSavedJobs = asyncHandler(async (req, res) => {
  const [savedJobs, savedJobIds] = await Promise.all([
    savedJobModel.getByUserId(req.user.id),
    savedJobModel.getSavedJobIds(req.user.id)
  ]);

  return res.json({
    savedJobs,
    savedJobIds
  });
});

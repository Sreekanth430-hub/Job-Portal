import { env } from '../config/env.js';
import { generatedResumeModel } from '../models/generatedResumeModel.js';
import { jobModel } from '../models/jobModel.js';
import { resumeModel } from '../models/resumeModel.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateResumePdfBuffer } from '../utils/resumePdfGenerator.js';
import { parseResumeBuffer } from '../utils/resumeParser.js';
import { extractExperienceYears, extractSkillsFromResumeText, rankJobsBySkills } from '../utils/resumeSkillExtractor.js';
import { ensureStorageBucket, uploadFileAndGetPublicUrl } from '../utils/storage.js';
import { USER_ROLES } from '../utils/constants.js';

const safeFilename = (filename) =>
  filename
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const getTargetUserId = (req) => req.params.userId || req.user.id;

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Resume file is required', 'MISSING_FILE');
  }

  if (req.user.role !== USER_ROLES.JOB_SEEKER) {
    throw new ApiError(403, 'Only job seekers can upload resumes', 'FORBIDDEN');
  }

  const parsedText = await parseResumeBuffer(req.file);
  const extractedSkills = extractSkillsFromResumeText(parsedText);
  const experienceYears = extractExperienceYears(parsedText);

  await ensureStorageBucket(env.resumeBucket, true);

  const filePath = `${req.user.id}/${Date.now()}-${safeFilename(req.file.originalname || 'resume.pdf')}`;
  const resumeUrl = await uploadFileAndGetPublicUrl({
    bucketName: env.resumeBucket,
    filePath,
    fileBuffer: req.file.buffer,
    contentType: req.file.mimetype
  });

  const record = await resumeModel.create({
    userId: req.user.id,
    resumeUrl,
    extractedSkills,
    experienceYears
  });

  return res.status(201).json({
    ...record,
    message: 'Resume uploaded and parsed successfully'
  });
});

export const getRecommendedJobs = asyncHandler(async (req, res) => {
  const userId = getTargetUserId(req);
  const limit = Number(req.query.limit) || 10;

  if (req.user.role === USER_ROLES.JOB_SEEKER && userId !== req.user.id) {
    throw new ApiError(403, 'You can only view your own recommendations', 'FORBIDDEN');
  }

  const resume = await resumeModel.getLatestByUserId(userId);

  if (!resume) {
    throw new ApiError(404, 'Resume not found. Upload a resume first.', 'RESUME_NOT_FOUND');
  }

  const jobs = await jobModel.listActiveForSkillMatching(350);
  const recommendedJobs = rankJobsBySkills({
    jobs,
    extractedSkills: resume.extracted_skills,
    limit
  });

  return res.json({
    userId,
    resumeId: resume.id,
    extractedSkills: resume.extracted_skills,
    recommendedJobs
  });
});

export const generateResume = asyncHandler(async (req, res) => {
  if (req.user.role !== USER_ROLES.JOB_SEEKER) {
    throw new ApiError(403, 'Only job seekers can generate resumes', 'FORBIDDEN');
  }

  const templateName = req.body.template_name || 'modern';
  const pdfBuffer = await generateResumePdfBuffer(req.body);

  await ensureStorageBucket(env.generatedResumeBucket, true);

  const filePath = `${req.user.id}/generated-${Date.now()}.pdf`;
  const resumeUrl = await uploadFileAndGetPublicUrl({
    bucketName: env.generatedResumeBucket,
    filePath,
    fileBuffer: pdfBuffer,
    contentType: 'application/pdf'
  });

  const record = await generatedResumeModel.create({
    userId: req.user.id,
    resumeData: req.body,
    templateName,
    resumeUrl
  });

  return res.status(201).json({
    ...record,
    message: 'Resume generated successfully'
  });
});

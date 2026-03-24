import { z } from 'zod';

const normalizeArrayInput = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const optionalListSchema = z.preprocess(
  normalizeArrayInput,
  z.array(z.string().min(1).max(500)).max(100)
);

export const recommendedJobsParamsSchema = z.object({
  userId: z.string().uuid('Invalid user id').optional()
});

export const recommendedJobsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(30).default(10)
});

export const generateResumeSchema = z.object({
  full_name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(5).max(40),
  location: z.string().min(2).max(120),
  professional_summary: z.string().min(20).max(3000),
  skills: optionalListSchema,
  education: optionalListSchema,
  experience: optionalListSchema,
  projects: optionalListSchema,
  certifications: optionalListSchema,
  template_name: z.string().min(2).max(64).optional()
});

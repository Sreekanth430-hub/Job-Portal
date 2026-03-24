import { z } from 'zod';

const employmentTypeValues = ['full_time', 'part_time', 'contract', 'internship', 'temporary'];
const experienceLevelValues = ['0_1', '1_3', '3_5'];
const workModeValues = ['remote', 'hybrid', 'onsite'];
const categoryValues = [
  'frontend',
  'backend',
  'full_stack',
  'devops',
  'data_science',
  'mobile',
  'product',
  'design',
  'qa',
  'marketing'
];

const optionalNonNegativeInteger = z.preprocess(
  (value) => {
    if (value === '' || value === null || typeof value === 'undefined') {
      return undefined;
    }

    return Number(value);
  },
  z.number().int().nonnegative().optional()
);

export const jobIdParamsSchema = z.object({
  jobId: z.string().uuid('Invalid job id')
});

export const createJobSchema = z
  .object({
    title: z.string().min(2).max(120),
    company: z.string().min(2).max(120),
    companyLogoUrl: z.string().max(500).optional(),
    location: z.string().min(2).max(120),
    description: z.string().min(20).max(10000),
    employmentType: z.enum(employmentTypeValues).optional(),
    experienceLevel: z.enum(experienceLevelValues).optional(),
    workMode: z.enum(workModeValues).optional(),
    category: z.enum(categoryValues).optional(),
    tags: z.array(z.string().min(2).max(32)).max(8).optional(),
    isFeatured: z.boolean().optional(),
    salaryMin: z.number().int().nonnegative().optional(),
    salaryMax: z.number().int().nonnegative().optional()
  })
  .refine(
    (value) => {
      if (typeof value.salaryMin === 'number' && typeof value.salaryMax === 'number') {
        return value.salaryMin <= value.salaryMax;
      }
      return true;
    },
    {
      message: 'salaryMin cannot be greater than salaryMax',
      path: ['salaryMin']
    }
  );

export const jobQuerySchema = z
  .object({
    title: z.string().max(120).optional(),
    location: z.string().max(120).optional(),
    company: z.string().max(120).optional(),
    employmentType: z.enum(employmentTypeValues).optional(),
    experienceLevel: z.enum(experienceLevelValues).optional(),
    workMode: z.enum(workModeValues).optional(),
    category: z.enum(categoryValues).optional(),
    salaryMin: optionalNonNegativeInteger,
    salaryMax: optionalNonNegativeInteger,
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(30).default(9)
  })
  .refine(
    (value) => {
      if (typeof value.salaryMin === 'number' && typeof value.salaryMax === 'number') {
        return value.salaryMin <= value.salaryMax;
      }

      return true;
    },
    {
      message: 'salaryMin cannot be greater than salaryMax',
      path: ['salaryMin']
    }
  );

export const applyJobSchema = z.object({
  coverLetter: z.string().max(5000).optional()
});

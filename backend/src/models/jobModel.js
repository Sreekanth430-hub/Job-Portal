import { supabaseDbClient } from '../config/supabase.js';

const JOB_LIST_SELECT = `
  id,
  title,
  company,
  company_logo_url,
  location,
  employment_type,
  experience_level,
  work_mode,
  category,
  tags,
  is_featured,
  salary_min,
  salary_max,
  is_active,
  created_at,
  recruiter:users!jobs_recruiter_id_fkey(id, full_name)
`;

const JOB_DETAILS_SELECT = `
  id,
  title,
  company,
  company_logo_url,
  location,
  description,
  employment_type,
  experience_level,
  work_mode,
  category,
  tags,
  is_featured,
  salary_min,
  salary_max,
  recruiter_id,
  is_active,
  created_at,
  recruiter:users!jobs_recruiter_id_fkey(id, full_name, email)
`;

const CATEGORY_LABELS = {
  frontend: 'Frontend',
  backend: 'Backend',
  full_stack: 'Full Stack',
  devops: 'DevOps',
  data_science: 'Data Science',
  mobile: 'Mobile',
  product: 'Product',
  design: 'Design',
  qa: 'QA',
  marketing: 'Marketing'
};

const normalizeTag = (value) => value.trim().toLowerCase().replace(/\s+/g, '_');

const deriveDefaultTags = ({ employmentType, workMode, isFeatured }) => {
  const tags = [];

  if (employmentType) {
    tags.push(employmentType);
  }

  if (workMode) {
    tags.push(workMode);
  }

  if (isFeatured) {
    tags.push('urgent');
  }

  return tags;
};

const unique = (values) => [...new Set(values.filter(Boolean))];

const scoreJob = ({ job, preferences, searchSeed }) => {
  let score = job.is_featured ? 1 : 0;

  if (preferences.categories.includes(job.category)) {
    score += 4;
  }

  if (preferences.employmentTypes.includes(job.employment_type)) {
    score += 3;
  }

  if (preferences.workModes.includes(job.work_mode)) {
    score += 2;
  }

  if (searchSeed.titleTokens.length > 0) {
    const normalizedTitle = (job.title || '').toLowerCase();
    score += searchSeed.titleTokens.filter((token) => normalizedTitle.includes(token)).length * 2;
  }

  if (searchSeed.location && (job.location || '').toLowerCase().includes(searchSeed.location)) {
    score += 1;
  }

  if (searchSeed.company && (job.company || '').toLowerCase().includes(searchSeed.company)) {
    score += 2;
  }

  return score;
};

const getTotalPages = (total, limit) => {
  if (!total) {
    return 0;
  }

  return Math.ceil(total / limit);
};

export const jobModel = {
  async create({
    recruiterId,
    title,
    company,
    companyLogoUrl,
    location,
    description,
    employmentType,
    experienceLevel,
    workMode,
    category,
    tags,
    isFeatured,
    salaryMin,
    salaryMax
  }) {
    const normalizedTags = unique((tags || []).map(normalizeTag));
    const defaultTags = deriveDefaultTags({ employmentType, workMode, isFeatured });

    const { data, error } = await supabaseDbClient
      .from('jobs')
      .insert({
        recruiter_id: recruiterId,
        title,
        company,
        company_logo_url: companyLogoUrl || null,
        location,
        description,
        employment_type: employmentType || null,
        experience_level: experienceLevel || null,
        work_mode: workMode || null,
        category: category || null,
        tags: unique([...normalizedTags, ...defaultTags]),
        is_featured: Boolean(isFeatured),
        salary_min: salaryMin ?? null,
        salary_max: salaryMax ?? null
      })
      .select(JOB_DETAILS_SELECT)
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async list({
    title,
    location,
    company,
    employmentType,
    experienceLevel,
    workMode,
    category,
    salaryMin,
    salaryMax,
    page = 1,
    limit = 9
  }) {
    const currentPage = Math.max(Number(page) || 1, 1);
    const currentLimit = Math.max(Number(limit) || 9, 1);
    const start = (currentPage - 1) * currentLimit;
    const end = start + currentLimit - 1;

    let query = supabaseDbClient
      .from('jobs')
      .select(JOB_LIST_SELECT, { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (title) {
      query = query.ilike('title', `%${title}%`);
    }

    if (location) {
      query = query.ilike('location', `%${location}%`);
    }

    if (company) {
      query = query.ilike('company', `%${company}%`);
    }

    if (employmentType) {
      query = query.eq('employment_type', employmentType);
    }

    if (experienceLevel) {
      query = query.eq('experience_level', experienceLevel);
    }

    if (workMode) {
      query = query.eq('work_mode', workMode);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (typeof salaryMin === 'number') {
      query = query.gte('salary_max', salaryMin);
    }

    if (typeof salaryMax === 'number') {
      query = query.lte('salary_min', salaryMax);
    }

    const { data, error, count } = await query.range(start, end);

    if (error) {
      throw error;
    }

    const total = count || 0;
    const totalPages = getTotalPages(total, currentLimit);

    return {
      data: data || [],
      pagination: {
        page: currentPage,
        limit: currentLimit,
        total,
        totalPages,
        hasNextPage: totalPages > 0 && currentPage < totalPages,
        hasPrevPage: currentPage > 1
      }
    };
  },

  async listFeatured(limit = 6) {
    const targetLimit = Math.max(Number(limit) || 6, 1);

    const { data, error } = await supabaseDbClient
      .from('jobs')
      .select(JOB_LIST_SELECT)
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(targetLimit);

    if (error) {
      throw error;
    }

    if ((data || []).length >= targetLimit) {
      return data;
    }

    const fallback = await supabaseDbClient
      .from('jobs')
      .select(JOB_LIST_SELECT)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(targetLimit);

    if (fallback.error) {
      throw fallback.error;
    }

    return fallback.data || [];
  },

  async getHomeMeta() {
    const [jobsCountResponse, usersCountResponse, companiesResponse, categoriesResponse] = await Promise.all([
      supabaseDbClient.from('jobs').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabaseDbClient.from('users').select('id', { count: 'exact', head: true }),
      supabaseDbClient
        .from('jobs')
        .select('company, company_logo_url')
        .eq('is_active', true),
      supabaseDbClient
        .from('jobs')
        .select('category')
        .eq('is_active', true)
    ]);

    if (jobsCountResponse.error) {
      throw jobsCountResponse.error;
    }

    if (usersCountResponse.error) {
      throw usersCountResponse.error;
    }

    if (companiesResponse.error) {
      throw companiesResponse.error;
    }

    if (categoriesResponse.error) {
      throw categoriesResponse.error;
    }

    const companiesMap = new Map();

    for (const row of companiesResponse.data || []) {
      const key = row.company?.trim();

      if (!key) {
        continue;
      }

      const current = companiesMap.get(key) || {
        name: key,
        logoUrl: row.company_logo_url || null,
        openRoles: 0
      };

      current.openRoles += 1;

      if (!current.logoUrl && row.company_logo_url) {
        current.logoUrl = row.company_logo_url;
      }

      companiesMap.set(key, current);
    }

    const topCompanies = [...companiesMap.values()]
      .sort((a, b) => b.openRoles - a.openRoles || a.name.localeCompare(b.name))
      .slice(0, 6);

    const categoriesMap = new Map();

    for (const row of categoriesResponse.data || []) {
      if (!row.category) {
        continue;
      }

      categoriesMap.set(row.category, (categoriesMap.get(row.category) || 0) + 1);
    }

    const categories = [...categoriesMap.entries()]
      .map(([slug, openRoles]) => ({
        slug,
        label: CATEGORY_LABELS[slug] || slug,
        openRoles
      }))
      .sort((a, b) => b.openRoles - a.openRoles || a.label.localeCompare(b.label));

    return {
      stats: {
        totalJobs: jobsCountResponse.count || 0,
        totalCompanies: companiesMap.size,
        totalUsers: usersCountResponse.count || 0
      },
      topCompanies,
      categories
    };
  },

  async listRecommended({
    limit = 6,
    excludedJobIds = [],
    preferredEmploymentTypes = [],
    preferredWorkModes = [],
    preferredCategories = [],
    seedTitle = '',
    seedLocation = '',
    seedCompany = ''
  }) {
    const maxItems = Math.max(Number(limit) || 6, 1);
    const excludedSet = new Set(excludedJobIds);

    const { data, error } = await supabaseDbClient
      .from('jobs')
      .select(JOB_LIST_SELECT)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(120);

    if (error) {
      throw error;
    }

    const preferences = {
      employmentTypes: unique(preferredEmploymentTypes),
      workModes: unique(preferredWorkModes),
      categories: unique(preferredCategories)
    };

    const searchSeed = {
      titleTokens: (seedTitle || '')
        .toLowerCase()
        .split(/\s+/)
        .map((item) => item.trim())
        .filter((item) => item.length >= 2),
      location: (seedLocation || '').trim().toLowerCase(),
      company: (seedCompany || '').trim().toLowerCase()
    };

    const ranked = (data || [])
      .filter((job) => !excludedSet.has(job.id))
      .map((job) => ({
        job,
        score: scoreJob({ job, preferences, searchSeed })
      }))
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        return new Date(b.job.created_at).getTime() - new Date(a.job.created_at).getTime();
      })
      .slice(0, maxItems)
      .map((item) => item.job);

    return ranked;
  },

  async listActiveForSkillMatching(limit = 250) {
    const max = Math.max(Number(limit) || 250, 1);
    const { data, error } = await supabaseDbClient
      .from('jobs')
      .select(JOB_LIST_SELECT)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(max);

    if (error) {
      throw error;
    }

    return data || [];
  },

  async getById(jobId) {
    const { data, error } = await supabaseDbClient
      .from('jobs')
      .select(JOB_DETAILS_SELECT)
      .eq('id', jobId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  },

  async getByRecruiterId(recruiterId) {
    const { data, error } = await supabaseDbClient
      .from('jobs')
      .select(
        `
          id,
          title,
          company,
          company_logo_url,
          location,
          employment_type,
          experience_level,
          work_mode,
          category,
          tags,
          is_featured,
          salary_min,
          salary_max,
          is_active,
          created_at
        `
      )
      .eq('recruiter_id', recruiterId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  }
};

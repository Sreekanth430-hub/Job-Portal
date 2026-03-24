const employmentTypeLabels = {
  full_time: 'Full-Time',
  part_time: 'Part-Time',
  contract: 'Contract',
  internship: 'Internship',
  temporary: 'Temporary'
};

const experienceLevelLabels = {
  '0_1': '0-1 years',
  '1_3': '1-3 years',
  '3_5': '3-5 years'
};

const workModeLabels = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'Onsite'
};

const categoryLabels = {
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

const tagLabels = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'Onsite',
  full_time: 'Full-Time',
  part_time: 'Part-Time',
  contract: 'Contract',
  internship: 'Internship',
  temporary: 'Temporary',
  urgent: 'Urgent'
};

const toTitleCase = (value) =>
  value
    .split(' ')
    .filter(Boolean)
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .join(' ');

export const jobTypeFilterOptions = [
  { value: '', label: 'All Job Types' },
  { value: 'full_time', label: 'Full-Time' },
  { value: 'part_time', label: 'Part-Time' },
  { value: 'internship', label: 'Internship' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' }
];

export const experienceFilterOptions = [
  { value: '', label: 'All Experience Levels' },
  { value: '0_1', label: '0-1 years' },
  { value: '1_3', label: '1-3 years' },
  { value: '3_5', label: '3-5 years' }
];

export const workModeFilterOptions = [
  { value: '', label: 'Any Work Mode' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'Onsite' }
];

export const salaryFilterOptions = [
  { value: '', label: 'Any Salary' },
  { value: '30000', label: '$30k+' },
  { value: '50000', label: '$50k+' },
  { value: '80000', label: '$80k+' },
  { value: '100000', label: '$100k+' },
  { value: '140000', label: '$140k+' }
];

export function formatEmploymentType(value) {
  if (!value) {
    return 'Flexible';
  }

  return employmentTypeLabels[value] || toTitleCase(value.replace(/_/g, ' '));
}

export function formatExperienceLevel(value) {
  if (!value) {
    return 'Open Experience';
  }

  return experienceLevelLabels[value] || toTitleCase(value.replace(/_/g, ' '));
}

export function formatWorkMode(value) {
  if (!value) {
    return 'Any Mode';
  }

  return workModeLabels[value] || toTitleCase(value.replace(/_/g, ' '));
}

export function formatCategory(value) {
  if (!value) {
    return 'General';
  }

  return categoryLabels[value] || toTitleCase(value.replace(/_/g, ' '));
}

export function formatTag(value) {
  if (!value) {
    return '';
  }

  return tagLabels[value] || toTitleCase(value.replace(/_/g, ' '));
}

export function formatSalary(min, max) {
  if (min == null && max == null) {
    return 'Not disclosed';
  }

  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  if (min != null && max != null) {
    return `${formatter.format(min)} - ${formatter.format(max)}`;
  }

  return min != null ? `From ${formatter.format(min)}` : `Up to ${formatter.format(max)}`;
}

export function formatPostedTime(createdAt) {
  const timestamp = new Date(createdAt).getTime();

  if (!Number.isFinite(timestamp)) {
    return 'Posted recently';
  }

  const now = Date.now();
  const diffMs = Math.max(now - timestamp, 0);

  const minutes = Math.floor(diffMs / (1000 * 60));
  if (minutes < 60) {
    const value = Math.max(minutes, 1);
    return `Posted ${value} minute${value === 1 ? '' : 's'} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `Posted ${hours} hour${hours === 1 ? '' : 's'} ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `Posted ${days} day${days === 1 ? '' : 's'} ago`;
  }

  const weeks = Math.floor(days / 7);
  if (weeks < 5) {
    return `Posted ${weeks} week${weeks === 1 ? '' : 's'} ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return `Posted ${months} month${months === 1 ? '' : 's'} ago`;
  }

  const years = Math.floor(days / 365);
  return `Posted ${years} year${years === 1 ? '' : 's'} ago`;
}

export function buildJobTags(job) {
  const tags = new Set();

  if (Array.isArray(job.tags)) {
    for (const tag of job.tags) {
      if (tag) {
        tags.add(tag);
      }
    }
  }

  if (job.work_mode) {
    tags.add(job.work_mode);
  }

  if (job.employment_type) {
    tags.add(job.employment_type);
  }

  if (job.is_featured) {
    tags.add('urgent');
  }

  return [...tags].map((tag) => ({
    value: tag,
    label: formatTag(tag)
  }));
}

export function getCompanyInitials(name) {
  if (!name) {
    return 'JV';
  }

  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return 'JV';
  }

  return parts.map((item) => item.charAt(0).toUpperCase()).join('');
}

const SKILL_PATTERNS = [
  { skill: 'javascript', pattern: /\bjavascript\b/i },
  { skill: 'typescript', pattern: /\btypescript\b/i },
  { skill: 'react', pattern: /\breact(?:\.js)?\b/i },
  { skill: 'nextjs', pattern: /\bnext(?:\.js)?\b/i },
  { skill: 'nodejs', pattern: /\bnode(?:\.js)?\b/i },
  { skill: 'express', pattern: /\bexpress(?:\.js)?\b/i },
  { skill: 'mongodb', pattern: /\bmongo(?:db)?\b/i },
  { skill: 'postgresql', pattern: /\bpostgres(?:ql)?\b/i },
  { skill: 'mysql', pattern: /\bmysql\b/i },
  { skill: 'supabase', pattern: /\bsupabase\b/i },
  { skill: 'firebase', pattern: /\bfirebase\b/i },
  { skill: 'python', pattern: /\bpython\b/i },
  { skill: 'java', pattern: /\bjava\b/i },
  { skill: 'springboot', pattern: /\bspring\s*boot\b/i },
  { skill: 'golang', pattern: /\bgo(?:lang)?\b/i },
  { skill: 'csharp', pattern: /\bc#|csharp\b/i },
  { skill: 'cpp', pattern: /\bc\+\+|cpp\b/i },
  { skill: 'aws', pattern: /\baws|amazon web services\b/i },
  { skill: 'azure', pattern: /\bazure\b/i },
  { skill: 'gcp', pattern: /\bgcp|google cloud\b/i },
  { skill: 'docker', pattern: /\bdocker\b/i },
  { skill: 'kubernetes', pattern: /\bkubernetes|k8s\b/i },
  { skill: 'terraform', pattern: /\bterraform\b/i },
  { skill: 'graphql', pattern: /\bgraphql\b/i },
  { skill: 'rest', pattern: /\brest(?:ful)?\b/i },
  { skill: 'redux', pattern: /\bredux\b/i },
  { skill: 'tailwind', pattern: /\btailwind\b/i },
  { skill: 'html', pattern: /\bhtml5?|html\b/i },
  { skill: 'css', pattern: /\bcss3?|css\b/i },
  { skill: 'devops', pattern: /\bdevops\b/i },
  { skill: 'machine_learning', pattern: /\bmachine learning|ml\b/i },
  { skill: 'data_science', pattern: /\bdata science\b/i },
  { skill: 'pandas', pattern: /\bpandas\b/i },
  { skill: 'numpy', pattern: /\bnumpy\b/i },
  { skill: 'figma', pattern: /\bfigma\b/i },
  { skill: 'marketing', pattern: /\bmarketing\b/i },
  { skill: 'seo', pattern: /\bseo|search engine optimization\b/i },
  { skill: 'jest', pattern: /\bjest\b/i },
  { skill: 'cypress', pattern: /\bcypress\b/i },
  { skill: 'selenium', pattern: /\bselenium\b/i },
  { skill: 'git', pattern: /\bgit\b/i }
];

const EXPERIENCE_PATTERNS = [
  /(\d{1,2})\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience/gi,
  /experience\s*[:\-]?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)/gi,
  /(\d{1,2})\s*\+?\s*(?:years?|yrs?)/gi
];

const normalizeToken = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '');

export const canonicalizeSkill = (value) => normalizeToken(value || '');

export function extractSkillsFromResumeText(text) {
  const source = text || '';
  const found = new Set();

  for (const entry of SKILL_PATTERNS) {
    if (entry.pattern.test(source)) {
      found.add(entry.skill);
    }
  }

  return [...found].sort((a, b) => a.localeCompare(b));
}

export function extractExperienceYears(text) {
  const source = text || '';
  let maxYears = null;

  for (const pattern of EXPERIENCE_PATTERNS) {
    const matches = source.matchAll(pattern);

    for (const match of matches) {
      const value = Number(match[1]);
      if (Number.isFinite(value)) {
        maxYears = maxYears == null ? value : Math.max(maxYears, value);
      }
    }
  }

  return maxYears;
}

export function rankJobsBySkills({ jobs, extractedSkills, limit = 10 }) {
  const skillSet = new Set((extractedSkills || []).map(canonicalizeSkill).filter(Boolean));

  if (skillSet.size === 0) {
    return [];
  }

  const ranked = (jobs || [])
    .map((job) => {
      const tags = Array.isArray(job.tags) ? job.tags : [];
      const matchedSkills = tags.filter((tag) => skillSet.has(canonicalizeSkill(tag)));

      return {
        ...job,
        match_score: matchedSkills.length,
        matched_skills: matchedSkills
      };
    })
    .filter((job) => job.match_score > 0)
    .sort((a, b) => {
      if (b.match_score !== a.match_score) {
        return b.match_score - a.match_score;
      }

      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return ranked.slice(0, Math.max(Number(limit) || 10, 1));
}

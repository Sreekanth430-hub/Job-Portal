import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import careerHeroIllustration from '../assets/career-hero-illustration.svg';
import chatFlowIllustration from '../assets/chat-flow-illustration.svg';
import recruitingInsightsIllustration from '../assets/recruiting-insights-illustration.svg';
import { CompanyCard } from '../components/CompanyCard.jsx';
import { JobCard } from '../components/JobCard.jsx';
import { JobCardSkeleton } from '../components/JobCardSkeleton.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { SearchFilters } from '../components/SearchFilters.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../services/api.js';
import { jobsService } from '../services/jobsService.js';
import { formatCategory } from '../utils/jobs.js';

const SEARCH_HISTORY_KEY = 'jobvista_recent_searches';
const JOBS_PER_PAGE = 6;

const initialFilters = {
  title: '',
  location: '',
  company: '',
  employmentType: '',
  experienceLevel: '',
  salaryMin: '',
  salaryMax: '',
  workMode: '',
  category: ''
};

const defaultMeta = {
  stats: {
    totalJobs: 0,
    totalCompanies: 0,
    totalUsers: 0
  },
  topCompanies: [],
  categories: []
};

const categoryIcons = {
  frontend: '</>',
  backend: 'API',
  full_stack: 'FS',
  devops: 'OPS',
  data_science: 'DS',
  mobile: 'APP',
  product: 'PM',
  design: 'UX',
  qa: 'QA',
  marketing: 'MKT'
};

const testimonials = [
  {
    id: 1,
    quote: 'I found a remote frontend role within ten days. The filters made the search much faster.',
    author: 'Arjun Menon',
    role: 'Frontend Developer',
    company: 'PixelForge Labs',
    rating: 5
  },
  {
    id: 2,
    quote: 'JobVista recommendations matched my profile surprisingly well and saved me hours every week.',
    author: 'Nisha Rao',
    role: 'Data Analyst',
    company: 'Northbeam Analytics',
    rating: 5
  },
  {
    id: 3,
    quote: 'The quality of listings is better than most portals. I now use this as my primary source.',
    author: 'Karthik Pillai',
    role: 'Backend Engineer',
    company: 'CloudNest Systems',
    rating: 4
  }
];

const isTruthyFilter = (value) => value !== '' && value !== null && typeof value !== 'undefined';

const hasActiveFilters = (filters) => Object.values(filters).some(isTruthyFilter);

const toApiFilters = (filters) =>
  Object.fromEntries(Object.entries(filters).filter(([, value]) => isTruthyFilter(value)));

const readSearchHistory = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_error) {
    return [];
  }
};

const persistSearch = (filters) => {
  if (!hasActiveFilters(filters) || typeof window === 'undefined') {
    return;
  }

  const cleaned = toApiFilters(filters);
  const signature = JSON.stringify(cleaned);
  const history = readSearchHistory();
  const deduped = history.filter((item) => JSON.stringify(item) !== signature);
  const nextHistory = [cleaned, ...deduped].slice(0, 6);
  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(nextHistory));
};

const getLatestSearchSeed = () => readSearchHistory()[0] || {};

const getInitials = (value) => {
  if (!value) {
    return 'JU';
  }

  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((item) => item.charAt(0).toUpperCase())
    .join('');
};

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(0);
  const [started, setStarted] = useState(false);
  const numberRef = useRef(null);

  useEffect(() => {
    if (!numberRef.current || typeof IntersectionObserver === 'undefined') {
      setStarted(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(numberRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!started) {
      return undefined;
    }

    const target = Math.max(Number(value) || 0, 0);
    const duration = 900;
    let frame = 0;
    let startTime = 0;

    const tick = (timestamp) => {
      if (!startTime) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setDisplayValue(Math.round(target * eased));

      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [started, value]);

  return <span ref={numberRef}>{displayValue.toLocaleString()}</span>;
}

export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const canSaveJobs = isAuthenticated && user?.role === 'job_seeker';

  const [searchForm, setSearchForm] = useState(initialFilters);
  const [activeFilters, setActiveFilters] = useState(initialFilters);
  const [latestSearchSeed, setLatestSearchSeed] = useState(getLatestSearchSeed);
  const [selectedCategory, setSelectedCategory] = useState('');

  const searchPanelRef = useRef(null);
  const jobsSectionRef = useRef(null);

  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: JOBS_PER_PAGE,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [page, setPage] = useState(1);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState('');

  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState('');

  const [homeMeta, setHomeMeta] = useState(defaultMeta);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [metaError, setMetaError] = useState('');

  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  const [savedJobIds, setSavedJobIds] = useState([]);
  const [savingJobIds, setSavingJobIds] = useState([]);
  const [actionError, setActionError] = useState('');

  const savedJobIdSet = useMemo(() => new Set(savedJobIds), [savedJobIds]);
  const hasFilters = useMemo(() => hasActiveFilters(activeFilters), [activeFilters]);

  const statsCards = useMemo(
    () => [
      {
        key: 'total-jobs',
        icon: 'JB',
        label: 'Active Jobs',
        value: homeMeta.stats.totalJobs
      },
      {
        key: 'total-companies',
        icon: 'CO',
        label: 'Hiring Companies',
        value: homeMeta.stats.totalCompanies
      },
      {
        key: 'total-users',
        icon: 'US',
        label: 'Registered Users',
        value: homeMeta.stats.totalUsers
      },
      {
        key: 'total-categories',
        icon: 'CT',
        label: 'Categories',
        value: homeMeta.categories.length
      }
    ],
    [homeMeta.categories.length, homeMeta.stats.totalCompanies, homeMeta.stats.totalJobs, homeMeta.stats.totalUsers]
  );

  const postJobCtaPath =
    isAuthenticated && user?.role === 'recruiter' ? '/post-job' : isAuthenticated ? '/dashboard' : '/register';

  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveFilters(searchForm);
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchForm]);

  useEffect(() => {
    let cancelled = false;

    const fetchJobs = async () => {
      setLoadingJobs(true);
      setJobsError('');

      try {
        const response = await jobsService.getJobs({
          ...toApiFilters(activeFilters),
          page,
          limit: JOBS_PER_PAGE
        });

        if (cancelled) {
          return;
        }

        setJobs(response?.data || []);
        setPagination(
          response?.pagination || {
            page,
            limit: JOBS_PER_PAGE,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false
          }
        );
      } catch (fetchError) {
        if (!cancelled) {
          setJobsError(getErrorMessage(fetchError));
          setJobs([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingJobs(false);
        }
      }
    };

    fetchJobs();

    return () => {
      cancelled = true;
    };
  }, [activeFilters, page]);

  useEffect(() => {
    let cancelled = false;

    const fetchLandingMeta = async () => {
      setLoadingFeatured(true);
      setFeaturedError('');
      setLoadingMeta(true);
      setMetaError('');

      const [featuredResponse, metaResponse] = await Promise.allSettled([
        jobsService.getFeaturedJobs(3),
        jobsService.getHomeMeta()
      ]);

      if (cancelled) {
        return;
      }

      if (featuredResponse.status === 'fulfilled') {
        setFeaturedJobs(featuredResponse.value || []);
      } else {
        setFeaturedError(getErrorMessage(featuredResponse.reason));
      }

      if (metaResponse.status === 'fulfilled') {
        setHomeMeta(metaResponse.value || defaultMeta);
      } else {
        setMetaError(getErrorMessage(metaResponse.reason));
      }

      setLoadingFeatured(false);
      setLoadingMeta(false);
    };

    fetchLandingMeta();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!canSaveJobs) {
      setSavedJobIds([]);
      return;
    }

    let cancelled = false;

    const fetchSavedJobs = async () => {
      try {
        const payload = await jobsService.getSavedJobs();
        if (!cancelled) {
          setSavedJobIds(payload.savedJobIds || []);
        }
      } catch (_error) {
        if (!cancelled) {
          setSavedJobIds([]);
        }
      }
    };

    fetchSavedJobs();

    return () => {
      cancelled = true;
    };
  }, [canSaveJobs]);

  useEffect(() => {
    if (!canSaveJobs) {
      setRecommendedJobs([]);
      return;
    }

    let cancelled = false;

    const fetchRecommendedJobs = async () => {
      setLoadingRecommendations(true);

      try {
        const payload = await jobsService.getRecommendedJobs({
          limit: 4,
          ...latestSearchSeed
        });

        if (!cancelled) {
          setRecommendedJobs(payload || []);
        }
      } catch (_error) {
        if (!cancelled) {
          setRecommendedJobs([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingRecommendations(false);
        }
      }
    };

    fetchRecommendedJobs();

    return () => {
      cancelled = true;
    };
  }, [canSaveJobs, latestSearchSeed, savedJobIds]);

  const handleFieldChange = (field, value) => {
    setSearchForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setActiveFilters(searchForm);
    setSelectedCategory(searchForm.category || '');
    setPage(1);
    persistSearch(searchForm);
    setLatestSearchSeed(getLatestSearchSeed());
  };

  const handleReset = () => {
    setSearchForm(initialFilters);
    setActiveFilters(initialFilters);
    setSelectedCategory('');
    setPage(1);
    setActionError('');
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages || nextPage === page) {
      return;
    }

    setPage(nextPage);
  };

  const handleToggleSave = async (job) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user?.role !== 'job_seeker') {
      setActionError('Only job seekers can save jobs.');
      return;
    }

    if (savingJobIds.includes(job.id)) {
      return;
    }

    setActionError('');
    setSavingJobIds((prev) => [...prev, job.id]);

    try {
      if (savedJobIdSet.has(job.id)) {
        await jobsService.removeSaved(job.id);
        setSavedJobIds((prev) => prev.filter((item) => item !== job.id));
      } else {
        await jobsService.save(job.id);
        setSavedJobIds((prev) => [...new Set([...prev, job.id])]);
      }
    } catch (saveError) {
      setActionError(getErrorMessage(saveError));
    } finally {
      setSavingJobIds((prev) => prev.filter((item) => item !== job.id));
    }
  };

  const handleExploreJobs = () => {
    if (searchPanelRef.current) {
      searchPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategoryClick = (slug) => {
    const nextCategory = selectedCategory === slug ? '' : slug;

    setSelectedCategory(nextCategory);
    setSearchForm((prev) => ({
      ...prev,
      category: nextCategory
    }));
    setActiveFilters((prev) => ({
      ...prev,
      category: nextCategory
    }));
    setPage(1);

    if (jobsSectionRef.current) {
      jobsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="landing-stack">
      <div className="hero hero-split">
        <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-three" aria-hidden="true" />

        <div className="hero-content">
          <div className="hero-copy">
            <p className="eyebrow">JobVista Career Platform</p>
            <h1>
              Find your next role on
              <span className="hero-highlight"> a modern hiring platform</span>
            </h1>
            <p>
              Search by title, company, experience level, and salary range. Save openings, discover top employers, and
              apply with confidence.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-secondary hero-btn" onClick={handleExploreJobs}>
                Explore Jobs
              </button>
              <Link to={postJobCtaPath} className="btn btn-primary hero-btn">
                Post a Job
              </Link>
            </div>
          </div>

          <div className="hero-side">
            <figure className="hero-visual-card">
              <img
                src={careerHeroIllustration}
                alt="Illustration of a modern job search dashboard with analytics, job cards, and application progress."
                className="hero-visual-image"
              />
              <figcaption className="hero-visual-caption">
                <span className="hero-visual-pill">Live job signals</span>
                <span className="hero-visual-pill">Smarter matches</span>
                <span className="hero-visual-pill">Faster follow-ups</span>
              </figcaption>
            </figure>

            <div className="hero-metrics" aria-label="Key JobVista metrics">
              {statsCards.map((metric, index) => (
                <article
                  key={metric.key}
                  className="metric-card floating-metric"
                  style={{ '--float-delay': `${index * 0.7}s` }}
                >
                  <p className="metric-icon" aria-hidden="true">
                    {metric.icon}
                  </p>
                  <h3>
                    <AnimatedNumber value={metric.value} />
                  </h3>
                  <p>{metric.label}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div ref={searchPanelRef} className="search-panel-floating">
        <SearchFilters
          filters={searchForm}
          onFieldChange={handleFieldChange}
          onSubmit={handleSearchSubmit}
          onReset={handleReset}
          loading={loadingJobs}
        />
      </div>

      {actionError && <p className="error-text">{actionError}</p>}

      <section className="section-block" ref={jobsSectionRef} id="jobs-section">
        <div className="section-head">
          <h2>Latest Opportunities</h2>
          <p className="result-caption">
            Showing {pagination.total} jobs found{hasFilters ? ' for selected filters' : ''}.
          </p>
        </div>

        {loadingJobs && (
          <div className="jobs-grid">
            {Array.from({ length: JOBS_PER_PAGE }).map((_, index) => (
              <JobCardSkeleton key={`jobs-skeleton-${index + 1}`} />
            ))}
          </div>
        )}

        {!loadingJobs && jobsError && <p className="error-text">{jobsError}</p>}

        {!loadingJobs && !jobsError && jobs.length === 0 && (
          <div className="panel empty-state">
            <h3>No jobs found</h3>
            <p>Try changing your filters or resetting your search.</p>
          </div>
        )}

        {!loadingJobs && !jobsError && jobs.length > 0 && (
          <>
            <div className="jobs-grid">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  showSaveAction
                  isSaved={savedJobIdSet.has(job.id)}
                  saveLoading={savingJobIds.includes(job.id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>

            <Pagination page={page} totalPages={pagination.totalPages} onPageChange={handlePageChange} />
          </>
        )}
      </section>

      <section className="section-block">
        <div className="section-head">
          <h2>Featured Jobs</h2>
          <p className="muted">Handpicked roles from companies actively hiring this week.</p>
        </div>

        {loadingFeatured && (
          <div className="jobs-grid">
            {Array.from({ length: 3 }).map((_, index) => (
              <JobCardSkeleton key={`featured-skeleton-${index + 1}`} />
            ))}
          </div>
        )}

        {!loadingFeatured && featuredError && <p className="error-text">{featuredError}</p>}

        {!loadingFeatured && !featuredError && featuredJobs.length > 0 && (
          <div className="jobs-grid">
            {featuredJobs.map((job) => (
              <JobCard
                key={`featured-${job.id}`}
                job={job}
                showSaveAction
                isSaved={savedJobIdSet.has(job.id)}
                saveLoading={savingJobIds.includes(job.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </section>

      <section className="visual-story-grid" aria-label="Platform highlights">
        <article className="panel visual-story-card">
          <div className="visual-story-copy">
            <p className="visual-story-eyebrow">Hiring Insights</p>
            <h2>See the market in a more visual way</h2>
            <p className="muted">
              Track featured roles, top companies, and platform activity from a landing page that feels more alive.
            </p>
          </div>
          <img
            src={recruitingInsightsIllustration}
            alt="Illustration showing hiring analytics, cards, and open role insights."
            className="visual-story-image"
          />
        </article>

        <article className="panel visual-story-card visual-story-card-alt">
          <div className="visual-story-copy">
            <p className="visual-story-eyebrow">Messaging Flow</p>
            <h2>Keep recruiter conversations moving</h2>
            <p className="muted">
              Built-in chat, follow-ups, and application progress are easier to notice when the UI has supporting imagery.
            </p>
          </div>
          <img
            src={chatFlowIllustration}
            alt="Illustration of chat bubbles, candidate cards, and recruiter collaboration."
            className="visual-story-image"
          />
        </article>
      </section>

      {canSaveJobs && (
        <section className="section-block">
          <div className="section-head">
            <h2>Recommended For You</h2>
            <p className="muted">Based on your profile activity and previous search intent.</p>
          </div>

          {loadingRecommendations && (
            <div className="jobs-grid">
              {Array.from({ length: 4 }).map((_, index) => (
                <JobCardSkeleton key={`recommended-skeleton-${index + 1}`} />
              ))}
            </div>
          )}

          {!loadingRecommendations && recommendedJobs.length === 0 && (
            <p className="muted">Save or apply to a few jobs to unlock tailored recommendations.</p>
          )}

          {!loadingRecommendations && recommendedJobs.length > 0 && (
            <div className="jobs-grid">
              {recommendedJobs.map((job) => (
                <JobCard
                  key={`recommended-${job.id}`}
                  job={job}
                  showSaveAction
                  isSaved={savedJobIdSet.has(job.id)}
                  saveLoading={savingJobIds.includes(job.id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="section-block">
        <div className="section-head">
          <h2>Top Companies Hiring</h2>
          <p className="muted">Explore employers with the highest number of open opportunities.</p>
        </div>

        {loadingMeta && (
          <div className="companies-grid" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <article key={`company-skeleton-${index + 1}`} className="company-card skeleton-card">
                <span className="skeleton skeleton-logo" />
                <div>
                  <span className="skeleton skeleton-line medium" />
                  <span className="skeleton skeleton-line short" />
                </div>
              </article>
            ))}
          </div>
        )}

        {!loadingMeta && metaError && <p className="error-text">{metaError}</p>}

        {!loadingMeta && !metaError && homeMeta.topCompanies.length > 0 && (
          <div className="companies-grid">
            {homeMeta.topCompanies.map((company) => (
              <CompanyCard key={company.name} company={company} />
            ))}
          </div>
        )}

        {!loadingMeta && !metaError && homeMeta.topCompanies.length === 0 && (
          <p className="muted">No company insights available yet.</p>
        )}
      </section>

      <section className="section-block">
        <div className="section-head">
          <h2>Job Categories</h2>
          <p className="muted">Track demand across engineering and product roles.</p>
        </div>

        {loadingMeta && (
          <div className="categories-grid" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <article key={`category-skeleton-${index + 1}`} className="category-card skeleton-card">
                <span className="skeleton skeleton-pill" />
                <span className="skeleton skeleton-line short" />
                <span className="skeleton skeleton-line medium" />
              </article>
            ))}
          </div>
        )}

        {!loadingMeta && homeMeta.categories.length === 0 ? (
          <p className="muted">Categories will appear as new jobs are posted.</p>
        ) : (
          !loadingMeta && (
            <div className="categories-grid">
              {homeMeta.categories.map((category) => {
                const active = selectedCategory === category.slug;
                return (
                  <button
                    key={category.slug}
                    type="button"
                    className={active ? 'category-card category-action active' : 'category-card category-action'}
                    onClick={() => handleCategoryClick(category.slug)}
                    aria-pressed={active}
                  >
                    <div className="category-card-head">
                      <span className="category-icon" aria-hidden="true">
                        {categoryIcons[category.slug] || 'CAT'}
                      </span>
                      <span className="category-arrow" aria-hidden="true">
                        {'->'}
                      </span>
                    </div>
                    <h3>{formatCategory(category.slug)}</h3>
                    <p>
                      {category.openRoles} open role{category.openRoles === 1 ? '' : 's'}
                    </p>
                  </button>
                );
              })}
            </div>
          )
        )}
      </section>

      <section className="section-block">
        <div className="section-head">
          <h2>Platform Statistics</h2>
          <p className="muted">Live activity indicators from the JobVista marketplace.</p>
        </div>

        {loadingMeta ? (
          <div className="stats-grid" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, index) => (
              <article key={`stat-skeleton-${index + 1}`} className="stat-card skeleton-card">
                <span className="skeleton skeleton-pill" />
                <span className="skeleton skeleton-line medium" />
                <span className="skeleton skeleton-line short" />
              </article>
            ))}
          </div>
        ) : (
          <div className="stats-grid">
            {statsCards.map((item) => (
              <article key={`stats-${item.key}`} className="stat-card">
                <span className="stat-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <h3>
                  <AnimatedNumber value={item.value} />
                </h3>
                <p>{item.label}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section-block">
        <div className="section-head">
          <h2>What Job Seekers Say</h2>
          <p className="muted">Feedback from candidates who used JobVista to discover new opportunities.</p>
        </div>
        <div className="testimonials-grid">
          {testimonials.map((item) => (
            <article key={item.id} className="testimonial-card">
              <header className="testimonial-head">
                <div className="testimonial-avatar" aria-hidden="true">
                  {getInitials(item.author)}
                </div>
                <div>
                  <p className="testimonial-author">{item.author}</p>
                  <p className="muted">{item.role}</p>
                </div>
              </header>
              <p className="testimonial-company">{item.company}</p>
              <div className="testimonial-rating" aria-label={`${item.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, index) => (
                  <span key={`${item.id}-rating-${index + 1}`} className={index < item.rating ? 'rating-star filled' : 'rating-star'}>
                    ★
                  </span>
                ))}
              </div>
              <p className="testimonial-quote">
                <span className="quote-mark" aria-hidden="true">
                  "
                </span>
                {item.quote}
              </p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

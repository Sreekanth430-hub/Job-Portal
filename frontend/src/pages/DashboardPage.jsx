import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { JobCard } from '../components/JobCard.jsx';
import { RecommendedJobs } from '../components/RecommendedJobs.jsx';
import { ResumeUpload } from '../components/ResumeUpload.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../services/api.js';
import { dashboardService } from '../services/dashboardService.js';
import { jobsService } from '../services/jobsService.js';
import { messagingService } from '../services/messagingService.js';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resumeRefreshKey, setResumeRefreshKey] = useState(0);
  const [overview, setOverview] = useState({
    recommendedJobs: 0,
    unreadMessages: 0
  });

  useEffect(() => {
    let cancelled = false;

    const fetchDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await dashboardService.getDashboard();

        if (cancelled) {
          return;
        }

        setData(response);

        if (response.role === 'job_seeker') {
          const [recommendedResult, conversationsResult] = await Promise.allSettled([
            jobsService.getRecommendedJobs({ limit: 8 }),
            messagingService.getConversations()
          ]);

          if (cancelled) {
            return;
          }

          const recommendedJobs = recommendedResult.status === 'fulfilled' ? (recommendedResult.value || []).length : 0;
          const unreadMessages =
            conversationsResult.status === 'fulfilled'
              ? (conversationsResult.value || []).reduce((total, item) => total + Number(item.unread_count || 0), 0)
              : 0;

          setOverview({
            recommendedJobs,
            unreadMessages
          });
        } else {
          setOverview({
            recommendedJobs: 0,
            unreadMessages: 0
          });
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(getErrorMessage(fetchError));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <section className="dashboard-stack">
        <div className="dashboard-grid dashboard-overview" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <article key={`dashboard-skeleton-${index + 1}`} className="panel skeleton-card dashboard-card dashboard-card-skeleton">
              <span className="skeleton skeleton-pill" />
              <span className="skeleton skeleton-line medium" />
              <span className="skeleton skeleton-line short" />
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!data) {
    return <p className="error-text">Dashboard data unavailable.</p>;
  }

  if (data.role === 'recruiter') {
    const postedJobs = data.postedJobs || [];
    const receivedApplications = data.receivedApplications || [];
    const recruiterCards = [
      { label: 'Posted Jobs', count: postedJobs.length, icon: 'PJ' },
      { label: 'Applications', count: receivedApplications.length, icon: 'AP' },
      { label: 'Open Listings', count: postedJobs.filter((job) => job.is_active !== false).length, icon: 'OL' },
      { label: 'Messages', count: 0, icon: 'MS' }
    ];

    return (
      <section className="dashboard-stack">
        <article id="profile" className="panel dashboard-profile">
          <h2>Recruiter Profile</h2>
          <p className="muted">
            {user?.fullName || 'Recruiter'} ({user?.email || 'No email'}) - Track listings and candidate pipeline.
          </p>
        </article>

        <div className="dashboard-grid dashboard-overview">
          {recruiterCards.map((item) => (
            <article key={item.label} className="panel dashboard-card">
              <span className="dashboard-card-icon" aria-hidden="true">
                {item.icon}
              </span>
              <h3>{item.count}</h3>
              <p>{item.label}</p>
            </article>
          ))}
        </div>

        <article className="panel" id="recruiter-posted-jobs">
          <h2>Your posted jobs</h2>
          <p className="muted">Track all opportunities you have published.</p>

          {postedJobs.length === 0 ? (
            <div className="empty-state">
              <h3>No jobs posted yet</h3>
              <p>Create your first listing from the Post Job page.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {postedJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </article>

        <article className="panel" id="applications">
          <h2>Received applications</h2>
          <p className="muted">Review candidates who applied to your jobs.</p>

          {receivedApplications.length === 0 ? (
            <p className="muted">No applications received yet.</p>
          ) : (
            <ul className="list">
              {receivedApplications.map((item) => (
                <li key={item.id}>
                  <strong>{item.applicant?.full_name || 'Candidate'}</strong> ({item.applicant?.email || 'N/A'})
                  <span className="muted">
                    Applied for {item.job?.title} at {item.job?.company}
                  </span>
                  <span className="muted">Status: {item.status.replace('_', ' ')}</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    );
  }

  const jobSeekerCards = [
    { label: 'Applied Jobs', count: data.applications.length, icon: 'AJ', to: '/dashboard#applications' },
    { label: 'Saved Jobs', count: data.savedJobs.length, icon: 'SJ', to: '/dashboard#saved-jobs' },
    { label: 'Recommended Jobs', count: overview.recommendedJobs, icon: 'RJ', to: '/dashboard#recommended-jobs' },
    { label: 'Messages', count: overview.unreadMessages, icon: 'MS', to: '/messages' }
  ];

  return (
    <section className="dashboard-stack">
      <article id="profile" className="panel dashboard-profile">
        <h2>Profile Snapshot</h2>
        <p className="muted">
          {user?.fullName || 'Job seeker'} ({user?.email || 'No email'}) - Keep your resume updated for stronger matches.
        </p>
      </article>

      <div className="dashboard-grid dashboard-overview">
        {jobSeekerCards.map((item) => (
          <article key={item.label} className="panel dashboard-card">
            <span className="dashboard-card-icon" aria-hidden="true">
              {item.icon}
            </span>
            <h3>{item.count}</h3>
            <p>{item.label}</p>
            <Link to={item.to} className="dashboard-card-link">
              Open
            </Link>
          </article>
        ))}
      </div>

      <div className="dashboard-grid">
        <article className="panel" id="applications">
          <h2>Applications</h2>
          {data.applications.length === 0 ? (
            <p className="muted">No applications submitted yet.</p>
          ) : (
            <ul className="list">
              {data.applications.map((item) => (
                <li key={item.id}>
                  <strong>{item.job?.title}</strong> at {item.job?.company}
                  <span className="muted">Status: {item.status.replace('_', ' ')}</span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="panel" id="saved-jobs">
          <h2>Saved Jobs</h2>
          {data.savedJobs.length === 0 ? (
            <p className="muted">No saved jobs yet.</p>
          ) : (
            <ul className="list">
              {data.savedJobs.map((item) => (
                <li key={item.id}>
                  <strong>{item.job?.title}</strong> at {item.job?.company}
                  <span className="muted">{item.job?.location}</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      <ResumeUpload onUploaded={() => setResumeRefreshKey((prev) => prev + 1)} />

      <article className="panel">
        <h2>Need a new resume?</h2>
        <p className="muted">Use the Resume Generator to create a polished PDF version instantly.</p>
        <Link to="/resume-generator" className="btn btn-secondary">
          Open Resume Generator
        </Link>
      </article>

      <div id="recommended-jobs">
        <RecommendedJobs refreshKey={resumeRefreshKey} />
      </div>
    </section>
  );
}

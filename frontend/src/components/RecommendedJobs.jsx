import { useEffect, useState } from 'react';
import { JobCard } from './JobCard.jsx';
import { getErrorMessage } from '../services/api.js';
import { resumeService } from '../services/resumeService.js';

export function RecommendedJobs({ refreshKey = 0 }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchRecommended = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await resumeService.getRecommendedJobs({ limit: 8 });
        if (!cancelled) {
          setData(response);
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(getErrorMessage(fetchError));
          setData(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchRecommended();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <article className="panel recommended-panel">
      <h2>Recommended Jobs for You</h2>
      <p className="muted">Ranked from your latest resume skills against job tags.</p>

      {loading && (
        <div className="recommended-grid" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <article key={`recommended-loading-${index + 1}`} className="job-card skeleton-card">
              <div className="job-card-head">
                <span className="skeleton skeleton-logo" />
                <div className="job-card-head-copy">
                  <span className="skeleton skeleton-line short" />
                  <span className="skeleton skeleton-line medium" />
                </div>
              </div>
              <span className="skeleton skeleton-line" />
              <div className="job-tags">
                <span className="skeleton skeleton-pill" />
                <span className="skeleton skeleton-pill" />
              </div>
            </article>
          ))}
        </div>
      )}
      {!loading && error && <p className="error-text">{error}</p>}

      {!loading && !error && data?.recommendedJobs?.length === 0 && (
        <p className="muted">No matches found yet. Upload a resume with skills to get recommendations.</p>
      )}

      {!loading && !error && data?.recommendedJobs?.length > 0 && (
        <div className="recommended-grid">
          {data.recommendedJobs.map((job) => (
            <div key={job.id} className="recommended-item">
              <JobCard job={job} />
              <div className="recommended-meta">
                <span className="chip">Match score: {job.match_score}</span>
                <div className="chip-wrap">
                  {(job.matched_skills || []).map((skill) => (
                    <span key={`${job.id}-${skill}`} className="chip muted-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

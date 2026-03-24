import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../services/api.js';
import { jobsService } from '../services/jobsService.js';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import {
  buildJobTags,
  formatEmploymentType,
  formatExperienceLevel,
  formatPostedTime,
  formatSalary,
  formatWorkMode
} from '../utils/jobs.js';

export function JobDetailsPage() {
  const { jobId } = useParams();
  const { isAuthenticated, user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [coverLetter, setCoverLetter] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await jobsService.getJob(jobId);
        setJob(data);
      } catch (fetchError) {
        setError(getErrorMessage(fetchError));
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  const handleApply = async (event) => {
    event.preventDefault();
    setApplyLoading(true);
    setActionError('');
    setActionMessage('');

    try {
      await jobsService.apply(jobId, { coverLetter });
      setActionMessage('Application submitted successfully.');
      setCoverLetter('');
    } catch (applyError) {
      setActionError(getErrorMessage(applyError));
    } finally {
      setApplyLoading(false);
    }
  };

  const handleSave = async () => {
    setSaveLoading(true);
    setActionError('');
    setActionMessage('');

    try {
      await jobsService.save(jobId);
      setActionMessage('Job saved to your dashboard.');
    } catch (saveError) {
      setActionError(getErrorMessage(saveError));
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading job details..." />;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!job) {
    return <p className="error-text">Job not found.</p>;
  }

  const tags = buildJobTags(job);

  return (
    <section className="details-grid">
      <article className="panel">
        <h1>{job.title}</h1>
        <p className="job-company">{job.company}</p>

        <div className="job-meta detail-meta">
          <span>{job.location}</span>
          <span>{formatWorkMode(job.work_mode)}</span>
          <span>{formatExperienceLevel(job.experience_level)}</span>
          <span>{formatEmploymentType(job.employment_type)}</span>
          <span>{formatSalary(job.salary_min, job.salary_max)}</span>
          <span>{formatPostedTime(job.created_at)}</span>
          <span>
            Recruiter: {job.recruiter?.full_name || 'N/A'} ({job.recruiter?.email || 'Unavailable'})
          </span>
        </div>

        {tags.length > 0 && (
          <div className="job-tags detail-meta">
            {tags.map((tag) => (
              <span key={`${job.id}-${tag.value}`} className="job-tag">
                {tag.label}
              </span>
            ))}
          </div>
        )}

        <p className="job-description">{job.description}</p>
      </article>

      <aside className="panel action-panel">
        {!isAuthenticated && (
          <p>
            Please <Link to="/login">login</Link> to apply or save this job.
          </p>
        )}

        {isAuthenticated && user?.role === 'recruiter' && (
          <p className="muted">Recruiters can post and manage jobs from their dashboard.</p>
        )}

        {isAuthenticated && user?.role === 'job_seeker' && (
          <>
            <button className="btn btn-secondary" type="button" onClick={handleSave} disabled={saveLoading}>
              {saveLoading ? 'Saving...' : 'Save Job'}
            </button>

            <form className="apply-form" onSubmit={handleApply}>
              <label>
                Cover Letter (optional)
                <textarea
                  rows={6}
                  value={coverLetter}
                  onChange={(event) => setCoverLetter(event.target.value)}
                  placeholder="Tell the recruiter why you are a strong fit."
                />
              </label>

              <button className="btn btn-primary" type="submit" disabled={applyLoading}>
                {applyLoading ? 'Submitting...' : 'Apply Now'}
              </button>
            </form>
          </>
        )}

        {actionError && <p className="error-text">{actionError}</p>}
        {actionMessage && <p className="success-text">{actionMessage}</p>}
      </aside>
    </section>
  );
}

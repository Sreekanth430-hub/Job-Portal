import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  buildJobTags,
  formatExperienceLevel,
  formatPostedTime,
  formatSalary,
  formatWorkMode,
  getCompanyInitials
} from '../utils/jobs.js';

export function JobCard({
  job,
  showSaveAction = false,
  isSaved = false,
  saveLoading = false,
  disableSave = false,
  onToggleSave
}) {
  const tags = buildJobTags(job).slice(0, 4);
  const [bookmarkPulse, setBookmarkPulse] = useState(false);

  useEffect(() => {
    if (!isSaved) {
      return undefined;
    }

    setBookmarkPulse(true);
    const timer = setTimeout(() => {
      setBookmarkPulse(false);
    }, 380);

    return () => clearTimeout(timer);
  }, [isSaved]);

  const handleSaveClick = () => {
    if (onToggleSave) {
      onToggleSave(job);
    }
  };

  return (
    <article className="job-card saas-job-card linkedin-job-card">
      <header className="job-card-head linkedin-job-card-head">
        <div className="company-logo-wrap company-logo-highlight job-logo-highlight linkedin-job-avatar">
          {job.company_logo_url ? (
            <img src={job.company_logo_url} alt={`${job.company} logo`} className="company-logo" loading="lazy" />
          ) : (
            <span className="company-initials">{getCompanyInitials(job.company)}</span>
          )}
        </div>

        <div className="job-card-head-copy">
          <h3 className="linkedin-job-title">{job.title}</h3>
          <p className="job-company linkedin-job-company">{job.company}</p>
          <p className="linkedin-job-subcopy">{job.location || 'Location available on request'}</p>
        </div>

        <span className="job-posted-time linkedin-job-time">{formatPostedTime(job.created_at)}</span>
      </header>

      <div className="job-meta linkedin-job-meta">
        <span className="job-meta-item linkedin-job-meta-item">{job.location || 'Location TBD'}</span>
        <span className="job-meta-item linkedin-job-meta-item">{formatSalary(job.salary_min, job.salary_max)}</span>
        <span className="job-meta-item linkedin-job-meta-item">{formatExperienceLevel(job.experience_level)}</span>
        <span className="job-meta-item linkedin-job-meta-item">{formatWorkMode(job.work_mode)}</span>
      </div>

      {tags.length > 0 && (
        <div className="job-tags linkedin-skill-tags">
          {tags.map((tag, index) => (
            <span key={`${job.id}-${tag.value}`} className="job-tag linkedin-skill-tag" style={{ '--tag-index': index }}>
              {tag.label}
            </span>
          ))}
        </div>
      )}

      <div className="job-card-actions linkedin-job-actions">
        <Link to={`/jobs/${job.id}`} className="btn btn-primary apply-btn">
          Apply Now
        </Link>
        <Link to={`/jobs/${job.id}`} className="btn btn-secondary">
          View Details
        </Link>

        {showSaveAction && (
          <button
            type="button"
            className={`${isSaved ? 'btn btn-bookmark saved' : 'btn btn-bookmark'}${bookmarkPulse ? ' bookmark-pulse' : ''} bookmark-btn`}
            onClick={handleSaveClick}
            disabled={saveLoading || disableSave}
            aria-label={isSaved ? 'Remove saved job' : 'Save job'}
          >
            <span className="bookmark-icon linkedin-save-icon" aria-hidden="true">
              {isSaved ? 'SV' : 'BM'}
            </span>
            <span>{saveLoading ? 'Saving...' : isSaved ? 'Saved' : 'Save Job'}</span>
          </button>
        )}
      </div>
    </article>
  );
}

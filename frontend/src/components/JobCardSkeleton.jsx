export function JobCardSkeleton() {
  return (
    <article className="job-card skeleton-card" aria-hidden="true">
      <div className="job-card-head">
        <span className="skeleton skeleton-logo" />
        <div className="job-card-head-copy">
          <span className="skeleton skeleton-line short" />
          <span className="skeleton skeleton-line" />
        </div>
      </div>
      <span className="skeleton skeleton-line" />
      <span className="skeleton skeleton-line medium" />
      <div className="job-tags">
        <span className="skeleton skeleton-pill" />
        <span className="skeleton skeleton-pill" />
        <span className="skeleton skeleton-pill" />
      </div>
      <span className="skeleton skeleton-line medium" />
    </article>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  const maxVisible = 5;
  let start = Math.max(1, page - 2);
  let end = Math.min(totalPages, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  const pages = [];

  for (let current = start; current <= end; current += 1) {
    pages.push(current);
  }

  return (
    <nav className="pagination" aria-label="Job results pagination">
      <button type="button" className="btn btn-ghost" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        Previous
      </button>

      <div className="pagination-pages">
        {pages.map((value) => (
          <button
            key={value}
            type="button"
            className={value === page ? 'page-btn active' : 'page-btn'}
            onClick={() => onPageChange(value)}
            aria-current={value === page ? 'page' : undefined}
          >
            {value}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
      >
        Next
      </button>
    </nav>
  );
}

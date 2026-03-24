import { getCompanyInitials } from '../utils/jobs.js';

export function CompanyCard({ company }) {
  return (
    <article className="company-card">
      <div className="company-logo-wrap company-logo-highlight">
        {company.logoUrl ? (
          <img src={company.logoUrl} alt={`${company.name} logo`} className="company-logo" loading="lazy" />
        ) : (
          <span className="company-initials">{getCompanyInitials(company.name)}</span>
        )}
      </div>
      <div className="company-card-copy">
        <h3>{company.name}</h3>
        <p className="muted">{company.openRoles} open role{company.openRoles === 1 ? '' : 's'}</p>
        <span className="company-pill">Actively Hiring</span>
      </div>
    </article>
  );
}

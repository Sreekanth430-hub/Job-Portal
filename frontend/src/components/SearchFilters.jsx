import {
  experienceFilterOptions,
  jobTypeFilterOptions,
  salaryFilterOptions,
  workModeFilterOptions
} from '../utils/jobs.js';

function FieldIcon({ path }) {
  return (
    <span className="input-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d={path} />
      </svg>
    </span>
  );
}

export function SearchFilters({ filters, onFieldChange, onSubmit, onReset, loading }) {
  const setField = (field) => (event) => {
    onFieldChange(field, event.target.value);
  };

  const briefcasePath = 'M10 3h4a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v2H3V9a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2Zm0 4h4V5h-4v2Zm11 6v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6h7v2h4v-2h7Z';
  const locationPath = 'M12 2a7 7 0 0 0-7 7c0 5.01 7 13 7 13s7-7.99 7-13a7 7 0 0 0-7-7Zm0 10a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z';
  const officePath = 'M4 3h11a2 2 0 0 1 2 2v14h3v2H2v-2h2V5a2 2 0 0 1 2-2Zm3 4v2h2V7H7Zm0 4v2h2v-2H7Zm4-4v2h2V7h-2Zm0 4v2h2v-2h-2Z';
  const filterPath = 'M3 5h18v2l-7 6v5l-4 2v-7L3 7V5Z';
  const chartPath = 'M4 19h16v2H2V3h2v16Zm4-2H6v-6h2v6Zm5 0h-2V7h2v10Zm5 0h-2v-9h2v9Z';
  const globePath = 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.93 9h-3.06a15.7 15.7 0 0 0-1.2-5.02A8.03 8.03 0 0 1 18.93 11ZM12 4c1.06 1.3 1.87 3.31 2.1 7H9.9c.23-3.69 1.04-5.7 2.1-7ZM4.07 13h3.06c.18 1.84.6 3.54 1.2 5.02A8.03 8.03 0 0 1 4.07 13Zm0-2a8.03 8.03 0 0 1 4.26-5.02A15.7 15.7 0 0 0 7.13 11H4.07Zm7.93 9c-1.06-1.3-1.87-3.31-2.1-7h4.2c-.23 3.69-1.04 5.7-2.1 7Zm2.67-1.98c.6-1.48 1.02-3.18 1.2-5.02h3.06a8.03 8.03 0 0 1-4.26 5.02Z';
  const moneyPath = 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm9 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6-6h2v2H6V9Zm10 0h2v2h-2V9Zm-10 4h2v2H6v-2Zm10 0h2v2h-2v-2Z';
  const maxPath = 'M4 5h16v2H4V5Zm0 6h10v2H4v-2Zm0 6h16v2H4v-2Zm14.3-8.3L21 11.4 19.6 13l-1.3-1.3V17h-2v-5.3L15 13l-1.4-1.6 2.7-2.7Z';

  return (
    <form className="panel search-panel" onSubmit={onSubmit}>
      <div className="search-panel-head">
        <p className="search-panel-kicker">Smart Job Search</p>
        <h2>Find the right opportunity faster</h2>
      </div>

      <div className="search-grid">
        <label>
          Job Title
          <div className="input-with-icon">
            <FieldIcon path={briefcasePath} />
            <input
              type="text"
              value={filters.title}
              onChange={setField('title')}
              placeholder="Frontend Developer"
              className="search-control"
            />
          </div>
        </label>

        <label>
          Location
          <div className="input-with-icon">
            <FieldIcon path={locationPath} />
            <input
              type="text"
              value={filters.location}
              onChange={setField('location')}
              placeholder="Remote or City"
              className="search-control"
            />
          </div>
        </label>

        <label>
          Company
          <div className="input-with-icon">
            <FieldIcon path={officePath} />
            <input
              type="text"
              value={filters.company}
              onChange={setField('company')}
              placeholder="JobVista Labs"
              className="search-control"
            />
          </div>
        </label>

        <label>
          Job Type
          <div className="input-with-icon">
            <FieldIcon path={filterPath} />
            <select value={filters.employmentType} onChange={setField('employmentType')} className="search-control">
              {jobTypeFilterOptions.map((option) => (
                <option key={option.value || 'all-types'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </label>

        <label>
          Experience Level
          <div className="input-with-icon">
            <FieldIcon path={chartPath} />
            <select value={filters.experienceLevel} onChange={setField('experienceLevel')} className="search-control">
              {experienceFilterOptions.map((option) => (
                <option key={option.value || 'all-exp'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </label>

        <label>
          Work Mode
          <div className="input-with-icon">
            <FieldIcon path={globePath} />
            <select value={filters.workMode} onChange={setField('workMode')} className="search-control">
              {workModeFilterOptions.map((option) => (
                <option key={option.value || 'all-mode'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </label>

        <label className="salary-range-field">
          Salary Range
          <div className="salary-range-inputs">
            <div className="input-with-icon">
              <FieldIcon path={moneyPath} />
              <select value={filters.salaryMin} onChange={setField('salaryMin')} className="search-control">
                {salaryFilterOptions.map((option) => (
                  <option key={option.value || 'min-any'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-with-icon">
              <FieldIcon path={maxPath} />
              <input
                type="number"
                min="0"
                value={filters.salaryMax}
                onChange={setField('salaryMax')}
                placeholder="Max salary"
                className="search-control"
              />
            </div>
          </div>
        </label>
      </div>

      <div className="search-actions">
        <button className="btn btn-primary search-cta-btn" type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search Jobs'}
        </button>
        <button className="btn btn-ghost search-reset-btn" type="button" onClick={onReset} disabled={loading}>
          Reset Filters
        </button>
      </div>
    </form>
  );
}

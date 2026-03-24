import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../services/api.js';
import { jobsService } from '../services/jobsService.js';

const initialForm = {
  title: '',
  company: '',
  companyLogoUrl: '',
  location: '',
  description: '',
  employmentType: 'full_time',
  experienceLevel: '1_3',
  workMode: 'remote',
  category: 'frontend',
  tags: '',
  isFeatured: false,
  salaryMin: '',
  salaryMax: ''
};

export function PostJobPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...form,
        tags: form.tags
          ? form.tags
              .split(',')
              .map((item) => item.trim().toLowerCase().replace(/\s+/g, '_'))
              .filter(Boolean)
          : undefined,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined
      };

      const job = await jobsService.createJob(payload);
      navigate(`/jobs/${job.id}`);
    } catch (createError) {
      setError(getErrorMessage(createError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel form-panel">
      <h1>Post a new job</h1>
      <p className="muted">Reach qualified candidates with a structured listing.</p>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Job Title
          <input
            type="text"
            required
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          />
        </label>

        <label>
          Company
          <input
            type="text"
            required
            value={form.company}
            onChange={(event) => setForm((prev) => ({ ...prev, company: event.target.value }))}
          />
        </label>

        <label>
          Company Logo URL
          <input
            type="url"
            value={form.companyLogoUrl}
            onChange={(event) => setForm((prev) => ({ ...prev, companyLogoUrl: event.target.value }))}
            placeholder="https://logo.clearbit.com/company.com"
          />
        </label>

        <label>
          Location
          <input
            type="text"
            required
            value={form.location}
            onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
          />
        </label>

        <label>
          Employment Type
          <select
            value={form.employmentType}
            onChange={(event) => setForm((prev) => ({ ...prev, employmentType: event.target.value }))}
          >
            <option value="full_time">Full Time</option>
            <option value="part_time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
            <option value="temporary">Temporary</option>
          </select>
        </label>

        <label>
          Experience Level
          <select
            value={form.experienceLevel}
            onChange={(event) => setForm((prev) => ({ ...prev, experienceLevel: event.target.value }))}
          >
            <option value="0_1">0-1 years</option>
            <option value="1_3">1-3 years</option>
            <option value="3_5">3-5 years</option>
          </select>
        </label>

        <label>
          Work Mode
          <select
            value={form.workMode}
            onChange={(event) => setForm((prev) => ({ ...prev, workMode: event.target.value }))}
          >
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">Onsite</option>
          </select>
        </label>

        <label>
          Category
          <select value={form.category} onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}>
            <option value="frontend">Frontend</option>
            <option value="backend">Backend</option>
            <option value="full_stack">Full Stack</option>
            <option value="devops">DevOps</option>
            <option value="data_science">Data Science</option>
            <option value="mobile">Mobile</option>
            <option value="product">Product</option>
            <option value="design">Design</option>
            <option value="qa">QA</option>
            <option value="marketing">Marketing</option>
          </select>
        </label>

        <label>
          Minimum Salary
          <input
            type="number"
            min="0"
            value={form.salaryMin}
            onChange={(event) => setForm((prev) => ({ ...prev, salaryMin: event.target.value }))}
          />
        </label>

        <label>
          Maximum Salary
          <input
            type="number"
            min="0"
            value={form.salaryMax}
            onChange={(event) => setForm((prev) => ({ ...prev, salaryMax: event.target.value }))}
          />
        </label>

        <label className="full-width">
          Tags (comma separated)
          <input
            type="text"
            value={form.tags}
            onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
            placeholder="remote, urgent, full_time"
          />
        </label>

        <label className="full-width">
          Description
          <textarea
            rows={8}
            required
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          />
        </label>

        {error && <p className="error-text full-width">{error}</p>}

        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(event) => setForm((prev) => ({ ...prev, isFeatured: event.target.checked }))}
          />
          Mark as featured / urgent hiring
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Publishing...' : 'Publish Job'}
        </button>
      </form>
    </section>
  );
}

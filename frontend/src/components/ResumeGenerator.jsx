import { useMemo, useState } from 'react';
import { getErrorMessage } from '../services/api.js';
import { resumeService } from '../services/resumeService.js';
import { ResumePreview } from './ResumePreview.jsx';

const initialForm = {
  full_name: '',
  email: '',
  phone: '',
  location: '',
  professional_summary: '',
  skills: '',
  education: '',
  experience: '',
  projects: '',
  certifications: '',
  template_name: 'modern'
};

const parseLines = (value) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

const resumeSteps = [
  { id: 1, label: 'Profile' },
  { id: 2, label: 'Skills & Education' },
  { id: 3, label: 'Experience' },
  { id: 4, label: 'Preview & Export' }
];

export function ResumeGenerator() {
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const previewData = useMemo(
    () => ({
      ...form,
      skills: parseLines(form.skills),
      education: parseLines(form.education),
      experience: parseLines(form.experience),
      projects: parseLines(form.projects),
      certifications: parseLines(form.certifications)
    }),
    [form]
  );

  const updateField = (field) => (event) => {
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...form,
        skills: parseLines(form.skills),
        education: parseLines(form.education),
        experience: parseLines(form.experience),
        projects: parseLines(form.projects),
        certifications: parseLines(form.certifications)
      };

      const response = await resumeService.generateResume(payload);
      setResult(response);
    } catch (generateError) {
      setError(getErrorMessage(generateError));
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = ((step - 1) / (resumeSteps.length - 1)) * 100;

  const renderStepContent = () => {
    if (step === 1) {
      return (
        <div key="resume-step-1" className="form-grid resume-step-body">
          <label>
            Full Name
            <input value={form.full_name} onChange={updateField('full_name')} placeholder="Alex Johnson" />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={updateField('email')} placeholder="alex@example.com" />
          </label>
          <label>
            Phone
            <input value={form.phone} onChange={updateField('phone')} placeholder="+1 555 123 4567" />
          </label>
          <label>
            Location
            <input value={form.location} onChange={updateField('location')} placeholder="Austin, TX" />
          </label>
          <label className="full-width">
            Professional Summary
            <textarea
              rows={5}
              value={form.professional_summary}
              onChange={updateField('professional_summary')}
              placeholder="Summarize your profile, achievements, and career objective."
            />
          </label>
        </div>
      );
    }

    if (step === 2) {
      return (
        <div key="resume-step-2" className="form-grid resume-step-body">
          <label className="full-width">
            Skills (one per line)
            <textarea rows={6} value={form.skills} onChange={updateField('skills')} />
          </label>
          <label className="full-width">
            Education (one per line)
            <textarea rows={6} value={form.education} onChange={updateField('education')} />
          </label>
        </div>
      );
    }

    if (step === 3) {
      return (
        <div key="resume-step-3" className="form-grid resume-step-body">
          <label className="full-width">
            Experience (one per line)
            <textarea rows={6} value={form.experience} onChange={updateField('experience')} />
          </label>
          <label className="full-width">
            Projects (one per line)
            <textarea rows={5} value={form.projects} onChange={updateField('projects')} />
          </label>
          <label className="full-width">
            Certifications (one per line)
            <textarea rows={4} value={form.certifications} onChange={updateField('certifications')} />
          </label>
          <label>
            Template
            <select value={form.template_name} onChange={updateField('template_name')}>
              <option value="modern">Modern</option>
              <option value="classic">Classic</option>
            </select>
          </label>
        </div>
      );
    }

    return (
      <div key="resume-step-4" className="resume-step-body">
        <ResumePreview data={previewData} />
      </div>
    );
  };

  return (
    <section className="resume-generator-layout">
      <article className="panel resume-generator">
        <h1>Resume Generator</h1>
        <p className="muted">Complete each step to generate a downloadable PDF resume.</p>

        <div className="resume-progress">
          {resumeSteps.map((item) => {
            const completed = item.id < step;
            const active = item.id === step;
            return (
              <button
                key={item.id}
                type="button"
                className={`resume-step-pill${active ? ' active' : ''}${completed ? ' completed' : ''}`}
                onClick={() => setStep(item.id)}
              >
                <span>{item.id}</span>
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="resume-progress-track">
          <span style={{ width: `${progressPercent}%` }} />
        </div>

        <p className="muted">Step {step} of 4</p>

        {renderStepContent()}

        {error && <p className="error-text">{error}</p>}

        {result && (
          <div className="panel resume-generated-result">
            <p className="success-text">{result.message || 'Resume generated successfully.'}</p>
            {result.resume_url && (
              <a className="btn btn-secondary" href={result.resume_url} target="_blank" rel="noreferrer">
                Download PDF
              </a>
            )}
          </div>
        )}

        <div className="wizard-actions">
          <button className="btn btn-ghost" type="button" onClick={() => setStep((prev) => Math.max(prev - 1, 1))}>
            Previous
          </button>
          {step < 4 ? (
            <button className="btn btn-primary" type="button" onClick={() => setStep((prev) => Math.min(prev + 1, 4))}>
              Next
            </button>
          ) : (
            <button className="btn btn-primary" type="button" onClick={handleGenerate} disabled={loading}>
              {loading ? 'Generating...' : 'Generate Resume PDF'}
            </button>
          )}
        </div>
      </article>

      {step < 4 && (
        <div className="resume-preview-live">
          <div className="resume-preview-head">
            <h3>Live Resume Preview</h3>
            <span className="live-dot">Live</span>
          </div>
          <ResumePreview data={previewData} />
        </div>
      )}
    </section>
  );
}

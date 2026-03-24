const normalizeList = (value) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

function PreviewSection({ title, items }) {
  const lines = normalizeList(items);

  if (lines.length === 0) {
    return null;
  }

  return (
    <section className="preview-section">
      <h4>{title}</h4>
      <ul>
        {lines.map((line) => (
          <li key={`${title}-${line}`}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

export function ResumePreview({ data }) {
  if (!data) {
    return null;
  }

  return (
    <article className="panel resume-preview">
      <h2>Resume Preview</h2>
      <header className="preview-header">
        <h3>{data.full_name || 'Your Name'}</h3>
        <p className="muted">
          {[data.email, data.phone, data.location].filter(Boolean).join(' | ')}
        </p>
      </header>

      {data.professional_summary && (
        <section className="preview-section">
          <h4>Professional Summary</h4>
          <p>{data.professional_summary}</p>
        </section>
      )}

      <PreviewSection title="Skills" items={data.skills} />
      <PreviewSection title="Experience" items={data.experience} />
      <PreviewSection title="Education" items={data.education} />
      <PreviewSection title="Projects" items={data.projects} />
      <PreviewSection title="Certifications" items={data.certifications} />
    </article>
  );
}

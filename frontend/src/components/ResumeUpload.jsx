import { useState } from 'react';
import { getErrorMessage } from '../services/api.js';
import { resumeService } from '../services/resumeService.js';

export function ResumeUpload({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!file) {
      setError('Please select a PDF or DOCX resume file.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const response = await resumeService.uploadResume(file);
      setResult(response);
      setFile(null);
      if (onUploaded) {
        onUploaded(response);
      }
    } catch (uploadError) {
      setError(getErrorMessage(uploadError));
    } finally {
      setUploading(false);
    }
  };

  return (
    <article className="panel resume-panel">
      <h2>Resume Upload + Skill Extraction</h2>
      <p className="muted">Upload your latest resume (PDF or DOCX) and we will extract skills for job matching.</p>

      <form className="resume-upload-form" onSubmit={handleSubmit}>
        <input
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
        />
        <button className="btn btn-primary" type="submit" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload Resume'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {result && (
        <div className="resume-result">
          <p className="success-text">{result.message || 'Resume uploaded successfully.'}</p>
          <p className="muted">
            Experience detected: {result.experience_years != null ? `${result.experience_years} years` : 'Not found'}
          </p>
          <div className="chip-wrap">
            {(result.extracted_skills || []).map((skill) => (
              <span key={skill} className="chip">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

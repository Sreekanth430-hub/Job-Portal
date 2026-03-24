import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import { ApiError } from './ApiError.js';

const MAX_TEXT_LENGTH = 300000;

const getExtension = (filename = '') => {
  const index = filename.lastIndexOf('.');
  if (index === -1) {
    return '';
  }

  return filename.slice(index + 1).toLowerCase();
};

export async function parseResumeBuffer(file) {
  if (!file?.buffer) {
    throw new ApiError(400, 'Resume file is required', 'MISSING_FILE');
  }

  const extension = getExtension(file.originalname || '');
  const mime = (file.mimetype || '').toLowerCase();
  let text = '';

  if (mime.includes('pdf') || extension === 'pdf') {
    const parsed = await pdfParse(file.buffer);
    text = parsed?.text || '';
  } else if (
    mime.includes('wordprocessingml.document') ||
    mime.includes('msword') ||
    extension === 'docx' ||
    extension === 'doc'
  ) {
    const parsed = await mammoth.extractRawText({ buffer: file.buffer });
    text = parsed?.value || '';
  } else {
    throw new ApiError(400, 'Unsupported resume format. Please upload PDF or DOCX.', 'INVALID_FILE_TYPE');
  }

  const normalized = text.replace(/\u0000/g, ' ').trim();

  if (!normalized) {
    throw new ApiError(400, 'Unable to extract readable text from resume', 'RESUME_PARSE_FAILED');
  }

  return normalized.slice(0, MAX_TEXT_LENGTH);
}

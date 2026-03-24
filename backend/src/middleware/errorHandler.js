import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';

export const errorHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      errors: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }))
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      message: error.message,
      code: error.code,
      errors: error.errors
    });
  }

  if (error?.name === 'MulterError') {
    return res.status(400).json({
      message: error.message || 'Invalid file upload payload',
      code: 'UPLOAD_ERROR'
    });
  }

  if (error?.code === '23505') {
    return res.status(409).json({
      message: 'Duplicate resource',
      code: 'DUPLICATE_RESOURCE'
    });
  }

  return res.status(500).json({
    message: 'Internal server error',
    code: 'INTERNAL_SERVER_ERROR'
  });
};

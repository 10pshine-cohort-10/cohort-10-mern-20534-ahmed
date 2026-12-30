import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { AppError } from '../errors/AppError';

type MappedError = { status: number; code: string; message: string };

function mapError(err: unknown): MappedError {
  if (err instanceof AppError) {
    return { status: err.status, code: err.code, message: err.message };
  }

  if (err instanceof ZodError) {
    return { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid request' };
  }

  const e = err as { code?: number; type?: string };

  if (e.type === 'entity.parse.failed') {
    return { status: 400, code: 'VALIDATION_ERROR', message: 'Malformed JSON body' };
  }

  if (e.type === 'entity.too.large') {
    return { status: 413, code: 'PAYLOAD_TOO_LARGE', message: 'Request body too large' };
  }

  if (e.type === 'charset.unsupported' || e.type === 'encoding.unsupported') {
    return { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Unsupported media type' };
  }

  if (e.code === 11000) {
    return { status: 409, code: 'CONFLICT', message: 'Resource already exists' };
  }

  return { status: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' };
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const { status, code, message } = mapError(err);

  if (status >= 500) {
    req.log.error({ err }, 'unhandled error');
  }

  res.status(status).json({ error: { code, message } });
}

import type { NextFunction, Request, Response } from 'express';

import { NotFoundError } from '../errors/AppError';

export function notFound(req: Request, res: Response, next: NextFunction) {
  next(new NotFoundError('Route not found'));
}

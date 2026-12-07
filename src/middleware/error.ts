import type { Request, Response, NextFunction } from 'express';
import { handleControllerError } from '../lib/httpError';

export function handleError(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  return handleControllerError(res, error);
}

import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

export function requestIdMiddleware(
  req: Request & { id?: string },
  res: Response,
  next: NextFunction,
): void {
  const incomingId = req.header('x-request-id');
  req.id = incomingId ?? randomUUID();
  res.setHeader('x-request-id', req.id);
  next();
}

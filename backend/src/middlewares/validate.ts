import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export const validate = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    }) as {
      body?: Record<string, unknown>;
      query?: Record<string, unknown>;
      params?: Record<string, unknown>;
    };
    if (parsed.body) req.body = parsed.body;
    if (parsed.query) req.query = parsed.query as typeof req.query;
    if (parsed.params) req.params = parsed.params as typeof req.params;
    next();
  };
};

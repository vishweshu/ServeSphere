import { Response } from 'express';

const isProd = process.env.NODE_ENV === 'production';

/** Log full error server-side while hiding internal details in production. */
export function sendServerError(res: Response, err: unknown) {
  console.error('[ServeSphere API Error]', err);
  const message = !isProd && err instanceof Error ? err.message : 'Internal server error';
  return res.status(500).json({ error: message });
}

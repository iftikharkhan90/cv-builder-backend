import type { Request, Response } from 'express';

/** Terminal 404 for unmatched routes. Placed after all route registrations. */
export function notFound(req: Request, res: Response): void {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

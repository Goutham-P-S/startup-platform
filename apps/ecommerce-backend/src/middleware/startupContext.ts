import { Request, Response, NextFunction } from 'express';

declare global {
    namespace Express {
        interface Request {
            startupId: string;
        }
    }
}

export function startupContext(req: Request, res: Response, next: NextFunction) {
    const startupId = req.get('X-Startup-ID');

    if (!startupId) {
        // This should ideally be caught by gateway, but as a defense in depth:
        res.status(401).json({ error: 'Missing Startup Context', code: 'NO_STARTUP_ID' });
        return;
    }

    req.startupId = startupId;
    next();
}

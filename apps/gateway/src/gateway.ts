import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { resolveStartupId } from './startupResolver';
import { setupRoutes } from './router';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());

// Extend Express Request type to include startupId
declare global {
    namespace Express {
        interface Request {
            startupId?: string;
        }
    }
}

// 1. Startup Resolution Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
    const startupId = resolveStartupId(req);

    if (!startupId) {
        // We allow health checks or generic pages if needed, but for now strict mode.
        // If it's a health check, maybe pass?
        if (req.path === '/health') {
            res.send('OK');
            return;
        }

        console.warn(`[Gateway] Rejected request with no startup context: ${req.hostname}`);
        res.status(404).json({ error: 'Startup not found', code: 'STARTUP_NOT_FOUND' });
        return; // STOP execution here
    }

    req.startupId = startupId;
    next();
});

// 2. Setup Proxy Routes
setupRoutes(app);

app.listen(PORT, () => {
    console.log(`🚀 Gateway running on port ${PORT}`);
    console.log(`   Startup Multi-Tenancy Enabled`);
});

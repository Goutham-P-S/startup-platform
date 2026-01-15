import { Express, Request } from 'express';
import { createProxyMiddleware, Options } from 'http-proxy-middleware';
import fs from 'fs';
import path from 'path';

interface RouteConfig {
    path: string;
    target: string;
    changeOrigin: boolean;
}

interface Config {
    routes: RouteConfig[];
}

export function setupRoutes(app: Express) {
    const configPath = path.resolve(__dirname, '../config/routes.json');
    const config: Config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

    config.routes.forEach((route) => {
        const proxyOptions: Options = {
            target: route.target,
            changeOrigin: route.changeOrigin,
            pathRewrite: {
                // Add path rewrite if necessary, currently identity mapping
            },
            onProxyReq: (proxyReq, req: any) => {
                // req.startupId is set by the startupResolver middleware
                if (req.startupId) {
                    proxyReq.setHeader('X-Startup-ID', req.startupId);
                    console.log(`[Proxy] Routing for Startup: ${req.startupId} to ${route.target}`);
                }
            },
            onError: (err, req, res) => {
                console.error('[Proxy Error]', err);
                res.status(500).send('Proxy Error');
            }
        };

        app.use(route.path, createProxyMiddleware(proxyOptions));
    });
}

import { Request } from 'express';

export function resolveStartupId(req: Request): string | null {
    // 1. Check Explicit Header
    const headerId = req.get('X-Startup-ID');
    if (headerId) {
        return headerId;
    }

    // 2. Check Host Header (Subdomain)
    const host = req.get('Host');
    if (host) {
        // Assuming format: [startup-id].[domain].[tld] or [startup-id].localhost
        // e.g. startupA.localhost:8080 or startupA.platform.com
        const parts = host.split('.');

        // If localhost case with port: startupA.localhost:8080 -> ["startupA", "localhost:8080"]
        // If standard domain: startupA.example.com -> ["startupA", "example", "com"]

        if (parts.length >= 2) {
            // Naive subdomain extraction: always take the first part
            // In a real prod env with deeply nested subdomains, this might need config.
            // For this project scope: startup.localhost
            return parts[0];
        }
    }

    return null;
}

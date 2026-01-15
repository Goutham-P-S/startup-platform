import axios from 'axios';
import { STARTUP_CONFIG } from '../config/startup';

export const api = axios.create({
    baseURL: STARTUP_CONFIG.API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Helper for SSR to forward headers
export const createServerApi = (req: any) => {
    // If running in Docker/internal network, we might need full URL to Gateway
    // For this setup, assuming 'gateway' service name is resolvable if we were doing SSR.
    // But strictly, Next.js calls might happen on server.
    // If client-side only: /api works.

    const headers = req ? {
        // Forward the Host header so Gateway knows which startup this is
        'Host': req.headers.host,
        // Or forward X-Startup-ID if present
        ...(req.headers['x-startup-id'] ? { 'X-Startup-ID': req.headers['x-startup-id'] } : {})
    } : {};

    return axios.create({
        baseURL: 'http://gateway:8080/api', // Internal Docker URL
        headers
    });
};

# Multi-Tenant Gateway

The Gateway is the entry point for all startup traffic. It handles startup resolution and routing.

## Responsibilities
1.  **Startup Resolution**: Parses `Host` header (subdomain) or `X-Startup-ID` header.
2.  **Context Injection**: Injects `X-Startup-ID` into downstream requests.
3.  **Routing**: Proxies requests to `ecommerce-backend` (via `/api`) or `ecommerce-frontend` (via `/`).

## Startup Resolution Logic
1.  If `X-Startup-ID` header is present, it is used.
2.  If `Host` header is present, the first part of the domain is used (e.g. `startupA.localhost` -> `startupA`).
3.  If neither is found, request is rejected (404).

## Configuration
Routes are defined in `config/routes.json`.

## Running
```bash
npm install
npm run dev
```

## Docker
```bash
docker build -t startup-gateway .
docker run -p 8080:8080 startup-gateway
```

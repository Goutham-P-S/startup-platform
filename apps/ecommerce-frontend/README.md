# Ecommerce Frontend

This is the Next.js frontend for the startup e-commerce stores.

## Architecture
- **Framework**: Next.js (React)
- **API**: Communicates with Backend via the Gateway.

## Startup Context
The frontend is designed to be aware of the `Host` header to route API requests correctly through the Gateway, which then injects the `X-Startup-ID`.

## Running
```bash
npm install
npm run dev
```

## Docker
```bash
docker build -t ecommerce-frontend .
docker run -p 3000:3000 ecommerce-frontend
```

# Ecommerce Backend

This service powers the e-commerce functionality for each startup. It is designed to be multi-tenant using strict row-level isolation.

## Architecture
- **Framework**: Express + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Isolation**: Middleware ensures every query is filtered by `startup_id`.

## API Endpoints
All endpoints require `X-Startup-ID` header.

### Products
- `GET /api/products`: List products for the current startup.
- `POST /api/products`: Create a product.

### Orders
- `GET /api/orders`: List orders.
- `POST /api/orders`: Create an order.

### Logs & Feedback
- `POST /api/logs`: Submit application logs.
- `POST /api/feedback`: Submit user feedback.

## AI Integration
The `OllamaAgent` service (`src/services/ollamaAgent.ts`) provides hooks to read the Prisma schema and suggest improvements based on feedback.

## Running
```bash
# Setup Env
echo "DATABASE_URL=postgresql://..." > .env

# Install & Generate Client
npm install
npx prisma generate

# Run
npm run dev
```

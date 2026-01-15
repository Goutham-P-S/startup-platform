import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { startupContext } from './middleware/startupContext';
import productRoutes from './routes/products';
import orderRoutes from './routes/orders';
import logRoutes from './routes/logs';
import feedbackRoutes from './routes/feedback';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health Check (No Startup Context needed)
app.get('/health', (req, res) => res.send('OK'));

// Middleware to enforce startup context.
// All API routes below this line require X-Startup-ID Header.
app.use('/api', startupContext);

// API Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/feedback', feedbackRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Ecommerce Backend running on port ${PORT}`);
});

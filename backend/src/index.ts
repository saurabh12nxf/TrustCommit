import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware';
import { apiRateLimit } from './middleware/rateLimiter.middleware';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
export const prisma = new PrismaClient();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting (skip for auth and scan endpoints)
app.use('/api', (req, res, next) => {
  if (req.path.startsWith('/auth') || req.path.includes('/scan')) {
    return next();
  }
  return apiRateLimit(req, res, next);
});

// Health check endpoint (no auth required)
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    message: 'TrustCommit API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API Routes
import scanRoutes from './routes/scan.routes';
import reportRoutes from './routes/report.routes';
import authRoutes from './routes/auth.routes';
import dashboardRoutes from './routes/dashboard.routes';
import testRoutes from './routes/test.routes';

app.use('/api', scanRoutes);
app.use('/api', reportRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', testRoutes);

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(port, () => {
  console.log(`🚀 TrustCommit API server running on port ${port}`);
  console.log(`📊 Health check: http://localhost:${port}/health`);
});

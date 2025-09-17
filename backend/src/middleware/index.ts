import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { rateLimiterMiddleware } from './rateLimiter';
import { requestLogger } from './requestLogger';

export const setupMiddleware = (app: Application): void => {
  console.log('🔧 Setting up middleware...');
  
  // Security middleware
  console.log('🛡️ Setting up security middleware...');
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
  }));

  // CORS configuration
  console.log('🌐 Setting up CORS...');
  app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  }));

  // Compression middleware
  console.log('🗜️ Setting up compression...');
  app.use(compression());

  // Body parsing middleware
  console.log('📝 Setting up body parsing...');
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging
  console.log('📊 Setting up request logging...');
  app.use(requestLogger);

  // Rate limiting
  console.log('⏱️ Setting up rate limiting...');
  app.use('/api', rateLimiterMiddleware);
  
  console.log('✅ Middleware setup completed');

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });
};

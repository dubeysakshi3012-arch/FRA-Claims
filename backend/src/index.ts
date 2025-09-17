import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { setupRoutes } from './routes';
import { setupDatabase } from './config/database';
import { setupMiddleware } from './middleware';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';


console.log('🔧 Loading environment variables...');
dotenv.config();
console.log('✅ Environment variables loaded');

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 5000;

console.log('🚀 Initializing FRA Atlas Backend...');
console.log(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
console.log(`🔧 Port: ${PORT}`);

// Setup middleware
console.log('🔧 Setting up middleware...');
setupMiddleware(app);
console.log('✅ Middleware setup completed');

// Setup routes
console.log('🔧 Setting up routes...');
setupRoutes(app);
console.log('✅ Routes setup completed');

// Error handling middleware (must be last)
console.log('🔧 Setting up error handling...');
app.use(errorHandler);
console.log('✅ Error handling setup completed');

// Start server
const startServer = async () => {
  try {
    logger.info('🚀 Starting FRA Atlas Backend Server...');
    logger.info(`📋 Environment: ${process.env.NODE_ENV}`);
    logger.info(`🔧 Port: ${PORT}`);
    logger.info(`📁 Working directory: ${process.cwd()}`);
    
    // Setup database connection
    logger.info('📊 Connecting to database...');
    await setupDatabase();
    logger.info('✅ Database connected successfully');

    // Start HTTP server
    logger.info('🌐 Starting HTTP server...');
    server.listen(PORT, () => {
      logger.info(`🎉 Server running on port ${PORT}`);
      logger.info(`🌍 Health check: http://localhost:${PORT}/health`);
      logger.info(`📡 API base: http://localhost:${PORT}/api/v1`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    logger.error('🔍 Error details:', {
      name: (error as Error).name,
      message: (error as Error).message,
      stack: (error as Error).stack
    });
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

startServer();

export default app;

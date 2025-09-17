import { Application } from 'express';
import { villageRoutes } from './villageRoutes';
import { claimRoutes } from './claimRoutes';
import { assetRoutes } from './assetRoutes';
import { schemeRoutes } from './schemeRoutes';
import { recommendationRoutes } from './recommendationRoutes';
import { dashboardRoutes } from './dashboardRoutes';
import { aiRoutes } from './aiRoutes';

export const setupRoutes = (app: Application): void => {
  console.log('🛣️ Setting up routes...');
  
  // API prefix
  const API_PREFIX = '/api/v1';
  console.log(`📡 API prefix: ${API_PREFIX}`);

  // Health check
  console.log('❤️ Setting up health check endpoint...');
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  // API routes
  console.log('📍 Setting up API routes...');
  app.use(`${API_PREFIX}/villages`, villageRoutes);
  console.log(`  ✅ ${API_PREFIX}/villages`);
  app.use(`${API_PREFIX}/claims`, claimRoutes);
  console.log(`  ✅ ${API_PREFIX}/claims`);
  app.use(`${API_PREFIX}/assets`, assetRoutes);
  console.log(`  ✅ ${API_PREFIX}/assets`);
  app.use(`${API_PREFIX}/schemes`, schemeRoutes);
  console.log(`  ✅ ${API_PREFIX}/schemes`);
  app.use(`${API_PREFIX}/recommendations`, recommendationRoutes);
  console.log(`  ✅ ${API_PREFIX}/recommendations`);
  app.use(`${API_PREFIX}/dashboard`, dashboardRoutes);
  console.log(`  ✅ ${API_PREFIX}/dashboard`);
  app.use(`${API_PREFIX}/ai`, aiRoutes);
  console.log(`  ✅ ${API_PREFIX}/ai`);

  // 404 handler
  console.log('🚫 Setting up 404 handler...');
  app.use('*', (req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: 'Route not found',
        path: req.originalUrl
      }
    });
  });
  
  console.log('✅ Routes setup completed');
};

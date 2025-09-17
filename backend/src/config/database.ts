import { Sequelize } from 'sequelize-typescript';
import { logger } from '../utils/logger';
import { Village } from '../models/Village';
import { FRAClaim } from '../models/FRAClaim';
import { ClaimHolder } from '../models/ClaimHolder';
import { Asset } from '../models/Asset';
import { Scheme } from '../models/Scheme';
import { Recommendation } from '../models/Recommendation';

const {
  DB_HOST = 'localhost',
  DB_PORT = '5432',
  DB_NAME = 'fra_atlas',
  DB_USER = 'postgres',
  DB_PASSWORD = '1234',
  DB_SSL = 'false'
} = process.env;

const sequelize = new Sequelize({
  database: DB_NAME,
  dialect: 'postgres',
  host: DB_HOST,
  port: parseInt(DB_PORT),
  username: DB_USER,
  password: DB_PASSWORD,
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  dialectOptions: {
    ssl: DB_SSL === 'true' ? { require: true, rejectUnauthorized: false } : false
  },
  models: [Village, FRAClaim, ClaimHolder, Asset, Scheme, Recommendation]
});

export const setupDatabase = async (): Promise<void> => {
  try {
    logger.info('🔌 Attempting database connection...');
    logger.info(`📊 Database config: ${DB_HOST}:${DB_PORT}/${DB_NAME}`);
    logger.info(`👤 User: ${DB_USER}`);
    
    await sequelize.authenticate();
    logger.info('✅ Database connection established successfully');
    
    // Sync database (create tables if they don't exist)
    if (process.env.NODE_ENV === 'development') {
      logger.info('🔄 Syncing database schema...');
      await sequelize.sync({ alter: true });
      logger.info('✅ Database synchronized');
    }
  } catch (error) {
    logger.error('❌ Unable to connect to the database:', error);
    logger.error('🔍 Database error details:', {
      name: (error as Error).name,
      message: (error as Error).message,
      code: (error as any).code,
      errno: (error as any).errno,
      syscall: (error as any).syscall
    });
    throw error;
  }
};

export { sequelize };
export default sequelize;

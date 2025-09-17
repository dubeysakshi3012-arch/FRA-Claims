import dotenv from 'dotenv';
dotenv.config();

import { Sequelize } from 'sequelize-typescript';
import { logger } from '../src/utils/logger';
import { Village } from '../src/models/Village';
import { FRAClaim } from '../src/models/FRAClaim';
import { ClaimHolder } from '../src/models/ClaimHolder';
import { Asset } from '../src/models/Asset';
import { Scheme } from '../src/models/Scheme';
import { Recommendation } from '../src/models/Recommendation';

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
  logging: console.log,
  dialectOptions: {
    ssl: DB_SSL === 'true' ? { require: true, rejectUnauthorized: false } : false
  },
  models: [Village, FRAClaim, ClaimHolder, Asset, Scheme, Recommendation]
});

const setupDatabase = async (): Promise<void> => {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    logger.info('Database connection established successfully');

    // PostGIS extension - commented out as it's not installed
    // await sequelize.query('CREATE EXTENSION IF NOT EXISTS postgis;');
    logger.info('PostGIS extension skipped (not installed)');

    await sequelize.sync({ force: true });
    logger.info('Database synchronized successfully');

    logger.info('Database setup completed successfully');
  } catch (error) {
    logger.error('Database setup failed:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
};

if (require.main === module) {
  setupDatabase()
    .then(() => {
      logger.info('Database setup completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Database setup failed:', error);
      process.exit(1);
    });
}

export { setupDatabase };

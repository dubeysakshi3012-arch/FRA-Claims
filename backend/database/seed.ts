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
  logging: false,
  dialectOptions: {
    ssl: DB_SSL === 'true' ? { require: true, rejectUnauthorized: false } : false
  },
  models: [Village, FRAClaim, ClaimHolder, Asset, Scheme, Recommendation]
});

const seedDatabase = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established for seeding');

    // Clear existing data
    await sequelize.sync({ force: true });
    logger.info('Database cleared');

    logger.info('Database seeding completed successfully');
  } catch (error) {
    logger.error('Database seeding failed:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      logger.info('Database seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Database seeding failed:', error);
      process.exit(1);
    });
}

export { seedDatabase };

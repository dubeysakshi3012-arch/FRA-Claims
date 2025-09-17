import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { Village } from '../models/Village';
import { FRAClaim } from '../models/FRAClaim';
import { Asset } from '../models/Asset';
import { Recommendation } from '../models/Recommendation';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class VillageController {
  async getAllVillages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10, state, district, tribalGroup } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const whereClause: any = {};
      if (state) whereClause.state = state;
      if (district) whereClause.district = district;
      if (tribalGroup) whereClause.tribalGroup = tribalGroup;

      const { count, rows: villages } = await Village.findAndCountAll({
        where: whereClause,
        limit: Number(limit),
        offset,
        order: [['name', 'ASC']],
        include: [
          {
            model: FRAClaim,
            as: 'fraClaims',
            attributes: ['id', 'claimType', 'status', 'claimedArea']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          villages,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching villages:', error);
      next(error);
    }
  }

  async getVillageById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const village = await Village.findByPk(id, {
        include: [
          {
            model: FRAClaim,
            as: 'fraClaims',
            include: ['claimHolder']
          },
          {
            model: Asset,
            as: 'assets'
          }
        ]
      });

      if (!village) {
        throw createError('Village not found', 404);
      }

      res.json({
        success: true,
        data: village
      });
    } catch (error) {
      logger.error('Error fetching village:', error);
      next(error);
    }
  }

  async searchVillages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q, state, district, tribalGroup } = req.query;
      
      const whereClause: any = {};
      if (state) whereClause.state = state;
      if (district) whereClause.district = district;
      if (tribalGroup) whereClause.tribalGroup = tribalGroup;
      
      if (q) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${q}%` } },
          { state: { [Op.iLike]: `%${q}%` } },
          { district: { [Op.iLike]: `%${q}%` } },
          { tribalGroup: { [Op.iLike]: `%${q}%` } }
        ];
      }

      const villages = await Village.findAll({
        where: whereClause,
        limit: 20,
        order: [['name', 'ASC']]
      });

      res.json({
        success: true,
        data: villages
      });
    } catch (error) {
      logger.error('Error searching villages:', error);
      next(error);
    }
  }

  async createVillage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const villageData = req.body;
      
      // Create geometry from coordinates
      if (villageData.latitude && villageData.longitude) {
        villageData.geometry = {
          type: 'Point',
          coordinates: [villageData.longitude, villageData.latitude]
        };
      }

      const village = await Village.create(villageData);

      res.status(201).json({
        success: true,
        data: village,
        message: 'Village created successfully'
      });
    } catch (error) {
      logger.error('Error creating village:', error);
      next(error);
    }
  }

  async updateVillage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const village = await Village.findByPk(id);
      if (!village) {
        throw createError('Village not found', 404);
      }

      // Update geometry if coordinates changed
      if (updateData.latitude && updateData.longitude) {
        updateData.geometry = {
          type: 'Point',
          coordinates: [updateData.longitude, updateData.latitude]
        };
      }

      await village.update(updateData);

      res.json({
        success: true,
        data: village,
        message: 'Village updated successfully'
      });
    } catch (error) {
      logger.error('Error updating village:', error);
      next(error);
    }
  }

  async deleteVillage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const village = await Village.findByPk(id);
      if (!village) {
        throw createError('Village not found', 404);
      }

      await village.destroy();

      res.json({
        success: true,
        message: 'Village deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting village:', error);
      next(error);
    }
  }

  async getVillageClaims(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, type } = req.query;

      const whereClause: any = { villageId: id };
      if (status) whereClause.status = status;
      if (type) whereClause.claimType = type;

      const claims = await FRAClaim.findAll({
        where: whereClause,
        include: ['claimHolder'],
        order: [['claimDate', 'DESC']]
      });

      res.json({
        success: true,
        data: claims
      });
    } catch (error) {
      logger.error('Error fetching village claims:', error);
      next(error);
    }
  }

  async getVillageAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { type } = req.query;

      const whereClause: any = { villageId: id };
      if (type) whereClause.assetType = type;

      const assets = await Asset.findAll({
        where: whereClause,
        order: [['detectionDate', 'DESC']]
      });

      res.json({
        success: true,
        data: assets
      });
    } catch (error) {
      logger.error('Error fetching village assets:', error);
      next(error);
    }
  }

  async getVillageRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { priority, status } = req.query;

      const whereClause: any = { villageId: id };
      if (priority) whereClause.priority = priority;
      if (status) whereClause.status = status;

      const recommendations = await Recommendation.findAll({
        where: whereClause,
        include: ['scheme'],
        order: [['confidenceScore', 'DESC']]
      });

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      logger.error('Error fetching village recommendations:', error);
      next(error);
    }
  }

  async getVillageStatistics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const village = await Village.findByPk(id);
      if (!village) {
        throw createError('Village not found', 404);
      }

      // Get claims statistics
      const claimsStats = await FRAClaim.findAll({
        where: { villageId: id },
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
          [sequelize.fn('SUM', sequelize.col('claimedArea')), 'totalArea']
        ],
        group: ['status']
      });

      // Get assets statistics
      const assetsStats = await Asset.findAll({
        where: { villageId: id },
        attributes: [
          'assetType',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
          [sequelize.fn('SUM', sequelize.col('area')), 'totalArea']
        ],
        group: ['assetType']
      });

      // Get recommendations statistics
      const recommendationsStats = await Recommendation.findAll({
        where: { villageId: id },
        attributes: [
          'priority',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['priority']
      });

      res.json({
        success: true,
        data: {
          village: {
            id: village.id,
            name: village.name,
            state: village.state,
            district: village.district,
            tribalGroup: village.tribalGroup,
            population: village.population,
            totalArea: village.totalArea
          },
          claims: claimsStats,
          assets: assetsStats,
          recommendations: recommendationsStats
        }
      });
    } catch (error) {
      logger.error('Error fetching village statistics:', error);
      next(error);
    }
  }
}

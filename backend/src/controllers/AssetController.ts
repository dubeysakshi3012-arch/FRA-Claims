import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { Asset } from '../models/Asset';
import { Village } from '../models/Village';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class AssetController {
  async getAllAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10, type, condition, villageId } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const whereClause: any = {};
      if (type) whereClause.assetType = type;
      if (condition) whereClause.condition = condition;
      if (villageId) whereClause.villageId = villageId;

      const { count, rows: assets } = await Asset.findAndCountAll({
        where: whereClause,
        limit: Number(limit),
        offset,
        order: [['detectionDate', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          assets,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching assets:', error);
      next(error);
    }
  }

  async getAssetById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const asset = await Asset.findByPk(id, {
        include: [
          {
            model: Village,
            as: 'village'
          }
        ]
      });

      if (!asset) {
        throw createError('Asset not found', 404);
      }

      res.json({
        success: true,
        data: asset
      });
    } catch (error) {
      logger.error('Error fetching asset:', error);
      next(error);
    }
  }

  async searchAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q, type, condition, villageId } = req.query;
      
      const whereClause: any = {};
      if (type) whereClause.assetType = type;
      if (condition) whereClause.condition = condition;
      if (villageId) whereClause.villageId = villageId;
      
      if (q) {
        whereClause[Op.or] = [
          { assetName: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { ownerName: { [Op.iLike]: `%${q}%` } }
        ];
      }

      const assets = await Asset.findAll({
        where: whereClause,
        limit: 20,
        order: [['detectionDate', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          }
        ]
      });

      res.json({
        success: true,
        data: assets
      });
    } catch (error) {
      logger.error('Error searching assets:', error);
      next(error);
    }
  }

  async createAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const assetData = req.body;
      
      // Create geometry from coordinates
      if (assetData.latitude && assetData.longitude) {
        assetData.geometry = {
          type: 'Point',
          coordinates: [assetData.longitude, assetData.latitude]
        };
      }

      const asset = await Asset.create(assetData);

      res.status(201).json({
        success: true,
        data: asset,
        message: 'Asset created successfully'
      });
    } catch (error) {
      logger.error('Error creating asset:', error);
      next(error);
    }
  }

  async updateAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const asset = await Asset.findByPk(id);
      if (!asset) {
        throw createError('Asset not found', 404);
      }

      // Update geometry if coordinates changed
      if (updateData.latitude && updateData.longitude) {
        updateData.geometry = {
          type: 'Point',
          coordinates: [updateData.longitude, updateData.latitude]
        };
      }

      await asset.update(updateData);

      res.json({
        success: true,
        data: asset,
        message: 'Asset updated successfully'
      });
    } catch (error) {
      logger.error('Error updating asset:', error);
      next(error);
    }
  }

  async deleteAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const asset = await Asset.findByPk(id);
      if (!asset) {
        throw createError('Asset not found', 404);
      }

      await asset.destroy();

      res.json({
        success: true,
        message: 'Asset deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting asset:', error);
      next(error);
    }
  }

  async detectAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { villageId, satelliteImagePath, coordinates } = req.body;

      if (!villageId || !satelliteImagePath || !coordinates) {
        throw createError('Village ID, satellite image path, and coordinates are required', 400);
      }

      // Simulate AI asset detection
      const detectedAssets = [
        {
          villageId,
          assetType: 'Agricultural Land',
          assetName: 'Rice Field - Detected',
          description: 'Agricultural land detected via satellite imagery',
          area: 2.5,
          unit: 'hectares',
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          condition: 'Good',
          ownership: 'Individual',
          detectionMethod: 'AI Detection',
          detectionDate: new Date().toISOString(),
          detectedBy: 'AI System',
          confidenceScore: 85.5,
          isVerified: false
        },
        {
          villageId,
          assetType: 'Water Body',
          assetName: 'Village Pond - Detected',
          description: 'Water body detected via satellite imagery',
          area: 0.5,
          unit: 'hectares',
          latitude: coordinates.latitude + 0.001,
          longitude: coordinates.longitude + 0.001,
          condition: 'Fair',
          ownership: 'Community',
          detectionMethod: 'AI Detection',
          detectionDate: new Date().toISOString(),
          detectedBy: 'AI System',
          confidenceScore: 78.2,
          isVerified: false
        }
      ];

      const createdAssets = await Asset.bulkCreate(detectedAssets as any);

      res.json({
        success: true,
        data: createdAssets,
        message: `${createdAssets.length} assets detected and created`
      });
    } catch (error) {
      logger.error('Error detecting assets:', error);
      next(error);
    }
  }

  async verifyAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { verifiedBy, remarks } = req.body;

      const asset = await Asset.findByPk(id);
      if (!asset) {
        throw createError('Asset not found', 404);
      }

      await asset.update({
        isVerified: true,
        verifiedBy,
        verifiedDate: new Date(),
        additionalData: { remarks: remarks || (asset as any).remarks }
      });

      res.json({
        success: true,
        data: asset,
        message: 'Asset verified successfully'
      });
    } catch (error) {
      logger.error('Error verifying asset:', error);
      next(error);
    }
  }

  async getAssetsByType(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: assets } = await Asset.findAndCountAll({
        where: { assetType: type },
        limit: Number(limit),
        offset,
        order: [['detectionDate', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          assets,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching assets by type:', error);
      next(error);
    }
  }

  async getAssetsByVillage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { villageId } = req.params;
      const { type } = req.query;

      const whereClause: any = { villageId };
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
      logger.error('Error fetching assets by village:', error);
      next(error);
    }
  }

  async getAssetAnalysis(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const asset = await Asset.findByPk(id);
      if (!asset) {
        throw createError('Asset not found', 404);
      }

      // Generate analysis based on asset type
      const analysis = {
        assetId: asset.id,
        assetName: asset.assetName,
        assetType: asset.assetType,
        analysis: {
          condition: asset.condition,
          maintenanceStatus: asset.maintenanceStatus,
          confidence: asset.confidenceScore,
          detectionMethod: asset.detectionMethod,
          recommendations: this.generateAssetRecommendations(asset),
          trends: this.generateAssetTrends(asset),
          impact: this.calculateAssetImpact(asset)
        },
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: analysis
      });
    } catch (error) {
      logger.error('Error getting asset analysis:', error);
      next(error);
    }
  }

  private generateAssetRecommendations(asset: Asset): string[] {
    const recommendations = [];
    
    if (asset.condition === 'Poor' || asset.condition === 'Critical') {
      recommendations.push('Immediate maintenance required');
    }
    
    if (asset.assetType === 'Water Body' && asset.condition === 'Fair') {
      recommendations.push('Water quality testing recommended');
    }
    
    if (asset.assetType === 'Agricultural Land' && asset.condition === 'Good') {
      recommendations.push('Consider crop diversification');
    }
    
    if (asset.assetType === 'Forest' && asset.condition === 'Good') {
      recommendations.push('Monitor for sustainable use');
    }
    
    return recommendations;
  }

  private generateAssetTrends(asset: Asset): any {
    return {
      condition: 'stable',
      area: 'stable',
      usage: 'increasing',
      maintenance: 'scheduled'
    };
  }

  private calculateAssetImpact(asset: Asset): any {
    return {
      economic: 'medium',
      social: 'high',
      environmental: 'positive',
      sustainability: 'good'
    };
  }
}

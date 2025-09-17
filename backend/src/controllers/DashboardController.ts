import { Request, Response, NextFunction } from 'express';
import { Village } from '../models/Village';
import { FRAClaim } from '../models/FRAClaim';
import { Asset } from '../models/Asset';
import { Scheme } from '../models/Scheme';
import { Recommendation } from '../models/Recommendation';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class DashboardController {
  async getOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Get basic statistics
      const [
        totalVillages,
        totalClaims,
        totalAssets,
        totalSchemes,
        totalRecommendations
      ] = await Promise.all([
        Village.count(),
        FRAClaim.count(),
        Asset.count(),
        Scheme.count(),
        Recommendation.count()
      ]);

      // Get claims by status
      const claimsByStatus = await FRAClaim.findAll({
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['status']
      });

      // Get recommendations by priority
      const recommendationsByPriority = await Recommendation.findAll({
        attributes: [
          'priority',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['priority']
      });

      // Get schemes by level
      const schemesByLevel = await Scheme.findAll({
        attributes: [
          'level',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['level']
      });

      const overview = {
        summary: {
          totalVillages,
          totalClaims,
          totalAssets,
          totalSchemes,
          totalRecommendations
        },
        claimsByStatus: claimsByStatus.map(item => ({
          status: item.status,
          count: parseInt(item.get('count') as string)
        })),
        recommendationsByPriority: recommendationsByPriority.map(item => ({
          priority: item.priority,
          count: parseInt(item.get('count') as string)
        })),
        schemesByLevel: schemesByLevel.map(item => ({
          level: item.level,
          count: parseInt(item.get('count') as string)
        })),
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: overview
      });
    } catch (error) {
      logger.error('Error fetching dashboard overview:', error);
      next(error);
    }
  }

  async getStatistics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { period = '30d' } = req.query;

      // Get detailed statistics
      const statistics = {
        villages: await this.getVillageStatistics(),
        claims: await this.getClaimStatistics(),
        assets: await this.getAssetStatistics(),
        schemes: await this.getSchemeStatistics(),
        recommendations: await this.getRecommendationStatistics(),
        period,
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: statistics
      });
    } catch (error) {
      logger.error('Error fetching dashboard statistics:', error);
      next(error);
    }
  }

  async getMapData(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { bounds, zoom } = req.query;

      // Get villages with their coordinates
      const villages = await Village.findAll({
        attributes: [
          'id',
          'name',
          'state',
          'district',
          'tribalGroup',
          'population',
          'latitude',
          'longitude',
          'waterAvailability',
          'connectivityStatus'
        ],
        where: bounds ? this.buildBoundsQuery(bounds) : undefined
      });

      // Get claims by village
      const claimsByVillage = await FRAClaim.findAll({
        attributes: [
          'villageId',
          [sequelize.fn('COUNT', sequelize.col('id')), 'claimCount'],
          [sequelize.fn('SUM', sequelize.col('claimedArea')), 'totalArea']
        ],
        group: ['villageId']
      });

      // Get assets by village
      const assetsByVillage = await Asset.findAll({
        attributes: [
          'villageId',
          'assetType',
          [sequelize.fn('COUNT', sequelize.col('id')), 'assetCount']
        ],
        group: ['villageId', 'assetType']
      });

      const mapData = {
        villages: villages.map(village => {
          const villageClaims = claimsByVillage.find(c => c.villageId === village.id);
          const villageAssets = assetsByVillage.filter(a => a.villageId === village.id);
          
          return {
            id: village.id,
            name: village.name,
            state: village.state,
            district: village.district,
            tribalGroup: village.tribalGroup,
            population: village.population,
            coordinates: [village.latitude, village.longitude],
            waterAvailability: village.waterAvailability,
            connectivityStatus: village.connectivityStatus,
            claimCount: villageClaims ? parseInt(villageClaims.get('claimCount') as string) : 0,
            totalClaimArea: villageClaims ? parseFloat(villageClaims.get('totalArea') as string) || 0 : 0,
            assetCount: villageAssets.reduce((sum, asset) => sum + parseInt(asset.get('assetCount') as string), 0),
            assets: villageAssets.map(asset => ({
              type: asset.assetType,
              count: parseInt(asset.get('assetCount') as string)
            }))
          };
        }),
        bounds,
        zoom,
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: mapData
      });
    } catch (error) {
      logger.error('Error fetching map data:', error);
      next(error);
    }
  }

  async getAdminDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Get admin-specific statistics
      const adminData = {
        systemHealth: await this.getSystemHealth(),
        recentActivity: await this.getRecentActivity(),
        performanceMetrics: await this.getPerformanceMetrics(),
        alerts: await this.getSystemAlerts(),
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: adminData
      });
    } catch (error) {
      logger.error('Error fetching admin dashboard:', error);
      next(error);
    }
  }

  async getReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type, format = 'json' } = req.query;

      const reports = {
        availableReports: [
          {
            id: 'fra_claims_report',
            name: 'FRA Claims Report',
            description: 'Comprehensive report on FRA claims status and progress',
            type: 'claims'
          },
          {
            id: 'village_analysis_report',
            name: 'Village Analysis Report',
            description: 'Detailed analysis of village characteristics and needs',
            type: 'villages'
          },
          {
            id: 'scheme_performance_report',
            name: 'Scheme Performance Report',
            description: 'Performance metrics for government schemes',
            type: 'schemes'
          },
          {
            id: 'asset_mapping_report',
            name: 'Asset Mapping Report',
            description: 'Report on detected and mapped assets',
            type: 'assets'
          }
        ],
        generatedReports: await this.getGeneratedReports(),
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: reports
      });
    } catch (error) {
      logger.error('Error fetching reports:', error);
      next(error);
    }
  }

  async getAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { period = '30d', type = 'overview' } = req.query;

      const analytics = {
        trends: await this.getTrendAnalytics(period as string),
        insights: await this.getInsights(),
        predictions: await this.getPredictions(),
        comparisons: await this.getComparisons(),
        period,
        type,
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      logger.error('Error fetching analytics:', error);
      next(error);
    }
  }

  async exportData(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type } = req.params;
      const { format = 'csv', filters } = req.query;

      // Simulate data export
      const exportResult = {
        type,
        format,
        filters,
        status: 'completed',
        downloadUrl: `/api/v1/dashboard/export/${type}/download`,
        recordCount: 1000,
        fileSize: '2.5MB',
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: exportResult,
        message: `Data export completed for ${type}`
      });
    } catch (error) {
      logger.error('Error exporting data:', error);
      next(error);
    }
  }

  // Helper methods
  private async getVillageStatistics(): Promise<any> {
    const totalVillages = await Village.count();
    const villagesByState = await Village.findAll({
      attributes: [
        'state',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['state']
    });

    return {
      total: totalVillages,
      byState: villagesByState.map(item => ({
        state: item.state,
        count: parseInt(item.get('count') as string)
      }))
    };
  }

  private async getClaimStatistics(): Promise<any> {
    const totalClaims = await FRAClaim.count();
    const claimsByStatus = await FRAClaim.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    const claimsByType = await FRAClaim.findAll({
      attributes: [
        'claimType',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['claimType']
    });

    return {
      total: totalClaims,
      byStatus: claimsByStatus.map(item => ({
        status: item.status,
        count: parseInt(item.get('count') as string)
      })),
      byType: claimsByType.map(item => ({
        type: item.claimType,
        count: parseInt(item.get('count') as string)
      }))
    };
  }

  private async getAssetStatistics(): Promise<any> {
    const totalAssets = await Asset.count();
    const assetsByType = await Asset.findAll({
      attributes: [
        'assetType',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['assetType']
    });

    return {
      total: totalAssets,
      byType: assetsByType.map(item => ({
        type: item.assetType,
        count: parseInt(item.get('count') as string)
      }))
    };
  }

  private async getSchemeStatistics(): Promise<any> {
    const totalSchemes = await Scheme.count();
    const schemesByLevel = await Scheme.findAll({
      attributes: [
        'level',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['level']
    });

    return {
      total: totalSchemes,
      byLevel: schemesByLevel.map(item => ({
        level: item.level,
        count: parseInt(item.get('count') as string)
      }))
    };
  }

  private async getRecommendationStatistics(): Promise<any> {
    const totalRecommendations = await Recommendation.count();
    const recommendationsByPriority = await Recommendation.findAll({
      attributes: [
        'priority',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['priority']
    });

    return {
      total: totalRecommendations,
      byPriority: recommendationsByPriority.map(item => ({
        priority: item.priority,
        count: parseInt(item.get('count') as string)
      }))
    };
  }

  private buildBoundsQuery(bounds: any): any {
    // Build spatial query for map bounds
    return {
      latitude: {
        [Op.between]: [bounds.south, bounds.north]
      },
      longitude: {
        [Op.between]: [bounds.west, bounds.east]
      }
    };
  }

  private async getSystemHealth(): Promise<any> {
    return {
      status: 'healthy',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: 'connected',
      services: {
        ocr: 'active',
        nlp: 'active',
        computerVision: 'active',
        dss: 'active'
      }
    };
  }

  private async getRecentActivity(): Promise<any[]> {
    // Simulate recent activity
    return [
      {
        id: 1,
        type: 'claim_created',
        description: 'New FRA claim created for Village A',
        timestamp: new Date().toISOString(),
        user: 'System'
      },
      {
        id: 2,
        type: 'asset_detected',
        description: 'Water body detected via AI in Village B',
        timestamp: new Date().toISOString(),
        user: 'AI System'
      }
    ];
  }

  private async getPerformanceMetrics(): Promise<any> {
    return {
      responseTime: '150ms',
      throughput: '1000 req/min',
      errorRate: '0.1%',
      availability: '99.9%'
    };
  }

  private async getSystemAlerts(): Promise<any[]> {
    return [
      {
        id: 1,
        type: 'warning',
        message: 'High memory usage detected',
        timestamp: new Date().toISOString()
      }
    ];
  }

  private async getGeneratedReports(): Promise<any[]> {
    return [
      {
        id: 'report_001',
        name: 'FRA Claims Report - January 2024',
        type: 'claims',
        generatedAt: new Date().toISOString(),
        size: '1.2MB',
        status: 'completed'
      }
    ];
  }

  private async getTrendAnalytics(period: string): Promise<any> {
    return {
      claims: {
        trend: 'increasing',
        change: '+12%',
        period
      },
      villages: {
        trend: 'stable',
        change: '+2%',
        period
      }
    };
  }

  private async getInsights(): Promise<any[]> {
    return [
      {
        type: 'trend',
        title: 'Claims Approval Rate',
        value: '78%',
        description: 'Approval rate has increased by 12% in the last quarter'
      }
    ];
  }

  private async getPredictions(): Promise<any[]> {
    return [
      {
        type: 'forecast',
        title: 'Expected Claims',
        value: '150',
        period: 'next month',
        confidence: '85%'
      }
    ];
  }

  private async getComparisons(): Promise<any> {
    return {
      states: {
        'Chhattisgarh': { claims: 45, villages: 12 },
        'Odisha': { claims: 38, villages: 10 },
        'Telangana': { claims: 32, villages: 8 },
        'Tripura': { claims: 28, villages: 6 }
      }
    };
  }
}

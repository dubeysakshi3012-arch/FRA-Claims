import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { Recommendation } from '../models/Recommendation';
import { Village } from '../models/Village';
import { Scheme } from '../models/Scheme';
import { DSSService } from '../services/dssService';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class RecommendationController {
  private dssService: DSSService;

  constructor() {
    this.dssService = new DSSService();
  }

  async getAllRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10, priority, status, villageId, schemeId } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const whereClause: any = {};
      if (priority) whereClause.priority = priority;
      if (status) whereClause.status = status;
      if (villageId) whereClause.villageId = villageId;
      if (schemeId) whereClause.schemeId = schemeId;

      const { count, rows: recommendations } = await Recommendation.findAndCountAll({
        where: whereClause,
        limit: Number(limit),
        offset,
        order: [['confidenceScore', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          },
          {
            model: Scheme,
            as: 'scheme',
            attributes: ['id', 'name', 'code', 'level']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          recommendations,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching recommendations:', error);
      next(error);
    }
  }

  async getRecommendationById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const recommendation = await Recommendation.findByPk(id, {
        include: [
          {
            model: Village,
            as: 'village'
          },
          {
            model: Scheme,
            as: 'scheme'
          }
        ]
      });

      if (!recommendation) {
        throw createError('Recommendation not found', 404);
      }

      res.json({
        success: true,
        data: recommendation
      });
    } catch (error) {
      logger.error('Error fetching recommendation:', error);
      next(error);
    }
  }

  async searchRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q, priority, status, villageId, schemeId } = req.query;
      
      const whereClause: any = {};
      if (priority) whereClause.priority = priority;
      if (status) whereClause.status = status;
      if (villageId) whereClause.villageId = villageId;
      if (schemeId) whereClause.schemeId = schemeId;
      
      if (q) {
        whereClause[Op.or] = [
          { reasoning: { [Op.iLike]: `%${q}%` } },
          { reviewComments: { [Op.iLike]: `%${q}%` } }
        ];
      }

      const recommendations = await Recommendation.findAll({
        where: whereClause,
        limit: 20,
        order: [['confidenceScore', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          },
          {
            model: Scheme,
            as: 'scheme',
            attributes: ['id', 'name', 'code']
          }
        ]
      });

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      logger.error('Error searching recommendations:', error);
      next(error);
    }
  }

  async createRecommendation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const recommendationData = req.body;
      const recommendation = await Recommendation.create(recommendationData);

      res.status(201).json({
        success: true,
        data: recommendation,
        message: 'Recommendation created successfully'
      });
    } catch (error) {
      logger.error('Error creating recommendation:', error);
      next(error);
    }
  }

  async updateRecommendation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const recommendation = await Recommendation.findByPk(id);
      if (!recommendation) {
        throw createError('Recommendation not found', 404);
      }

      await recommendation.update(updateData);

      res.json({
        success: true,
        data: recommendation,
        message: 'Recommendation updated successfully'
      });
    } catch (error) {
      logger.error('Error updating recommendation:', error);
      next(error);
    }
  }

  async deleteRecommendation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const recommendation = await Recommendation.findByPk(id);
      if (!recommendation) {
        throw createError('Recommendation not found', 404);
      }

      await recommendation.destroy();

      res.json({
        success: true,
        message: 'Recommendation deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting recommendation:', error);
      next(error);
    }
  }

  async updateRecommendationStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, reviewComments, reviewedBy } = req.body;

      const recommendation = await Recommendation.findByPk(id);
      if (!recommendation) {
        throw createError('Recommendation not found', 404);
      }

      const updateData: any = { status };
      if (reviewComments) updateData.reviewComments = reviewComments;
      if (reviewedBy) updateData.reviewedBy = reviewedBy;
      if (status !== 'Pending') {
        updateData.reviewDate = new Date().toISOString();
      }

      await recommendation.update(updateData);

      res.json({
        success: true,
        data: recommendation,
        message: 'Recommendation status updated successfully'
      });
    } catch (error) {
      logger.error('Error updating recommendation status:', error);
      next(error);
    }
  }

  async getRecommendationsByVillage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { villageId } = req.params;
      const { priority, status } = req.query;

      const whereClause: any = { villageId };
      if (priority) whereClause.priority = priority;
      if (status) whereClause.status = status;

      const recommendations = await Recommendation.findAll({
        where: whereClause,
        order: [['confidenceScore', 'DESC']],
        include: [
          {
            model: Scheme,
            as: 'scheme',
            attributes: ['id', 'name', 'code', 'level', 'department']
          }
        ]
      });

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      logger.error('Error fetching recommendations by village:', error);
      next(error);
    }
  }

  async getRecommendationsByScheme(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { schemeId } = req.params;
      const { priority, status } = req.query;

      const whereClause: any = { schemeId };
      if (priority) whereClause.priority = priority;
      if (status) whereClause.status = status;

      const recommendations = await Recommendation.findAll({
        where: whereClause,
        order: [['confidenceScore', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district', 'tribalGroup']
          }
        ]
      });

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      logger.error('Error fetching recommendations by scheme:', error);
      next(error);
    }
  }

  async getRecommendationsByPriority(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { priority } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: recommendations } = await Recommendation.findAndCountAll({
        where: { priority },
        limit: Number(limit),
        offset,
        order: [['confidenceScore', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          },
          {
            model: Scheme,
            as: 'scheme',
            attributes: ['id', 'name', 'code']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          recommendations,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching recommendations by priority:', error);
      next(error);
    }
  }

  async generateRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { villageId } = req.body;

      if (!villageId) {
        throw createError('Village ID is required', 400);
      }

      // Use DSS service to generate recommendations
      const result = await this.dssService.generateRecommendations(villageId);

      // Save recommendations to database
      const savedRecommendations = [];
      for (const rec of result.recommendations) {
        const recommendation = await Recommendation.create({
          villageId,
          schemeId: rec.schemeId,
          priority: rec.priority,
          confidenceScore: rec.confidenceScore,
          reasoning: rec.reasoning,
          criteriaMatched: rec.criteriaMatched,
          estimatedBeneficiaries: rec.estimatedBeneficiaries,
          estimatedCost: rec.estimatedCost,
          expectedImpact: rec.expectedImpact,
          status: 'Pending',
          recommendedDate: new Date()
        } as any);
        savedRecommendations.push(recommendation);
      }

      res.json({
        success: true,
        data: {
          recommendations: savedRecommendations,
          confidence: result.confidence,
          reasoning: result.reasoning
        },
        message: `Generated ${savedRecommendations.length} recommendations`
      });
    } catch (error) {
      logger.error('Error generating recommendations:', error);
      next(error);
    }
  }

  async getRecommendationImpact(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const recommendation = await Recommendation.findByPk(id, {
        include: [
          {
            model: Village,
            as: 'village'
          },
          {
            model: Scheme,
            as: 'scheme'
          }
        ]
      });

      if (!recommendation) {
        throw createError('Recommendation not found', 404);
      }

      const impact = {
        recommendationId: recommendation.id,
        schemeName: recommendation.scheme?.name,
        villageName: recommendation.village?.name,
        impact: {
          economic: this.calculateEconomicImpact(recommendation),
          social: this.calculateSocialImpact(recommendation),
          environmental: this.calculateEnvironmentalImpact(recommendation),
          sustainability: this.calculateSustainabilityImpact(recommendation)
        },
        metrics: {
          estimatedBeneficiaries: recommendation.estimatedBeneficiaries,
          estimatedCost: recommendation.estimatedCost,
          expectedImpact: recommendation.expectedImpact,
          confidenceScore: recommendation.confidenceScore
        },
        timeline: {
          implementation: '3-6 months',
          impact: '6-12 months',
          sustainability: '2-3 years'
        },
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: impact
      });
    } catch (error) {
      logger.error('Error getting recommendation impact:', error);
      next(error);
    }
  }

  private calculateEconomicImpact(recommendation: Recommendation): any {
    return {
      score: 75,
      description: 'Positive economic impact through direct benefits and employment generation',
      factors: ['Direct financial support', 'Employment opportunities', 'Asset creation']
    };
  }

  private calculateSocialImpact(recommendation: Recommendation): any {
    return {
      score: 85,
      description: 'High social impact through improved living conditions and community development',
      factors: ['Improved access to services', 'Community empowerment', 'Social inclusion']
    };
  }

  private calculateEnvironmentalImpact(recommendation: Recommendation): any {
    return {
      score: 60,
      description: 'Moderate environmental impact with potential for positive outcomes',
      factors: ['Sustainable resource use', 'Environmental conservation', 'Climate resilience']
    };
  }

  private calculateSustainabilityImpact(recommendation: Recommendation): any {
    return {
      score: 70,
      description: 'Good sustainability potential with proper implementation and monitoring',
      factors: ['Long-term benefits', 'Community ownership', 'Institutional support']
    };
  }
}

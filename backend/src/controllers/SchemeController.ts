import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { Scheme } from '../models/Scheme';
import { Recommendation } from '../models/Recommendation';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class SchemeController {
  async getAllSchemes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10, level, department, status } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const whereClause: any = {};
      if (level) whereClause.level = level;
      if (department) whereClause.department = department;
      if (status) whereClause.status = status;

      const { count, rows: schemes } = await Scheme.findAndCountAll({
        where: whereClause,
        limit: Number(limit),
        offset,
        order: [['name', 'ASC']]
      });

      res.json({
        success: true,
        data: {
          schemes,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching schemes:', error);
      next(error);
    }
  }

  async getSchemeById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const scheme = await Scheme.findByPk(id, {
        include: [
          {
            model: Recommendation,
            as: 'recommendations',
            limit: 10
          }
        ]
      });

      if (!scheme) {
        throw createError('Scheme not found', 404);
      }

      res.json({
        success: true,
        data: scheme
      });
    } catch (error) {
      logger.error('Error fetching scheme:', error);
      next(error);
    }
  }

  async searchSchemes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q, level, department, status } = req.query;
      
      const whereClause: any = {};
      if (level) whereClause.level = level;
      if (department) whereClause.department = department;
      if (status) whereClause.status = status;
      
      if (q) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { code: { [Op.iLike]: `%${q}%` } }
        ];
      }

      const schemes = await Scheme.findAll({
        where: whereClause,
        limit: 20,
        order: [['name', 'ASC']]
      });

      res.json({
        success: true,
        data: schemes
      });
    } catch (error) {
      logger.error('Error searching schemes:', error);
      next(error);
    }
  }

  async createScheme(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const schemeData = req.body;
      const scheme = await Scheme.create(schemeData);

      res.status(201).json({
        success: true,
        data: scheme,
        message: 'Scheme created successfully'
      });
    } catch (error) {
      logger.error('Error creating scheme:', error);
      next(error);
    }
  }

  async updateScheme(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const scheme = await Scheme.findByPk(id);
      if (!scheme) {
        throw createError('Scheme not found', 404);
      }

      await scheme.update(updateData);

      res.json({
        success: true,
        data: scheme,
        message: 'Scheme updated successfully'
      });
    } catch (error) {
      logger.error('Error updating scheme:', error);
      next(error);
    }
  }

  async deleteScheme(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const scheme = await Scheme.findByPk(id);
      if (!scheme) {
        throw createError('Scheme not found', 404);
      }

      await scheme.destroy();

      res.json({
        success: true,
        message: 'Scheme deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting scheme:', error);
      next(error);
    }
  }

  async updateSchemeStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const scheme = await Scheme.findByPk(id);
      if (!scheme) {
        throw createError('Scheme not found', 404);
      }

      await scheme.update({ status });

      res.json({
        success: true,
        data: scheme,
        message: 'Scheme status updated successfully'
      });
    } catch (error) {
      logger.error('Error updating scheme status:', error);
      next(error);
    }
  }

  async getSchemesByLevel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { level } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: schemes } = await Scheme.findAndCountAll({
        where: { level },
        limit: Number(limit),
        offset,
        order: [['name', 'ASC']]
      });

      res.json({
        success: true,
        data: {
          schemes,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching schemes by level:', error);
      next(error);
    }
  }

  async getSchemesByDepartment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { department } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: schemes } = await Scheme.findAndCountAll({
        where: { department },
        limit: Number(limit),
        offset,
        order: [['name', 'ASC']]
      });

      res.json({
        success: true,
        data: {
          schemes,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching schemes by department:', error);
      next(error);
    }
  }

  async getSchemesByStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: schemes } = await Scheme.findAndCountAll({
        where: { status },
        limit: Number(limit),
        offset,
        order: [['name', 'ASC']]
      });

      res.json({
        success: true,
        data: {
          schemes,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching schemes by status:', error);
      next(error);
    }
  }

  async getSchemeBeneficiaries(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const scheme = await Scheme.findByPk(id);
      if (!scheme) {
        throw createError('Scheme not found', 404);
      }

      // Get recommendations for this scheme
      const recommendations = await Recommendation.findAll({
        where: { schemeId: id },
        include: ['village']
      });

      const beneficiaries = {
        schemeId: scheme.id,
        schemeName: scheme.name,
        totalBeneficiaries: scheme.totalBeneficiaries || 0,
        activeBeneficiaries: scheme.activeBeneficiaries || 0,
        recommendations: recommendations.map(rec => ({
          villageId: rec.villageId,
          villageName: rec.village?.name,
          estimatedBeneficiaries: rec.estimatedBeneficiaries,
          priority: rec.priority,
          status: rec.status
        })),
        summary: {
          totalVillages: recommendations.length,
          highPriority: recommendations.filter(r => r.priority === 'High').length,
          mediumPriority: recommendations.filter(r => r.priority === 'Medium').length,
          lowPriority: recommendations.filter(r => r.priority === 'Low').length
        }
      };

      res.json({
        success: true,
        data: beneficiaries
      });
    } catch (error) {
      logger.error('Error fetching scheme beneficiaries:', error);
      next(error);
    }
  }

  async getSchemePerformance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const scheme = await Scheme.findByPk(id);
      if (!scheme) {
        throw createError('Scheme not found', 404);
      }

      // Get performance metrics
      const performance = {
        schemeId: scheme.id,
        schemeName: scheme.name,
        metrics: {
          budgetUtilization: scheme.budgetUtilized && scheme.budgetAllocated 
            ? (scheme.budgetUtilized / scheme.budgetAllocated) * 100 
            : 0,
          successRate: scheme.successRate || 0,
          totalBeneficiaries: scheme.totalBeneficiaries || 0,
          activeBeneficiaries: scheme.activeBeneficiaries || 0,
          coverage: scheme.coverage || {}
        },
        trends: {
          budgetTrend: 'increasing',
          beneficiaryTrend: 'stable',
          successTrend: 'improving'
        },
        recommendations: [
          'Increase budget allocation for next quarter',
          'Expand coverage to more villages',
          'Improve beneficiary engagement'
        ],
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        data: performance
      });
    } catch (error) {
      logger.error('Error fetching scheme performance:', error);
      next(error);
    }
  }
}

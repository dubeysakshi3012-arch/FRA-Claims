import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { FRAClaim } from '../models/FRAClaim';
import { ClaimHolder } from '../models/ClaimHolder';
import { Village } from '../models/Village';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

export class ClaimController {
  async getAllClaims(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10, status, claimType, villageId } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const whereClause: any = {};
      if (status) whereClause.status = status;
      if (claimType) whereClause.claimType = claimType;
      if (villageId) whereClause.villageId = villageId;

      const { count, rows: claims } = await FRAClaim.findAndCountAll({
        where: whereClause,
        limit: Number(limit),
        offset,
        order: [['claimDate', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district', 'tribalGroup']
          },
          {
            model: ClaimHolder,
            as: 'claimHolder',
            attributes: ['id', 'fullName', 'tribe', 'mobileNumber']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          claims,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching claims:', error);
      next(error);
    }
  }

  async getClaimById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const claim = await FRAClaim.findByPk(id, {
        include: [
          {
            model: Village,
            as: 'village'
          },
          {
            model: ClaimHolder,
            as: 'claimHolder'
          }
        ]
      });

      if (!claim) {
        throw createError('Claim not found', 404);
      }

      res.json({
        success: true,
        data: claim
      });
    } catch (error) {
      logger.error('Error fetching claim:', error);
      next(error);
    }
  }

  async searchClaims(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q, status, claimType, villageId } = req.query;
      
      const whereClause: any = {};
      if (status) whereClause.status = status;
      if (claimType) whereClause.claimType = claimType;
      if (villageId) whereClause.villageId = villageId;
      
      if (q) {
        whereClause[Op.or] = [
          { claimNumber: { [Op.iLike]: `%${q}%` } },
          { pattaNumber: { [Op.iLike]: `%${q}%` } },
          { landDescription: { [Op.iLike]: `%${q}%` } }
        ];
      }

      const claims = await FRAClaim.findAll({
        where: whereClause,
        limit: 20,
        order: [['claimDate', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          },
          {
            model: ClaimHolder,
            as: 'claimHolder',
            attributes: ['id', 'fullName', 'tribe']
          }
        ]
      });

      res.json({
        success: true,
        data: claims
      });
    } catch (error) {
      logger.error('Error searching claims:', error);
      next(error);
    }
  }

  async createClaim(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const claimData = req.body;
      
      // Generate claim number if not provided
      if (!claimData.claimNumber) {
        const count = await FRAClaim.count();
        claimData.claimNumber = `FRA/${new Date().getFullYear()}/${String(count + 1).padStart(3, '0')}`;
      }

      const claim = await FRAClaim.create(claimData);

      res.status(201).json({
        success: true,
        data: claim,
        message: 'Claim created successfully'
      });
    } catch (error) {
      logger.error('Error creating claim:', error);
      next(error);
    }
  }

  async updateClaim(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const claim = await FRAClaim.findByPk(id);
      if (!claim) {
        throw createError('Claim not found', 404);
      }

      await claim.update(updateData);

      res.json({
        success: true,
        data: claim,
        message: 'Claim updated successfully'
      });
    } catch (error) {
      logger.error('Error updating claim:', error);
      next(error);
    }
  }

  async deleteClaim(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const claim = await FRAClaim.findByPk(id);
      if (!claim) {
        throw createError('Claim not found', 404);
      }

      await claim.destroy();

      res.json({
        success: true,
        message: 'Claim deleted successfully'
      });
    } catch (error) {
      logger.error('Error deleting claim:', error);
      next(error);
    }
  }

  async updateClaimStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, remarks, verificationOfficer } = req.body;

      const claim = await FRAClaim.findByPk(id);
      if (!claim) {
        throw createError('Claim not found', 404);
      }

      const updateData: any = { status };
      if (remarks) updateData.remarks = remarks;
      if (verificationOfficer) updateData.verificationOfficer = verificationOfficer;
      if (status === 'Approved') {
        updateData.approvalDate = new Date();
        updateData.verificationDate = new Date();
      }

      await claim.update(updateData);

      res.json({
        success: true,
        data: claim,
        message: 'Claim status updated successfully'
      });
    } catch (error) {
      logger.error('Error updating claim status:', error);
      next(error);
    }
  }

  async verifyClaim(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { verificationDetails, verificationOfficer, remarks } = req.body;

      const claim = await FRAClaim.findByPk(id);
      if (!claim) {
        throw createError('Claim not found', 404);
      }

      await claim.update({
        verificationDetails,
        verificationOfficer,
        verificationDate: new Date(),
        remarks: remarks || claim.remarks
      });

      res.json({
        success: true,
        data: claim,
        message: 'Claim verified successfully'
      });
    } catch (error) {
      logger.error('Error verifying claim:', error);
      next(error);
    }
  }

  async getClaimsByStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: claims } = await FRAClaim.findAndCountAll({
        where: { status },
        limit: Number(limit),
        offset,
        order: [['claimDate', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          },
          {
            model: ClaimHolder,
            as: 'claimHolder',
            attributes: ['id', 'fullName', 'tribe']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          claims,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching claims by status:', error);
      next(error);
    }
  }

  async getClaimsByType(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { type } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: claims } = await FRAClaim.findAndCountAll({
        where: { claimType: type },
        limit: Number(limit),
        offset,
        order: [['claimDate', 'DESC']],
        include: [
          {
            model: Village,
            as: 'village',
            attributes: ['id', 'name', 'state', 'district']
          },
          {
            model: ClaimHolder,
            as: 'claimHolder',
            attributes: ['id', 'fullName', 'tribe']
          }
        ]
      });

      res.json({
        success: true,
        data: {
          claims,
          pagination: {
            currentPage: Number(page),
            totalPages: Math.ceil(count / Number(limit)),
            totalItems: count,
            itemsPerPage: Number(limit)
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching claims by type:', error);
      next(error);
    }
  }

  async getClaimDocuments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const claim = await FRAClaim.findByPk(id);
      if (!claim) {
        throw createError('Claim not found', 404);
      }

      // In a real implementation, this would fetch actual document files
      const documents = {
        supportingDocuments: claim.supportingDocuments,
        verificationDocuments: claim.verificationDetails?.documents || []
      };

      res.json({
        success: true,
        data: documents
      });
    } catch (error) {
      logger.error('Error fetching claim documents:', error);
      next(error);
    }
  }
}

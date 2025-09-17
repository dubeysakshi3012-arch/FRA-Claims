import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { createError } from './errorHandler';

// Village validation schema (flexible for development)
const villageSchema = Joi.object({
  name: Joi.string().required().max(100),
  state: Joi.string().required().max(50),
  district: Joi.string().required().max(50),
  block: Joi.string().optional().max(50),
  panchayat: Joi.string().optional().max(50),
  pincode: Joi.number().optional().min(100000).max(999999),
  tribalGroup: Joi.string().optional().max(20),
  population: Joi.number().integer().min(0).optional(),
  totalHouseholds: Joi.number().integer().min(0).optional(),
  tribalHouseholds: Joi.number().integer().min(0).optional(),
  latitude: Joi.number().min(-90).max(90).optional(),
  longitude: Joi.number().min(-180).max(180).optional(),
  totalArea: Joi.number().min(0).optional(),
  forestArea: Joi.number().min(0).optional(),
  agriculturalArea: Joi.number().min(0).optional(),
  waterAvailability: Joi.string().valid('High', 'Medium', 'Low').optional(),
  connectivityStatus: Joi.string().valid('Good', 'Moderate', 'Poor').optional(),
  infrastructureDetails: Joi.string().optional(),
  // Additional fields from our form
  area: Joi.number().min(0).optional(),
  electricityAvailability: Joi.string().valid('High', 'Medium', 'Low').optional(),
  roadConnectivity: Joi.string().valid('High', 'Medium', 'Low').optional(),
  nearestHospital: Joi.string().optional(),
  nearestSchool: Joi.string().optional(),
  description: Joi.string().optional()
});

// FRA Claim validation schema (flexible for development)
const claimSchema = Joi.object({
  villageId: Joi.number().integer().positive().optional(),
  claimHolderId: Joi.number().integer().positive().optional(),
  claimNumber: Joi.string().optional().max(50),
  claimType: Joi.string().valid('Individual', 'Community', 'CFR', 'Habitation', 'Traditional Rights').required(),
  claimedArea: Joi.number().min(0).optional(),
  landType: Joi.string().valid('Forest Land', 'Revenue Land', 'Common Land').optional(),
  landDescription: Joi.string().optional(),
  surveyNumber: Joi.string().optional().max(100),
  khataNumber: Joi.string().optional().max(100),
  plotNumber: Joi.string().optional().max(100),
  remarks: Joi.string().optional(),
  // Additional fields from our form
  claimantName: Joi.string().required().max(100),
  claimantId: Joi.string().optional().max(50),
  area: Joi.number().min(0).optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid('Pending', 'Under Review', 'Approved', 'Rejected', 'On Hold').optional(),
  priority: Joi.string().valid('Low', 'Medium', 'High', 'Urgent').optional(),
  estimatedValue: Joi.number().min(0).optional(),
  submissionDate: Joi.date().optional(),
  expectedResolutionDate: Joi.date().optional(),
  supportingDocuments: Joi.string().optional()
});

// Asset validation schema (flexible for development)
const assetSchema = Joi.object({
  villageId: Joi.number().integer().positive().optional(),
  assetType: Joi.string().valid('Agricultural Land', 'Forest', 'Water Body', 'Road', 'Building', 'Infrastructure', 'Community Land', 'Grazing Land').optional(),
  assetName: Joi.string().optional().max(100),
  description: Joi.string().optional(),
  area: Joi.number().min(0).optional(),
  unit: Joi.string().valid('hectares', 'square meters', 'kilometers').optional(),
  latitude: Joi.number().min(-90).max(90).optional(),
  longitude: Joi.number().min(-180).max(180).optional(),
  condition: Joi.string().valid('Excellent', 'Good', 'Fair', 'Poor', 'Critical').optional(),
  ownership: Joi.string().valid('Individual', 'Community', 'Government', 'Private', 'Disputed').optional(),
  ownerName: Joi.string().optional().max(100),
  // Additional fields from our form
  name: Joi.string().required().max(100),
  type: Joi.string().valid('Agricultural Land', 'Forest', 'Water Body', 'Road', 'Building', 'Infrastructure', 'Community Land', 'Grazing Land').optional(),
  status: Joi.string().valid('Active', 'Inactive', 'Under Maintenance', 'Disputed').optional(),
  value: Joi.number().min(0).optional(),
  lastMaintenanceDate: Joi.date().optional(),
  nextMaintenanceDate: Joi.date().optional(),
  responsiblePerson: Joi.string().optional(),
  contactNumber: Joi.string().optional(),
  remarks: Joi.string().optional()
});

// Scheme validation schema (flexible for development)
const schemeSchema = Joi.object({
  name: Joi.string().required().max(100),
  code: Joi.string().optional().max(20),
  level: Joi.string().valid('Central', 'State', 'District', 'Block', 'Village').required(),
  department: Joi.string().optional().max(50),
  description: Joi.string().required(),
  objectives: Joi.string().optional(),
  targetBeneficiaries: Joi.string().optional(),
  budgetAllocated: Joi.number().min(0).optional(),
  budgetUtilized: Joi.number().min(0).optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  status: Joi.string().valid('Planning', 'Active', 'Paused', 'Completed', 'Cancelled').optional(),
  eligibilityCriteria: Joi.object().optional(),
  benefits: Joi.object().optional(),
  applicationProcess: Joi.string().optional(),
  requiredDocuments: Joi.string().optional(),
  contactInformation: Joi.string().optional(),
  website: Joi.string().uri().optional(),
  // Additional fields from our form
  targetVillages: Joi.number().min(0).optional(),
  budget: Joi.number().min(0).optional(),
  priority: Joi.string().valid('Low', 'Medium', 'High', 'Critical').optional(),
  implementingAgency: Joi.string().optional(),
  contactPerson: Joi.string().optional(),
  contactNumber: Joi.string().optional(),
  expectedOutcomes: Joi.string().optional(),
  remarks: Joi.string().optional()
});

// Recommendation validation schema (flexible for development)
const recommendationSchema = Joi.object({
  villageId: Joi.number().integer().positive().optional(),
  schemeId: Joi.number().integer().positive().optional(),
  priority: Joi.string().valid('High', 'Medium', 'Low', 'Critical').required(),
  confidenceScore: Joi.number().min(0).max(100).optional(),
  reasoning: Joi.string().optional(),
  criteriaMatched: Joi.object().optional(),
  estimatedBeneficiaries: Joi.number().integer().min(0).optional(),
  estimatedCost: Joi.number().min(0).optional(),
  expectedImpact: Joi.number().min(0).max(100).optional(),
  // Additional fields from our form
  title: Joi.string().required().max(100),
  description: Joi.string().required(),
  category: Joi.string().valid('Infrastructure', 'Water Supply', 'Electricity', 'Road Connectivity', 'Healthcare', 'Education', 'Agriculture', 'Forest Rights', 'Livelihood', 'Other').required(),
  targetVillage: Joi.string().optional(),
  implementationTimeframe: Joi.string().optional(),
  responsibleAgency: Joi.string().optional(),
  contactPerson: Joi.string().optional(),
  contactNumber: Joi.string().optional(),
  expectedBenefits: Joi.string().optional(),
  implementationSteps: Joi.string().optional(),
  successMetrics: Joi.string().optional(),
  remarks: Joi.string().optional(),
  recommendedDate: Joi.date().optional()
});

// Validation middleware factory
const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body);
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      next(createError(`Validation error: ${errorMessage}`, 400));
    } else {
      next();
    }
  };
};

// Export validation middlewares
export const validateVillage = validate(villageSchema);
export const validateClaim = validate(claimSchema);
export const validateAsset = validate(assetSchema);
export const validateScheme = validate(schemeSchema);
export const validateRecommendation = validate(recommendationSchema);

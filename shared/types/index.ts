// Common types shared between frontend and backend

export interface Village {
  id: number;
  name: string;
  state: string;
  district: string;
  block: string;
  panchayat: string;
  pincode: string;
  tribalGroup: string;
  population: number;
  totalHouseholds: number;
  tribalHouseholds: number;
  latitude: number;
  longitude: number;
  geometry?: any;
  totalArea: number;
  forestArea: number;
  agriculturalArea: number;
  waterAvailability: 'High' | 'Medium' | 'Low';
  connectivityStatus: 'Good' | 'Moderate' | 'Poor';
  infrastructureDetails?: string;
  additionalData?: any;
  createdAt: string;
  updatedAt: string;
}

export interface FRAClaim {
  id: number;
  villageId: number;
  claimHolderId: number;
  claimNumber: string;
  claimType: 'Individual' | 'Community' | 'CFR';
  status: 'Pending' | 'Approved' | 'Rejected' | 'Under Review';
  claimedArea: number;
  approvedArea?: number;
  claimDate: string;
  approvalDate?: string;
  pattaNumber?: string;
  landType: 'Forest Land' | 'Revenue Land' | 'Common Land';
  landDescription?: string;
  coordinates?: any;
  surveyNumber?: string;
  khataNumber?: string;
  plotNumber?: string;
  remarks?: string;
  supportingDocuments?: string;
  verificationDetails?: any;
  verificationOfficer?: string;
  verificationDate?: string;
  additionalData?: any;
  createdAt: string;
  updatedAt: string;
  village?: Village;
  claimHolder?: ClaimHolder;
}

export interface ClaimHolder {
  id: number;
  fullName: string;
  fatherName?: string;
  motherName?: string;
  gender: string;
  dateOfBirth: string;
  tribe: string;
  caste?: string;
  religion?: string;
  maritalStatus?: string;
  occupation?: string;
  mobileNumber?: string;
  email?: string;
  aadhaarNumber?: string;
  rationCardNumber?: string;
  voterIdNumber?: string;
  address?: string;
  pincode?: string;
  bankAccountNumber?: string;
  bankName?: string;
  ifscCode?: string;
  familySize?: number;
  annualIncome?: number;
  educationLevel?: string;
  isHeadOfFamily: boolean;
  familyHeadName?: string;
  familyMembers?: any;
  photoPath?: string;
  signaturePath?: string;
  additionalData?: any;
  createdAt: string;
  updatedAt: string;
}

export interface Asset {
  id: number;
  villageId: number;
  assetType: 'Agricultural Land' | 'Forest' | 'Water Body' | 'Road' | 'Building' | 'Infrastructure';
  assetName: string;
  description?: string;
  area: number;
  unit: 'hectares' | 'square meters' | 'kilometers';
  latitude: number;
  longitude: number;
  geometry?: any;
  condition: 'Good' | 'Fair' | 'Poor' | 'Critical';
  ownership: 'Individual' | 'Community' | 'Government' | 'Private';
  ownerName?: string;
  maintenanceStatus?: 'Well Maintained' | 'Requires Maintenance' | 'Critical';
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  satelliteImagePath?: string;
  groundPhotoPath?: string;
  aiAnalysisResults?: any;
  confidenceScore?: number;
  detectionMethod?: 'Satellite' | 'Ground Survey' | 'AI Detection';
  detectionDate: string;
  detectedBy?: string;
  metadata?: any;
  isVerified: boolean;
  verifiedBy?: string;
  verifiedDate?: string;
  additionalData?: any;
  createdAt: string;
  updatedAt: string;
  village?: Village;
}

export interface Scheme {
  id: number;
  name: string;
  code: string;
  level: 'Central' | 'State' | 'District' | 'Local';
  department: string;
  description: string;
  objectives?: string;
  targetBeneficiaries?: string;
  budgetAllocated?: number;
  budgetUtilized?: number;
  startDate: string;
  endDate?: string;
  status: 'Active' | 'Inactive' | 'Completed' | 'Suspended';
  eligibilityCriteria?: any;
  benefits?: any;
  applicationProcess?: string;
  requiredDocuments?: string;
  contactInformation?: string;
  website?: string;
  coverage?: any;
  totalBeneficiaries?: number;
  activeBeneficiaries?: number;
  successRate?: number;
  performanceMetrics?: any;
  additionalData?: any;
  createdAt: string;
  updatedAt: string;
}

export interface Recommendation {
  id: number;
  villageId: number;
  schemeId: number;
  priority: 'High' | 'Medium' | 'Low';
  confidenceScore: number;
  reasoning: string;
  criteriaMatched?: any;
  estimatedBeneficiaries?: number;
  estimatedCost?: number;
  expectedImpact?: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Implemented';
  recommendedDate: string;
  reviewDate?: string;
  reviewedBy?: string;
  reviewComments?: string;
  implementationDate?: string;
  implementedBy?: string;
  implementationNotes?: string;
  performanceMetrics?: any;
  additionalData?: any;
  createdAt: string;
  updatedAt: string;
  village?: Village;
  scheme?: Scheme;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    stack?: string;
  };
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

// Filter and search types
export interface VillageFilters {
  state?: string;
  district?: string;
  tribalGroup?: string;
  waterAvailability?: string;
  connectivityStatus?: string;
}

export interface ClaimFilters {
  status?: string;
  claimType?: string;
  villageId?: number;
  claimHolderId?: number;
}

export interface AssetFilters {
  assetType?: string;
  condition?: string;
  ownership?: string;
  villageId?: number;
}

export interface SchemeFilters {
  level?: string;
  department?: string;
  status?: string;
}

export interface RecommendationFilters {
  priority?: string;
  status?: string;
  villageId?: number;
  schemeId?: number;
}

// Map and GIS types
export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MapMarker {
  id: string;
  position: [number, number];
  type: 'village' | 'claim' | 'asset' | 'scheme';
  data: any;
  popup?: string;
}

export interface MapLayer {
  id: string;
  name: string;
  type: 'marker' | 'polygon' | 'line';
  visible: boolean;
  data: any[];
  style?: any;
}

// Dashboard and analytics types
export interface DashboardStats {
  totalVillages: number;
  totalClaims: number;
  totalAssets: number;
  totalSchemes: number;
  totalRecommendations: number;
  approvedClaims: number;
  pendingClaims: number;
  rejectedClaims: number;
  highPriorityRecommendations: number;
  mediumPriorityRecommendations: number;
  lowPriorityRecommendations: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
}

// Form types
export interface VillageFormData {
  name: string;
  state: string;
  district: string;
  block: string;
  panchayat: string;
  pincode: string;
  tribalGroup: string;
  population: number;
  totalHouseholds: number;
  tribalHouseholds: number;
  latitude: number;
  longitude: number;
  totalArea: number;
  forestArea: number;
  agriculturalArea: number;
  waterAvailability: string;
  connectivityStatus: string;
  infrastructureDetails?: string;
}

export interface ClaimFormData {
  villageId: number;
  claimHolderId: number;
  claimNumber: string;
  claimType: string;
  claimedArea: number;
  landType: string;
  landDescription?: string;
  surveyNumber?: string;
  khataNumber?: string;
  plotNumber?: string;
  remarks?: string;
}

// AI/ML types
export interface OCRResult {
  text: string;
  confidence: number;
  boundingBoxes?: any[];
}

export interface LandUseClassification {
  class: string;
  confidence: number;
  area: number;
  coordinates: any[];
}

export interface AssetDetectionResult {
  type: string;
  confidence: number;
  area: number;
  coordinates: any[];
  metadata: any;
}

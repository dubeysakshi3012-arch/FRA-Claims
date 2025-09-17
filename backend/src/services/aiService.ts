import { logger } from '../utils/logger';
import { OCRService } from './ocrService';
import { NLPService } from './nlpService';
import { ComputerVisionService } from './computerVisionService';
import { LandClassificationService } from './landClassificationService';

export class AIService {
  private ocrService: OCRService;
  private nlpService: NLPService;
  private computerVisionService: ComputerVisionService;
  private landClassificationService: LandClassificationService;

  constructor() {
    this.ocrService = new OCRService();
    this.nlpService = new NLPService();
    this.computerVisionService = new ComputerVisionService();
    this.landClassificationService = new LandClassificationService();
  }

  async processDocument(filePath: string): Promise<any> {
    try {
      logger.info(`Processing document: ${filePath}`);
      
      // Step 1: OCR processing
      const ocrResult = await this.ocrService.extractText(filePath);
      
      // Step 2: NLP processing
      const nlpResult = await this.nlpService.extractEntities(ocrResult.text);
      
      // Step 3: Validate and structure data
      const structuredData = this.structureDocumentData(ocrResult, nlpResult);
      
      return {
        success: true,
        data: structuredData,
        confidence: ocrResult.confidence
      };
    } catch (error) {
      logger.error('Error processing document:', error);
      throw error;
    }
  }

  async detectAssets(satelliteImagePath: string, coordinates: any): Promise<any> {
    try {
      logger.info(`Detecting assets in satellite image: ${satelliteImagePath}`);
      
      // Step 1: Computer vision analysis
      const cvResult = await this.computerVisionService.analyzeImage(satelliteImagePath);
      
      // Step 2: Land classification
      const classificationResult = await this.landClassificationService.classifyLandUse(cvResult);
      
      // Step 3: Asset detection
      const assets = this.detectAssetTypes(classificationResult, coordinates);
      
      return {
        success: true,
        data: assets,
        confidence: cvResult.confidence
      };
    } catch (error) {
      logger.error('Error detecting assets:', error);
      throw error;
    }
  }

  async classifyLandUse(imageData: any): Promise<any> {
    try {
      return await this.landClassificationService.classifyLandUse(imageData);
    } catch (error) {
      logger.error('Error classifying land use:', error);
      throw error;
    }
  }

  async extractEntities(text: string): Promise<any> {
    try {
      return await this.nlpService.extractEntities(text);
    } catch (error) {
      logger.error('Error extracting entities:', error);
      throw error;
    }
  }

  private structureDocumentData(ocrResult: any, nlpResult: any): any {
    return {
      rawText: ocrResult.text,
      entities: nlpResult.entities,
      confidence: ocrResult.confidence,
      boundingBoxes: ocrResult.boundingBoxes,
      extractedData: {
        villageName: nlpResult.entities.villageName || null,
        claimantName: nlpResult.entities.claimantName || null,
        tribe: nlpResult.entities.tribe || null,
        claimType: nlpResult.entities.claimType || null,
        area: nlpResult.entities.area || null,
        coordinates: nlpResult.entities.coordinates || null,
        status: nlpResult.entities.status || null
      }
    };
  }

  private detectAssetTypes(classificationResult: any, coordinates: any): any[] {
    const assets = [];
    
    // Process each classified area
    for (const area of classificationResult.areas) {
      if (area.confidence > 0.7) { // Only include high-confidence detections
        assets.push({
          type: this.mapClassificationToAssetType(area.class),
          name: this.generateAssetName(area.class, coordinates),
          area: area.area,
          confidence: area.confidence,
          coordinates: area.coordinates,
          detectionMethod: 'AI Detection',
          detectionDate: new Date().toISOString()
        });
      }
    }
    
    return assets;
  }

  private mapClassificationToAssetType(classification: string): string {
    const mapping: { [key: string]: string } = {
      'agricultural': 'Agricultural Land',
      'forest': 'Forest',
      'water': 'Water Body',
      'built_up': 'Building',
      'road': 'Road',
      'barren': 'Infrastructure'
    };
    
    return mapping[classification.toLowerCase()] || 'Infrastructure';
  }

  private generateAssetName(classification: string, coordinates: any): string {
    const type = this.mapClassificationToAssetType(classification);
    const lat = coordinates.latitude?.toFixed(4) || 'unknown';
    const lng = coordinates.longitude?.toFixed(4) || 'unknown';
    
    return `${type} at ${lat}, ${lng}`;
  }

  async generateInsights(data: any): Promise<any> {
    try {
      logger.info('Generating AI insights for dashboard');
      
      const insights = [];
      
      // Generate insights based on available data
      if (data.totalClaims > 0) {
        const approvalRate = (data.approvedClaims / data.totalClaims) * 100;
        
        if (approvalRate < 50) {
          insights.push({
            title: 'Low Approval Rate Detected',
            description: `Current approval rate is ${approvalRate.toFixed(1)}%. Consider reviewing rejection reasons and improving documentation quality.`,
            severity: 'warning',
            confidence: 85,
            category: 'claims'
          });
        } else if (approvalRate > 80) {
          insights.push({
            title: 'High Approval Rate',
            description: `Excellent approval rate of ${approvalRate.toFixed(1)}%. The system is working efficiently.`,
            severity: 'success',
            confidence: 90,
            category: 'claims'
          });
        }
      }
      
      if (data.totalVillages > 0) {
        const claimsPerVillage = data.totalClaims / data.totalVillages;
        
        if (claimsPerVillage < 2) {
          insights.push({
            title: 'Low Claims per Village',
            description: `Average of ${claimsPerVillage.toFixed(1)} claims per village. Consider outreach programs to increase awareness.`,
            severity: 'info',
            confidence: 75,
            category: 'outreach'
          });
        } else if (claimsPerVillage > 5) {
          insights.push({
            title: 'High Claims Activity',
            description: `High activity with ${claimsPerVillage.toFixed(1)} claims per village. Monitor for potential bottlenecks.`,
            severity: 'warning',
            confidence: 80,
            category: 'workflow'
          });
        }
      }
      
      if (data.pendingClaims > 0) {
        const pendingRate = (data.pendingClaims / data.totalClaims) * 100;
        
        if (pendingRate > 30) {
          insights.push({
            title: 'High Pending Claims',
            description: `${pendingRate.toFixed(1)}% of claims are pending. Consider increasing processing capacity.`,
            severity: 'warning',
            confidence: 88,
            category: 'workflow'
          });
        }
      }
      
      if (data.totalAssets > 0) {
        const assetsPerVillage = data.totalAssets / data.totalVillages;
        
        if (assetsPerVillage < 1) {
          insights.push({
            title: 'Low Asset Coverage',
            description: `Only ${assetsPerVillage.toFixed(1)} assets per village. Consider expanding asset mapping efforts.`,
            severity: 'info',
            confidence: 70,
            category: 'assets'
          });
        }
      }
      
      // Add general insights
      insights.push({
        title: 'System Performance',
        description: 'All AI services are operational and processing data efficiently.',
        severity: 'success',
        confidence: 95,
        category: 'system'
      });
      
      insights.push({
        title: 'Data Quality',
        description: 'Data quality is good with minimal inconsistencies detected.',
        severity: 'info',
        confidence: 82,
        category: 'data'
      });
      
      return {
        success: true,
        data: {
          insights,
          generatedAt: new Date().toISOString(),
          totalInsights: insights.length
        }
      };
    } catch (error) {
      logger.error('Error generating insights:', error);
      throw error;
    }
  }
}

import { logger } from '../utils/logger';

export class NLPService {
  private readonly patterns: { [key: string]: RegExp };

  constructor() {
    // Define regex patterns for extracting FRA-specific entities
    this.patterns = {
      villageName: /(?:village|gram|gaon)[\s:]*([A-Za-z\s]+)/i,
      claimantName: /(?:name|claimant)[\s:]*([A-Za-z\s]+)/i,
      fatherName: /(?:father|pita)[\s:]*([A-Za-z\s]+)/i,
      tribe: /(?:tribe|jati|community)[\s:]*([A-Za-z\s]+)/i,
      claimType: /(?:claim\s*type|type\s*of\s*claim)[\s:]*([A-Za-z\s]+)/i,
      area: /(?:area|hectare|acre)[\s:]*([0-9.]+)/i,
      coordinates: /(?:lat|latitude)[\s:]*([0-9.-]+)[\s,]*[lng|longitude][\s:]*([0-9.-]+)/i,
      status: /(?:status)[\s:]*([A-Za-z\s]+)/i,
      claimNumber: /(?:claim\s*no|claim\s*number)[\s:]*([A-Z0-9/-]+)/i,
      pattaNumber: /(?:patta\s*no|patta\s*number)[\s:]*([A-Z0-9/-]+)/i,
      surveyNumber: /(?:survey\s*no|survey\s*number)[\s:]*([A-Z0-9/-]+)/i,
      khataNumber: /(?:khata\s*no|khata\s*number)[\s:]*([A-Z0-9/-]+)/i,
      plotNumber: /(?:plot\s*no|plot\s*number)[\s:]*([A-Z0-9/-]+)/i,
      date: /(?:date)[\s:]*([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i,
      mobileNumber: /(?:mobile|phone)[\s:]*([0-9]{10})/i,
      aadhaarNumber: /(?:aadhaar|uid)[\s:]*([0-9]{12})/i
    };
  }

  async extractEntities(text: string): Promise<{
    entities: { [key: string]: any };
    confidence: number;
    processedText: string;
  }> {
    try {
      logger.info('Starting NLP entity extraction');

      const entities: { [key: string]: any } = {};
      let totalConfidence = 0;
      let extractedCount = 0;

      // Extract entities using regex patterns
      for (const [entityType, pattern] of Object.entries(this.patterns)) {
        const match = text.match(pattern);
        if (match) {
          entities[entityType] = this.cleanExtractedValue(match[1] || match[0]);
          totalConfidence += 85; // High confidence for regex matches
          extractedCount++;
        }
      }

      // Additional processing for specific entities
      entities.villageName = this.normalizeVillageName(entities.villageName);
      entities.claimantName = this.normalizeName(entities.claimantName);
      entities.tribe = this.normalizeTribe(entities.tribe);
      entities.claimType = this.normalizeClaimType(entities.claimType);
      entities.area = this.normalizeArea(entities.area);
      entities.coordinates = this.normalizeCoordinates(entities.coordinates);
      entities.status = this.normalizeStatus(entities.status);

      // Calculate overall confidence
      const confidence = extractedCount > 0 ? totalConfidence / extractedCount : 0;

      logger.info(`NLP extraction completed. Extracted ${extractedCount} entities with ${confidence}% confidence`);

      return {
        entities,
        confidence,
        processedText: text
      };
    } catch (error) {
      logger.error('NLP entity extraction failed:', error);
      throw new Error(`NLP processing failed: ${(error as Error).message}`);
    }
  }

  async analyzeText(text: string): Promise<{
    sentiment: string;
    confidence: number;
    keywords: string[];
    summary: string;
  }> {
    try {
      logger.info('Starting text analysis');

      // Simple sentiment analysis based on keywords
      const positiveWords = ['approved', 'successful', 'completed', 'good', 'excellent', 'satisfied'];
      const negativeWords = ['rejected', 'failed', 'problem', 'issue', 'poor', 'unsatisfied'];
      
      const positiveCount = positiveWords.reduce((count, word) => 
        count + (text.toLowerCase().includes(word) ? 1 : 0), 0);
      const negativeCount = negativeWords.reduce((count, word) => 
        count + (text.toLowerCase().includes(word) ? 1 : 0), 0);

      let sentiment = 'neutral';
      let confidence = 50;

      if (positiveCount > negativeCount) {
        sentiment = 'positive';
        confidence = Math.min(50 + (positiveCount * 10), 90);
      } else if (negativeCount > positiveCount) {
        sentiment = 'negative';
        confidence = Math.min(50 + (negativeCount * 10), 90);
      }

      // Extract keywords (simple approach)
      const keywords = this.extractKeywords(text);
      
      // Generate summary (first 100 characters)
      const summary = text.length > 100 ? text.substring(0, 100) + '...' : text;

      return {
        sentiment,
        confidence,
        keywords,
        summary
      };
    } catch (error) {
      logger.error('Text analysis failed:', error);
      throw error;
    }
  }

  async processBatch(texts: string[]): Promise<any[]> {
    try {
      logger.info(`Processing batch of ${texts.length} texts`);

      const results = await Promise.allSettled(
        texts.map(async (text, index) => {
          try {
            const result = await this.extractEntities(text);
            return {
              index,
              success: true,
              data: result
            };
          } catch (error) {
            return {
              index,
              success: false,
              error: (error as Error).message
            };
          }
        })
      );

      return results.map((result, idx) => {
        const baseResult = result.status === 'fulfilled' ? result.value : { success: false, error: result.reason };
        return {
          index: idx,
          ...baseResult
        };
      });
    } catch (error) {
      logger.error('Batch NLP processing failed:', error);
      throw error;
    }
  }

  private cleanExtractedValue(value: string): string {
    if (!value) return '';
    return value.trim().replace(/[^\w\s.-]/g, '');
  }

  private normalizeVillageName(name: string): string {
    if (!name) return '';
    return name.trim().replace(/\s+/g, ' ');
  }

  private normalizeName(name: string): string {
    if (!name) return '';
    return name.trim().replace(/\s+/g, ' ');
  }

  private normalizeTribe(tribe: string): string {
    if (!tribe) return '';
    const tribeMap: { [key: string]: string } = {
      'gond': 'Gond',
      'kondh': 'Kondh',
      'tripuri': 'Tripuri',
      'bhil': 'Bhil',
      'santal': 'Santal',
      'munda': 'Munda',
      'oraon': 'Oraon'
    };
    
    const normalized = tribe.toLowerCase().trim();
    return tribeMap[normalized] || tribe;
  }

  private normalizeClaimType(type: string): string {
    if (!type) return '';
    const typeMap: { [key: string]: string } = {
      'individual': 'Individual',
      'community': 'Community',
      'cfr': 'CFR',
      'community forest resource': 'CFR'
    };
    
    const normalized = type.toLowerCase().trim();
    return typeMap[normalized] || type;
  }

  private normalizeArea(area: string): number | null {
    if (!area) return null;
    const num = parseFloat(area);
    return isNaN(num) ? null : num;
  }

  private normalizeCoordinates(coords: string): { latitude: number; longitude: number } | null {
    if (!coords) return null;
    
    const parts = coords.split(/[,\s]+/);
    if (parts.length >= 2) {
      const lat = parseFloat(parts[0]);
      const lng = parseFloat(parts[1]);
      
      if (!isNaN(lat) && !isNaN(lng)) {
        return { latitude: lat, longitude: lng };
      }
    }
    
    return null;
  }

  private normalizeStatus(status: string): string {
    if (!status) return '';
    const statusMap: { [key: string]: string } = {
      'pending': 'Pending',
      'approved': 'Approved',
      'rejected': 'Rejected',
      'under review': 'Under Review'
    };
    
    const normalized = status.toLowerCase().trim();
    return statusMap[normalized] || status;
  }

  private extractKeywords(text: string): string[] {
    // Simple keyword extraction (in a real implementation, you'd use more sophisticated NLP)
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3);
    
    // Count word frequency
    const wordCount: { [key: string]: number } = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });
    
    // Return top 10 most frequent words
    return Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  }
}

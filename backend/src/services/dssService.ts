import { logger } from '../utils/logger';
import { Village } from '../models/Village';
import { Scheme } from '../models/Scheme';
import { Recommendation } from '../models/Recommendation';
import { FRAClaim } from '../models/FRAClaim';
import { Asset } from '../models/Asset';

export class DSSService {
  private readonly rules: DSSRule[];
  private readonly schemeCriteria: { [key: string]: any };

  constructor() {
    this.rules = this.initializeRules();
    this.schemeCriteria = this.initializeSchemeCriteria();
  }

  async generateRecommendations(villageId: number): Promise<{
    recommendations: any[];
    confidence: number;
    reasoning: string;
  }> {
    try {
      logger.info(`Generating recommendations for village: ${villageId}`);

      // Get village data
      const village = await Village.findByPk(villageId, {
        include: [
          { model: FRAClaim, as: 'fraClaims' },
          { model: Asset, as: 'assets' }
        ]
      });

      if (!village) {
        throw new Error('Village not found');
      }

      // Get all available schemes
      const schemes = await Scheme.findAll({
        where: { status: 'Active' }
      });

      // Generate recommendations
      const recommendations = await this.processRecommendations(village, schemes);

      logger.info(`Generated ${recommendations.length} recommendations for village ${villageId}`);

      return {
        recommendations,
        confidence: this.calculateOverallConfidence(recommendations),
        reasoning: this.generateReasoning(recommendations)
      };
    } catch (error) {
      logger.error('Error generating recommendations:', error);
      throw error;
    }
  }

  async evaluateScheme(villageId: number, schemeId: number): Promise<{
    score: number;
    priority: string;
    reasoning: string;
    criteria: any;
    estimatedBeneficiaries: number;
    estimatedCost: number;
    expectedImpact: number;
  }> {
    try {
      logger.info(`Evaluating scheme ${schemeId} for village ${villageId}`);

      const village = await Village.findByPk(villageId, {
        include: [
          { model: FRAClaim, as: 'fraClaims' },
          { model: Asset, as: 'assets' }
        ]
      });

      const scheme = await Scheme.findByPk(schemeId);

      if (!village || !scheme) {
        throw new Error('Village or scheme not found');
      }

      const evaluation = await this.performSchemeEvaluation(village, scheme);

      logger.info(`Scheme evaluation completed. Score: ${evaluation.score}`);

      return evaluation;
    } catch (error) {
      logger.error('Error evaluating scheme:', error);
      throw error;
    }
  }

  async analyzeVillageNeeds(villageId: number): Promise<{
    needs: any[];
    priority: string;
    recommendations: string[];
  }> {
    try {
      logger.info(`Analyzing needs for village: ${villageId}`);

      const village = await Village.findByPk(villageId, {
        include: [
          { model: FRAClaim, as: 'fraClaims' },
          { model: Asset, as: 'assets' }
        ]
      });

      if (!village) {
        throw new Error('Village not found');
      }

      const needsAnalysis = await this.performNeedsAnalysis(village);

      logger.info(`Needs analysis completed for village ${villageId}`);

      return needsAnalysis;
    } catch (error) {
      logger.error('Error analyzing village needs:', error);
      throw error;
    }
  }

  private async processRecommendations(village: any, schemes: Scheme[]): Promise<any[]> {
    const recommendations = [];

    for (const scheme of schemes) {
      const evaluation = await this.performSchemeEvaluation(village, scheme);
      
      if (evaluation.score > 60) { // Only recommend schemes with score > 60
        recommendations.push({
          schemeId: scheme.id,
          schemeName: scheme.name,
          schemeCode: scheme.code,
          priority: evaluation.priority,
          confidenceScore: evaluation.score,
          reasoning: evaluation.reasoning,
          criteriaMatched: evaluation.criteria,
          estimatedBeneficiaries: evaluation.estimatedBeneficiaries,
          estimatedCost: evaluation.estimatedCost,
          expectedImpact: evaluation.expectedImpact
        });
      }
    }

    // Sort by confidence score (descending)
    return recommendations.sort((a, b) => b.confidenceScore - a.confidenceScore);
  }

  private async performSchemeEvaluation(village: any, scheme: Scheme): Promise<any> {
    let score = 0;
    const criteria: any = {};
    const reasoning: string[] = [];

    // Apply rules based on scheme type
    switch (scheme.code) {
      case 'PMKISAN':
        const pmKisanEval = this.evaluatePMKISAN(village);
        score = pmKisanEval.score;
        Object.assign(criteria, pmKisanEval.criteria);
        reasoning.push(...pmKisanEval.reasoning);
        break;

      case 'MGNREGA':
        const mgnregaEval = this.evaluateMGNREGA(village);
        score = mgnregaEval.score;
        Object.assign(criteria, mgnregaEval.criteria);
        reasoning.push(...mgnregaEval.reasoning);
        break;

      case 'JJM':
        const jjmEval = this.evaluateJalJeevanMission(village);
        score = jjmEval.score;
        Object.assign(criteria, jjmEval.criteria);
        reasoning.push(...jjmEval.reasoning);
        break;

      default:
        // Generic evaluation for other schemes
        const genericEval = this.evaluateGenericScheme(village, scheme);
        score = genericEval.score;
        Object.assign(criteria, genericEval.criteria);
        reasoning.push(...genericEval.reasoning);
    }

    const priority = this.determinePriority(score);
    const estimatedBeneficiaries = this.estimateBeneficiaries(village, scheme);
    const estimatedCost = this.estimateCost(village, scheme);
    const expectedImpact = this.calculateExpectedImpact(score, village);

    return {
      score,
      priority,
      reasoning: reasoning.join('; '),
      criteria,
      estimatedBeneficiaries,
      estimatedCost,
      expectedImpact
    };
  }

  private evaluatePMKISAN(village: any): any {
    let score = 0;
    const criteria: any = {};
    const reasoning: string[] = [];

    // Check for agricultural land
    const agriculturalAssets = village.assets?.filter((asset: any) => 
      asset.assetType === 'Agricultural Land'
    ) || [];

    if (agriculturalAssets.length > 0) {
      score += 30;
      criteria.hasAgriculturalLand = true;
      reasoning.push('Village has agricultural land suitable for PM-KISAN');
    }

    // Check population density
    if (village.population > 500) {
      score += 20;
      criteria.highPopulation = true;
      reasoning.push('Village has sufficient population for scheme implementation');
    }

    // Check tribal households
    const tribalPercentage = (village.tribalHouseholds / village.totalHouseholds) * 100;
    if (tribalPercentage > 50) {
      score += 25;
      criteria.highTribalPopulation = true;
      reasoning.push('High tribal population aligns with scheme objectives');
    }

    // Check existing claims
    const approvedClaims = village.fraClaims?.filter((claim: any) => 
      claim.status === 'Approved' && claim.claimType === 'Individual'
    ) || [];

    if (approvedClaims.length > 0) {
      score += 25;
      criteria.hasApprovedClaims = true;
      reasoning.push('Village has approved individual forest rights claims');
    }

    return { score, criteria, reasoning };
  }

  private evaluateMGNREGA(village: any): any {
    let score = 0;
    const criteria: any = {};
    const reasoning: string[] = [];

    // Check unemployment indicators
    if (village.population > 1000 && village.tribalHouseholds > 100) {
      score += 30;
      criteria.highUnemploymentRisk = true;
      reasoning.push('Large population with high unemployment risk');
    }

    // Check infrastructure needs
    if (village.connectivityStatus === 'Poor') {
      score += 25;
      criteria.poorConnectivity = true;
      reasoning.push('Poor connectivity indicates need for infrastructure development');
    }

    // Check water availability
    if (village.waterAvailability === 'Low') {
      score += 25;
      criteria.waterScarcity = true;
      reasoning.push('Water scarcity indicates need for water conservation works');
    }

    // Check forest area
    if (village.forestArea > 0.5) {
      score += 20;
      criteria.hasForestArea = true;
      reasoning.push('Forest area suitable for afforestation and conservation works');
    }

    return { score, criteria, reasoning };
  }

  private evaluateJalJeevanMission(village: any): any {
    let score = 0;
    const criteria: any = {};
    const reasoning: string[] = [];

    // Check water availability
    if (village.waterAvailability === 'Low') {
      score += 40;
      criteria.waterScarcity = true;
      reasoning.push('Low water availability indicates urgent need for water supply');
    } else if (village.waterAvailability === 'Medium') {
      score += 25;
      criteria.moderateWaterAvailability = true;
      reasoning.push('Moderate water availability can be improved');
    }

    // Check population
    if (village.population > 500) {
      score += 20;
      criteria.sufficientPopulation = true;
      reasoning.push('Sufficient population to justify water infrastructure');
    }

    // Check existing water assets
    const waterAssets = village.assets?.filter((asset: any) => 
      asset.assetType === 'Water Body'
    ) || [];

    if (waterAssets.length === 0) {
      score += 20;
      criteria.noWaterAssets = true;
      reasoning.push('No existing water assets, new infrastructure needed');
    }

    // Check connectivity
    if (village.connectivityStatus === 'Good') {
      score += 20;
      criteria.goodConnectivity = true;
      reasoning.push('Good connectivity facilitates infrastructure development');
    }

    return { score, criteria, reasoning };
  }

  private evaluateGenericScheme(village: any, scheme: Scheme): any {
    let score = 50; // Base score
    const criteria: any = {};
    const reasoning: string[] = [];

    // Generic criteria applicable to most schemes
    if (village.population > 500) {
      score += 15;
      criteria.sufficientPopulation = true;
      reasoning.push('Sufficient population for scheme implementation');
    }

    if (village.tribalHouseholds > 50) {
      score += 15;
      criteria.tribalBeneficiaries = true;
      reasoning.push('Significant tribal population as target beneficiaries');
    }

    if (village.connectivityStatus === 'Good') {
      score += 10;
      criteria.goodConnectivity = true;
      reasoning.push('Good connectivity facilitates scheme implementation');
    }

    if (village.fraClaims && village.fraClaims.length > 0) {
      score += 10;
      criteria.hasFRAContext = true;
      reasoning.push('Village has FRA context relevant to scheme');
    }

    return { score, criteria, reasoning };
  }

  private async performNeedsAnalysis(village: any): Promise<any> {
    const needs = [];
    const recommendations = [];

    // Analyze water needs
    if (village.waterAvailability === 'Low') {
      needs.push({
        category: 'Water',
        priority: 'High',
        description: 'Water scarcity affecting daily life and agriculture',
        impact: 'Critical'
      });
      recommendations.push('Implement Jal Jeevan Mission for piped water supply');
    }

    // Analyze connectivity needs
    if (village.connectivityStatus === 'Poor') {
      needs.push({
        category: 'Connectivity',
        priority: 'High',
        description: 'Poor road connectivity affecting access to services',
        impact: 'High'
      });
      recommendations.push('Develop road infrastructure through MGNREGA');
    }

    // Analyze employment needs
    const unemploymentRisk = village.population > 1000 && village.tribalHouseholds > 100;
    if (unemploymentRisk) {
      needs.push({
        category: 'Employment',
        priority: 'Medium',
        description: 'High unemployment risk among tribal population',
        impact: 'Medium'
      });
      recommendations.push('Provide employment opportunities through MGNREGA');
    }

    // Analyze agricultural needs
    const agriculturalAssets = village.assets?.filter((asset: any) => 
      asset.assetType === 'Agricultural Land'
    ) || [];

    if (agriculturalAssets.length > 0) {
      needs.push({
        category: 'Agriculture',
        priority: 'Medium',
        description: 'Agricultural land needs support for better productivity',
        impact: 'Medium'
      });
      recommendations.push('Provide agricultural support through PM-KISAN');
    }

    // Determine overall priority
    const highPriorityNeeds = needs.filter(need => need.priority === 'High').length;
    const priority = highPriorityNeeds > 0 ? 'High' : 'Medium';

    return {
      needs,
      priority,
      recommendations
    };
  }

  private determinePriority(score: number): string {
    if (score >= 80) return 'High';
    if (score >= 60) return 'Medium';
    return 'Low';
  }

  private estimateBeneficiaries(village: any, scheme: Scheme): number {
    // Estimate based on scheme type and village characteristics
    switch (scheme.code) {
      case 'PMKISAN':
        return Math.floor(village.tribalHouseholds * 0.8); // 80% of tribal households
      case 'MGNREGA':
        return Math.floor(village.population * 0.3); // 30% of population
      case 'JJM':
        return village.totalHouseholds; // All households
      default:
        return Math.floor(village.population * 0.2); // 20% of population
    }
  }

  private estimateCost(village: any, scheme: Scheme): number {
    // Rough cost estimation based on scheme type and village size
    const baseCosts: { [key: string]: number } = {
      'PMKISAN': 6000, // Per beneficiary per year
      'MGNREGA': 200, // Per person per day
      'JJM': 50000 // Per household for water connection
    };

    const baseCost = baseCosts[scheme.code] || 10000;
    const beneficiaries = this.estimateBeneficiaries(village, scheme);

    if (scheme.code === 'MGNREGA') {
      return baseCost * beneficiaries * 100; // 100 days per year
    }

    return baseCost * beneficiaries;
  }

  private calculateExpectedImpact(score: number, village: any): number {
    // Calculate expected impact based on score and village characteristics
    let impact = score;

    // Adjust based on village size
    if (village.population > 1000) {
      impact += 10;
    }

    // Adjust based on tribal population
    const tribalPercentage = (village.tribalHouseholds / village.totalHouseholds) * 100;
    if (tribalPercentage > 70) {
      impact += 15;
    }

    return Math.min(impact, 100);
  }

  private calculateOverallConfidence(recommendations: any[]): number {
    if (recommendations.length === 0) return 0;
    
    const totalConfidence = recommendations.reduce((sum, rec) => sum + rec.confidenceScore, 0);
    return Math.round(totalConfidence / recommendations.length);
  }

  private generateReasoning(recommendations: any[]): string {
    if (recommendations.length === 0) {
      return 'No suitable schemes found for this village';
    }

    const topRecommendation = recommendations[0];
    return `Top recommendation: ${topRecommendation.schemeName} with ${topRecommendation.confidenceScore}% confidence. ${topRecommendation.reasoning}`;
  }

  private initializeRules(): DSSRule[] {
    return [
      {
        id: 'rule_001',
        name: 'Agricultural Land Check',
        condition: 'village.assets.assetType === "Agricultural Land"',
        action: 'increaseScore(30)',
        description: 'Increase score if village has agricultural land'
      },
      {
        id: 'rule_002',
        name: 'Water Scarcity Check',
        condition: 'village.waterAvailability === "Low"',
        action: 'increaseScore(40)',
        description: 'Increase score if village has water scarcity'
      },
      {
        id: 'rule_003',
        name: 'High Population Check',
        condition: 'village.population > 500',
        action: 'increaseScore(20)',
        description: 'Increase score for villages with sufficient population'
      }
    ];
  }

  private initializeSchemeCriteria(): { [key: string]: any } {
    return {
      'PMKISAN': {
        minPopulation: 200,
        requiresAgriculturalLand: true,
        targetBeneficiaries: 'farmers',
        priority: 'high'
      },
      'MGNREGA': {
        minPopulation: 100,
        requiresUnemployment: true,
        targetBeneficiaries: 'rural_workers',
        priority: 'high'
      },
      'JJM': {
        minPopulation: 50,
        requiresWaterScarcity: true,
        targetBeneficiaries: 'all_households',
        priority: 'high'
      }
    };
  }
}

interface DSSRule {
  id: string;
  name: string;
  condition: string;
  action: string;
  description: string;
}

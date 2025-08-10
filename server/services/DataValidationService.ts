// Enterprise Data Validation and Quality Assurance Service
export interface DataQualityMetrics {
  completeness: number;
  accuracy: number;
  timeliness: number;
  consistency: number;
  validity: number;
  uniqueness: number;
  integrity: number;
}

export interface DataSourceValidation {
  source: string;
  lastUpdate: string;
  validationStatus: 'pass' | 'warning' | 'fail';
  qualityScore: number;
  issues: string[];
  recordCount: number;
  sampleSize: number;
}

export interface ValidationRule {
  field: string;
  rule: 'required' | 'range' | 'format' | 'enum' | 'custom';
  parameters: any;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

export class DataValidationService {
  private validationRules: Map<string, ValidationRule[]> = new Map();
  private qualityThresholds = {
    completeness: 0.95,
    accuracy: 0.98,
    timeliness: 0.90,
    consistency: 0.95,
    validity: 0.99
  };

  constructor() {
    this.initializeValidationRules();
  }

  private initializeValidationRules(): void {
    // Country data validation rules
    this.validationRules.set('country', [
      {
        field: 'gdpGrowth',
        rule: 'range',
        parameters: { min: -15, max: 25 },
        severity: 'error',
        message: 'GDP growth rate outside realistic range'
      },
      {
        field: 'inflationRate',
        rule: 'range',
        parameters: { min: -5, max: 50 },
        severity: 'warning',
        message: 'Inflation rate may require verification'
      },
      {
        field: 'creditRating',
        rule: 'enum',
        parameters: ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+', 'BBB', 'BBB-', 'BB+', 'BB', 'BB-', 'B+', 'B', 'B-', 'CCC+', 'CCC', 'CCC-', 'CC', 'C', 'D'],
        severity: 'error',
        message: 'Invalid credit rating format'
      },
      {
        field: 'population',
        rule: 'range',
        parameters: { min: 100000, max: 1500000000 },
        severity: 'error',
        message: 'Population outside expected range'
      }
    ]);

    // Project data validation rules
    this.validationRules.set('project', [
      {
        field: 'fundingRequired',
        rule: 'range',
        parameters: { min: 100000, max: 10000000000 },
        severity: 'warning',
        message: 'Funding amount outside typical range'
      },
      {
        field: 'expectedIRR',
        rule: 'range',
        parameters: { min: -20, max: 100 },
        severity: 'error',
        message: 'IRR outside realistic range'
      },
      {
        field: 'riskScore',
        rule: 'range',
        parameters: { min: 0, max: 10 },
        severity: 'error',
        message: 'Risk score must be between 0 and 10'
      }
    ]);

    // Market data validation rules
    this.validationRules.set('market', [
      {
        field: 'marketCap',
        rule: 'range',
        parameters: { min: 1000000, max: 100000000000000 },
        severity: 'warning',
        message: 'Market cap outside expected range'
      },
      {
        field: 'volatility',
        rule: 'range',
        parameters: { min: 0, max: 1000 },
        severity: 'error',
        message: 'Volatility percentage out of range'
      }
    ]);
  }

  public validateDataset(dataType: string, data: any[]): DataSourceValidation {
    const rules = this.validationRules.get(dataType) || [];
    const issues: string[] = [];
    let validRecords = 0;
    const sampleSize = Math.min(data.length, 1000); // Validate up to 1000 records

    // Sample validation
    for (let i = 0; i < sampleSize; i++) {
      const record = data[i];
      let recordValid = true;

      for (const rule of rules) {
        const fieldValue = record[rule.field];
        const validation = this.validateField(fieldValue, rule);
        
        if (!validation.isValid) {
          issues.push(`Row ${i + 1}: ${validation.message}`);
          if (rule.severity === 'error') {
            recordValid = false;
          }
        }
      }

      if (recordValid) validRecords++;
    }

    const qualityScore = sampleSize > 0 ? (validRecords / sampleSize) * 100 : 0;
    
    return {
      source: dataType,
      lastUpdate: new Date().toISOString(),
      validationStatus: qualityScore >= 95 ? 'pass' : qualityScore >= 80 ? 'warning' : 'fail',
      qualityScore,
      issues: issues.slice(0, 50), // Limit to 50 issues for performance
      recordCount: data.length,
      sampleSize
    };
  }

  private validateField(value: any, rule: ValidationRule): { isValid: boolean; message: string } {
    switch (rule.rule) {
      case 'required':
        if (value == null || value === '') {
          return { isValid: false, message: `${rule.field} is required` };
        }
        break;

      case 'range':
        const numValue = parseFloat(value);
        if (isNaN(numValue) || numValue < rule.parameters.min || numValue > rule.parameters.max) {
          return { isValid: false, message: rule.message };
        }
        break;

      case 'format':
        const regex = new RegExp(rule.parameters.pattern);
        if (!regex.test(String(value))) {
          return { isValid: false, message: rule.message };
        }
        break;

      case 'enum':
        if (!rule.parameters.includes(value)) {
          return { isValid: false, message: rule.message };
        }
        break;

      case 'custom':
        // Custom validation logic would go here
        break;
    }

    return { isValid: true, message: '' };
  }

  public calculateDataQuality(dataset: any[]): DataQualityMetrics {
    const totalFields = dataset.length * Object.keys(dataset[0] || {}).length;
    let completenessScore = 0;
    let accuracyScore = 0;
    let timelinessScore = 0;
    let consistencyScore = 0;
    let validityScore = 0;

    // Completeness: Check for missing values
    let nonNullValues = 0;
    dataset.forEach(record => {
      Object.values(record).forEach(value => {
        if (value != null && value !== '') nonNullValues++;
      });
    });
    completenessScore = totalFields > 0 ? nonNullValues / totalFields : 0;

    // Accuracy: Check against validation rules
    const validation = this.validateDataset('generic', dataset);
    accuracyScore = validation.qualityScore / 100;

    // Timeliness: Check data freshness (assuming timestamp field)
    const now = new Date().getTime();
    const oneDayMs = 24 * 60 * 60 * 1000;
    let timelyRecords = 0;
    dataset.forEach(record => {
      if (record.lastUpdated || record.timestamp || record.createdAt) {
        const recordTime = new Date(record.lastUpdated || record.timestamp || record.createdAt).getTime();
        if (now - recordTime < oneDayMs * 7) { // Within 7 days
          timelyRecords++;
        }
      } else {
        timelyRecords++; // Assume timely if no timestamp
      }
    });
    timelinessScore = dataset.length > 0 ? timelyRecords / dataset.length : 0;

    // Consistency: Check for data type consistency
    consistencyScore = this.calculateConsistencyScore(dataset);

    // Validity: Check format and range validity
    validityScore = accuracyScore; // Using accuracy as proxy for validity

    return {
      completeness: Math.round(completenessScore * 100) / 100,
      accuracy: Math.round(accuracyScore * 100) / 100,
      timeliness: Math.round(timelinessScore * 100) / 100,
      consistency: Math.round(consistencyScore * 100) / 100,
      validity: Math.round(validityScore * 100) / 100,
      uniqueness: this.calculateUniquenessScore(dataset),
      integrity: this.calculateIntegrityScore(dataset)
    };
  }

  private calculateConsistencyScore(dataset: any[]): number {
    if (dataset.length === 0) return 1;
    
    const fieldTypes: Map<string, Set<string>> = new Map();
    
    dataset.forEach(record => {
      Object.entries(record).forEach(([key, value]) => {
        if (!fieldTypes.has(key)) {
          fieldTypes.set(key, new Set());
        }
        fieldTypes.get(key)!.add(typeof value);
      });
    });

    let consistentFields = 0;
    let totalFields = 0;

    fieldTypes.forEach((types, field) => {
      totalFields++;
      if (types.size === 1 || (types.size === 2 && types.has('undefined'))) {
        consistentFields++;
      }
    });

    return totalFields > 0 ? consistentFields / totalFields : 1;
  }

  private calculateUniquenessScore(dataset: any[]): number {
    if (dataset.length === 0) return 1;
    
    // Assuming 'id' field should be unique
    const ids = new Set();
    let uniqueCount = 0;
    
    dataset.forEach(record => {
      const id = record.id || record._id || JSON.stringify(record);
      if (!ids.has(id)) {
        ids.add(id);
        uniqueCount++;
      }
    });

    return uniqueCount / dataset.length;
  }

  private calculateIntegrityScore(dataset: any[]): number {
    // For simplicity, we'll check referential integrity where applicable
    // This is a basic implementation - in production, you'd check actual foreign keys
    let integrityViolations = 0;
    let totalChecks = 0;

    dataset.forEach(record => {
      // Check for basic integrity rules
      totalChecks++;
      
      // Example: If there's a countryCode, it should be valid
      if (record.countryCode && !/^[A-Z]{2,3}$/.test(record.countryCode)) {
        integrityViolations++;
      }
    });

    return totalChecks > 0 ? (totalChecks - integrityViolations) / totalChecks : 1;
  }

  public getDataQualityReport(): {
    overall: DataQualityMetrics;
    sources: DataSourceValidation[];
    recommendations: string[];
  } {
    // This would typically fetch real data from your data sources
    const mockCountryData = [
      { country: 'Nigeria', gdpGrowth: 3.2, inflationRate: 15.6, creditRating: 'B+' },
      { country: 'Kenya', gdpGrowth: 5.1, inflationRate: 8.3, creditRating: 'B+' },
      { country: 'Ghana', gdpGrowth: 4.8, inflationRate: 12.2, creditRating: 'B-' }
    ];

    const mockProjectData = [
      { id: 1, fundingRequired: 5000000, expectedIRR: 15.5, riskScore: 6.2 },
      { id: 2, fundingRequired: 12000000, expectedIRR: 12.3, riskScore: 7.1 }
    ];

    const countryValidation = this.validateDataset('country', mockCountryData);
    const projectValidation = this.validateDataset('project', mockProjectData);

    const overallQuality = this.calculateDataQuality([...mockCountryData, ...mockProjectData]);

    const recommendations = this.generateRecommendations(overallQuality, [countryValidation, projectValidation]);

    return {
      overall: overallQuality,
      sources: [countryValidation, projectValidation],
      recommendations
    };
  }

  private generateRecommendations(quality: DataQualityMetrics, validations: DataSourceValidation[]): string[] {
    const recommendations: string[] = [];

    if (quality.completeness < this.qualityThresholds.completeness) {
      recommendations.push('Improve data completeness by addressing missing values in key fields');
    }

    if (quality.accuracy < this.qualityThresholds.accuracy) {
      recommendations.push('Enhance data accuracy through improved validation and verification processes');
    }

    if (quality.timeliness < this.qualityThresholds.timeliness) {
      recommendations.push('Implement more frequent data refresh cycles to improve timeliness');
    }

    if (quality.consistency < this.qualityThresholds.consistency) {
      recommendations.push('Standardize data formats and types across all data sources');
    }

    validations.forEach(validation => {
      if (validation.validationStatus === 'fail') {
        recommendations.push(`Critical issues found in ${validation.source} data source - immediate attention required`);
      }
    });

    if (recommendations.length === 0) {
      recommendations.push('Data quality meets enterprise standards - continue monitoring');
    }

    return recommendations;
  }
}
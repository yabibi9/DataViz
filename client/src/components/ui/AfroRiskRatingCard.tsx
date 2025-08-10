/**
 * AfroRisk Rating Card Component
 * Displays the proprietary 8-pillar rating system with institutional-grade styling
 */

import React from 'react';
import { ProductionCard, CardHeader, CardContent } from './ProductionCard';
import { ProductionButton } from './ProductionButton';
import { Shield, TrendingUp, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface AfroRiskRatingProps {
  country: string;
  sector: string;
  rating?: {
    compositeScore: number;
    grade: string;
    confidenceIndex: number;
    pillars: {
      countryRisk: number;
      policyRegulatory: number;
      marketDemand: number;
      technicalSector: number;
      counterparty: number;
      financialStrength: number;
      fxLiquidity: number;
      esgSocialLicense: number;
    };
    riskFactors: string[];
    mitigationStrategies: string[];
  };
  loading?: boolean;
  onCalculate?: () => void;
}

const getPillarColor = (score: number): string => {
  if (score >= 8) return 'text-green-600 bg-green-50';
  if (score >= 6) return 'text-yellow-600 bg-yellow-50';
  if (score >= 4) return 'text-orange-600 bg-orange-50';
  return 'text-red-600 bg-red-50';
};

const getGradeColor = (grade: string): string => {
  if (grade.startsWith('A')) return 'bg-green-100 text-green-800 border-green-200';
  if (grade.startsWith('B')) return 'bg-blue-100 text-blue-800 border-blue-200';
  if (grade.startsWith('C')) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  return 'bg-red-100 text-red-800 border-red-200';
};

const getGradeIcon = (grade: string) => {
  if (grade.startsWith('A')) return <CheckCircle size={20} className="text-green-600" />;
  if (grade.startsWith('B')) return <Info size={20} className="text-blue-600" />;
  if (grade.startsWith('C')) return <AlertTriangle size={20} className="text-yellow-600" />;
  return <AlertTriangle size={20} className="text-red-600" />;
};

export const AfroRiskRatingCard: React.FC<AfroRiskRatingProps> = ({
  country,
  sector,
  rating,
  loading = false,
  onCalculate
}) => {
  const pillarNames = {
    countryRisk: 'Country Risk',
    policyRegulatory: 'Policy & Regulatory',
    marketDemand: 'Market Demand',
    technicalSector: 'Technical & Sector',
    counterparty: 'Counterparty',
    financialStrength: 'Financial Strength',
    fxLiquidity: 'FX & Liquidity',
    esgSocialLicense: 'ESG & Social License'
  };

  const pillarWeights = {
    countryRisk: 20,
    policyRegulatory: 15,
    marketDemand: 10,
    technicalSector: 15,
    counterparty: 15,
    financialStrength: 10,
    fxLiquidity: 10,
    esgSocialLicense: 5
  };

  if (loading) {
    return (
      <ProductionCard variant="elevated" className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </ProductionCard>
    );
  }

  if (!rating) {
    return (
      <ProductionCard variant="outlined" className="text-center">
        <CardHeader>
          <div className="flex items-center justify-center space-x-3">
            <Shield className="text-blue-600" size={24} />
            <div>
              <h3 className="typography-h4">AfroRisk Rating Calculator</h3>
              <p className="typography-body-sm text-muted-foreground">
                Get institutional-grade risk analysis for {country} {sector} projects
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={16} />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Proprietary 8-Pillar Methodology</p>
                  <p>Our rating system analyzes country risk, policy stability, market demand, technical factors, counterparty risk, financial strength, FX exposure, and ESG considerations.</p>
                </div>
              </div>
            </div>
            <ProductionButton 
              variant="primary" 
              size="lg" 
              onClick={onCalculate}
              className="w-full"
            >
              Calculate AfroRisk Rating
            </ProductionButton>
          </div>
        </CardContent>
      </ProductionCard>
    );
  }

  return (
    <ProductionCard variant="elevated">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Shield className="text-blue-600" size={24} />
            <div>
              <h3 className="typography-h4">AfroRisk Rating</h3>
              <p className="typography-body-sm text-muted-foreground">
                {country} • {sector}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg border font-medium ${getGradeColor(rating.grade)}`}>
              {getGradeIcon(rating.grade)}
              <span className="text-lg font-bold">{rating.grade}</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {rating.confidenceIndex}% confidence
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-6">
          {/* Composite Score */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="typography-body-sm font-medium text-blue-800">Composite Score</span>
              <span className="typography-h3 font-bold text-blue-900">{rating.compositeScore.toFixed(1)}/10</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${(rating.compositeScore / 10) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* 8-Pillar Breakdown */}
          <div>
            <h4 className="typography-h4 mb-4">8-Pillar Analysis</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(rating.pillars).map(([key, score]) => {
                const pillarKey = key as keyof typeof pillarNames;
                const colorClass = getPillarColor(score);
                
                return (
                  <div key={key} className={`p-3 rounded-lg border ${colorClass}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="typography-body-sm font-medium">
                          {pillarNames[pillarKey]}
                        </div>
                        <div className="text-xs opacity-75">
                          {pillarWeights[pillarKey]}% weight
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="typography-body font-bold">
                          {score.toFixed(1)}
                        </div>
                        <div className="text-xs opacity-75">/10</div>
                      </div>
                    </div>
                    <div className="w-full bg-white bg-opacity-50 rounded-full h-2">
                      <div 
                        className="bg-current h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(score / 10) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Risk Factors */}
          {rating.riskFactors.length > 0 && (
            <div>
              <h4 className="typography-h4 mb-3 flex items-center space-x-2">
                <AlertTriangle className="text-orange-600" size={18} />
                <span>Key Risk Factors</span>
              </h4>
              <div className="space-y-2">
                {rating.riskFactors.map((factor, index) => (
                  <div key={index} className="flex items-start space-x-2 text-sm">
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{factor}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mitigation Strategies */}
          {rating.mitigationStrategies.length > 0 && (
            <div>
              <h4 className="typography-h4 mb-3 flex items-center space-x-2">
                <TrendingUp className="text-green-600" size={18} />
                <span>Mitigation Strategies</span>
              </h4>
              <div className="space-y-2">
                {rating.mitigationStrategies.map((strategy, index) => (
                  <div key={index} className="flex items-start space-x-2 text-sm">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{strategy}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="pt-4 border-t">
            <ProductionButton 
              variant="secondary" 
              size="md" 
              onClick={onCalculate}
              className="w-full"
            >
              Recalculate Rating
            </ProductionButton>
          </div>
        </div>
      </CardContent>
    </ProductionCard>
  );
};

export default AfroRiskRatingCard;
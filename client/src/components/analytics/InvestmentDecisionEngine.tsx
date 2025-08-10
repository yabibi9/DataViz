import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Target, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  BarChart3,
  Shield,
  Zap,
  Calculator,
  Globe
} from "lucide-react";

interface InvestmentRecommendation {
  projectId: string;
  projectName: string;
  sector: string;
  country: string;
  recommendationScore: number;
  confidence: number;
  expectedReturn: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  investmentSize: number;
  timeHorizon: string;
  keyFactors: string[];
  risks: string[];
  catalysts: string[];
}

interface DecisionCriteria {
  returnTarget: number;
  riskTolerance: number;
  timeHorizon: string;
  sectorPreference: string[];
  geographicFocus: string[];
  esgRequirements: boolean;
  minimumInvestment: number;
  maximumInvestment: number;
}

function RecommendationCard({ recommendation }: { recommendation: InvestmentRecommendation }) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 dark:bg-green-950/20";
    if (score >= 60) return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20";
    return "text-red-600 bg-red-50 dark:bg-red-950/20";
  };

  const getRiskBadgeVariant = (risk: string) => {
    switch (risk) {
      case 'Low': return 'default';
      case 'Medium': return 'secondary';
      case 'High': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{recommendation.projectName}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {recommendation.sector} • {recommendation.country}
            </p>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${getScoreColor(recommendation.recommendationScore).split(' ')[0]}`}>
              {recommendation.recommendationScore}
            </div>
            <div className="text-xs text-muted-foreground">
              {recommendation.confidence}% confidence
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                {recommendation.expectedReturn.toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">Expected Return</div>
            </div>
            <div className="text-center">
              <Badge variant={getRiskBadgeVariant(recommendation.riskLevel)}>
                {recommendation.riskLevel} Risk
              </Badge>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">
                ${recommendation.investmentSize.toFixed(1)}M
              </div>
              <div className="text-xs text-muted-foreground">Investment Size</div>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Key Success Factors</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              {recommendation.keyFactors.map((factor, index) => (
                <li key={index} className="flex items-start space-x-1">
                  <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Risk Factors</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              {recommendation.risks.slice(0, 2).map((risk, index) => (
                <li key={index} className="flex items-start space-x-1">
                  <AlertTriangle className="h-3 w-3 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex space-x-2 pt-2">
            <Button size="sm" className="flex-1">
              <Target className="h-4 w-4 mr-2" />
              Invest
            </Button>
            <Button variant="outline" size="sm">
              Details
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CriteriaAdjustment({ criteria, onUpdate }: { 
  criteria: DecisionCriteria; 
  onUpdate: (criteria: DecisionCriteria) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calculator className="h-5 w-5" />
          <span>Investment Criteria</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Return Target (%)</label>
            <div className="mt-1">
              <input
                type="range"
                min="5"
                max="30"
                value={criteria.returnTarget}
                onChange={(e) => onUpdate({ ...criteria, returnTarget: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="text-center text-sm text-muted-foreground">
                {criteria.returnTarget}%
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Risk Tolerance</label>
            <div className="mt-1">
              <input
                type="range"
                min="1"
                max="10"
                value={criteria.riskTolerance}
                onChange={(e) => onUpdate({ ...criteria, riskTolerance: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="text-center text-sm text-muted-foreground">
                {criteria.riskTolerance}/10
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Investment Range (M USD)</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <input
                type="number"
                placeholder="Min"
                value={criteria.minimumInvestment}
                onChange={(e) => onUpdate({ ...criteria, minimumInvestment: parseInt(e.target.value) })}
                className="border rounded px-2 py-1 text-sm"
              />
              <input
                type="number"
                placeholder="Max"
                value={criteria.maximumInvestment}
                onChange={(e) => onUpdate({ ...criteria, maximumInvestment: parseInt(e.target.value) })}
                className="border rounded px-2 py-1 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Time Horizon</label>
            <select 
              value={criteria.timeHorizon}
              onChange={(e) => onUpdate({ ...criteria, timeHorizon: e.target.value })}
              className="w-full mt-1 border rounded px-2 py-1 text-sm"
            >
              <option value="short">Short-term (1-3 years)</option>
              <option value="medium">Medium-term (3-7 years)</option>
              <option value="long">Long-term (7+ years)</option>
            </select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function InvestmentDecisionEngine() {
  const [selectedTab, setSelectedTab] = useState('recommendations');
  const [criteria, setCriteria] = useState<DecisionCriteria>({
    returnTarget: 15,
    riskTolerance: 6,
    timeHorizon: 'medium',
    sectorPreference: ['renewable_energy', 'fintech'],
    geographicFocus: ['kenya', 'nigeria'],
    esgRequirements: true,
    minimumInvestment: 5,
    maximumInvestment: 50
  });

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["/api/investment/recommendations", criteria],
    refetchInterval: 120000,
  });

  const mockRecommendations: InvestmentRecommendation[] = [
    {
      projectId: "1",
      projectName: "Kenyan Solar Grid Extension",
      sector: "Renewable Energy",
      country: "Kenya",
      recommendationScore: 87,
      confidence: 91,
      expectedReturn: 16.8,
      riskLevel: 'Medium',
      investmentSize: 25.0,
      timeHorizon: '5-7 years',
      keyFactors: [
        "Strong government renewable energy policies",
        "Proven technology with local manufacturing",
        "World Bank co-financing commitment",
        "Experienced local development partner"
      ],
      risks: [
        "Currency devaluation risk",
        "Regulatory changes in feed-in tariffs",
        "Competition from other renewable projects"
      ],
      catalysts: [
        "New grid connection agreements",
        "Carbon credit monetization",
        "Rural electrification program expansion"
      ]
    },
    {
      projectId: "2",
      projectName: "Nigerian AgriTech Platform",
      sector: "Agriculture Technology",
      country: "Nigeria",
      recommendationScore: 82,
      confidence: 85,
      expectedReturn: 19.2,
      riskLevel: 'High',
      investmentSize: 15.0,
      timeHorizon: '3-5 years',
      keyFactors: [
        "Large addressable market (200M+ farmers)",
        "Strong digital adoption trends",
        "Government support for digital agriculture",
        "Proven management team with exits"
      ],
      risks: [
        "High customer acquisition costs",
        "Technology adoption barriers",
        "Regulatory uncertainty in fintech"
      ],
      catalysts: [
        "Central Bank digital currency launch",
        "Government digitization initiatives",
        "International development funding"
      ]
    },
    {
      projectId: "3",
      projectName: "Ghanaian Infrastructure Fund",
      sector: "Infrastructure",
      country: "Ghana",
      recommendationScore: 75,
      confidence: 78,
      expectedReturn: 14.1,
      riskLevel: 'Low',
      investmentSize: 40.0,
      timeHorizon: '7-10 years',
      keyFactors: [
        "Government guarantee on revenues",
        "Essential infrastructure with monopoly characteristics",
        "Stable regulatory environment",
        "Strong ESG credentials"
      ],
      risks: [
        "Long payback period",
        "Political transition risks",
        "Construction cost overruns"
      ],
      catalysts: [
        "AfDB infrastructure program",
        "Regional connectivity projects",
        "Private sector participation reforms"
      ]
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-64 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Investment Decision Engine</h3>
          <p className="text-sm text-muted-foreground">
            AI-powered investment recommendations based on your criteria and market analysis
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Brain className="h-3 w-3 mr-1" />
            AI-Powered
          </Badge>
          <Button variant="outline" size="sm">
            <Shield className="h-4 w-4 mr-2" />
            Risk Settings
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="criteria">Criteria</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {mockRecommendations.map((recommendation) => (
              <RecommendationCard key={recommendation.projectId} recommendation={recommendation} />
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Portfolio Impact Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">18.2%</div>
                  <div className="text-sm text-muted-foreground">Portfolio Return</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">6.8</div>
                  <div className="text-sm text-muted-foreground">Risk Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">2.67</div>
                  <div className="text-sm text-muted-foreground">Sharpe Ratio</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">94%</div>
                  <div className="text-sm text-muted-foreground">Success Probability</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="criteria" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CriteriaAdjustment criteria={criteria} onUpdate={setCriteria} />
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-5 w-5" />
                  <span>Market Focus</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Preferred Sectors</label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[
                        'Renewable Energy', 'FinTech', 'Agriculture', 
                        'Infrastructure', 'Healthcare', 'Education'
                      ].map((sector) => (
                        <label key={sector} className="flex items-center space-x-2">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <span className="text-sm">{sector}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Geographic Focus</label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[
                        'Kenya', 'Nigeria', 'Ghana', 
                        'South Africa', 'Morocco', 'Ethiopia'
                      ].map((country) => (
                        <label key={country} className="flex items-center space-x-2">
                          <input type="checkbox" defaultChecked className="rounded" />
                          <span className="text-sm">{country}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input type="checkbox" checked className="rounded" />
                    <label className="text-sm">ESG Compliance Required</label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Market Opportunity Sizing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { market: 'Renewable Energy', size: '$45B', growth: '+18%', competition: 'Medium' },
                    { market: 'FinTech', size: '$28B', growth: '+32%', competition: 'High' },
                    { market: 'Agriculture Tech', size: '$12B', growth: '+24%', competition: 'Low' },
                    { market: 'Infrastructure', size: '$180B', growth: '+12%', competition: 'Medium' }
                  ].map((market, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium">{market.market}</div>
                        <div className="text-sm text-muted-foreground">
                          Competition: {market.competition}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{market.size}</div>
                        <div className="text-sm text-green-600">{market.growth}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Investment Timing Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Market Cycle Position</span>
                      <Badge variant="default">Early Growth</Badge>
                    </div>
                    <Progress value={35} className="mb-2" />
                    <div className="text-sm text-muted-foreground">
                      Optimal timing for early-stage and growth investments
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium">Key Market Drivers</div>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Government policy support increasing</li>
                      <li>• International development funding available</li>
                      <li>• Technology adoption accelerating</li>
                      <li>• ESG investment demand growing</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
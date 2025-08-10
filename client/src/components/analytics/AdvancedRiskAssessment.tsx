import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertTriangle, 
  Shield, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Target,
  Zap,
  BarChart3,
  Gauge,
  MapPin
} from "lucide-react";

interface RiskMetric {
  name: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  description: string;
}

interface CountryRisk {
  country: string;
  overallRisk: number;
  politicalRisk: number;
  economicRisk: number;
  operationalRisk: number;
  esgRisk: number;
  trend: 'improving' | 'deteriorating' | 'stable';
}

function RiskScoreCard({ metric }: { metric: RiskMetric }) {
  const getScoreColor = (score: number) => {
    if (score <= 3) return "text-green-600 bg-green-50 dark:bg-green-950/20";
    if (score <= 6) return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20";
    return "text-red-600 bg-red-50 dark:bg-red-950/20";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-red-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-green-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <Card className={`${getScoreColor(metric.score)} border-l-4 ${
      metric.score <= 3 ? 'border-l-green-500' :
      metric.score <= 6 ? 'border-l-yellow-500' : 'border-l-red-500'
    }`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
          <div className="flex items-center space-x-1">
            {getTrendIcon(metric.trend)}
            <Badge variant={metric.impact === 'high' ? 'destructive' : 
                           metric.impact === 'medium' ? 'secondary' : 'outline'}>
              {metric.impact}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{metric.score.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">
              {metric.confidence}% confidence
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${
                metric.score <= 3 ? 'bg-green-500' :
                metric.score <= 6 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${(metric.score / 10) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">{metric.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function CountryRiskTable({ countries }: { countries: CountryRisk[] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-8 gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
        <div>Country</div>
        <div>Overall</div>
        <div>Political</div>
        <div>Economic</div>
        <div>Operational</div>
        <div>ESG</div>
        <div>Trend</div>
        <div>Action</div>
      </div>
      {countries.map((country, index) => (
        <div key={index} className="grid grid-cols-8 gap-4 items-center py-2 border-b border-border/50">
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{country.country}</span>
          </div>
          <div className="text-center">
            <Badge variant={country.overallRisk <= 3 ? 'default' : 
                           country.overallRisk <= 6 ? 'secondary' : 'destructive'}>
              {country.overallRisk.toFixed(1)}
            </Badge>
          </div>
          <div className="text-center text-sm">{country.politicalRisk.toFixed(1)}</div>
          <div className="text-center text-sm">{country.economicRisk.toFixed(1)}</div>
          <div className="text-center text-sm">{country.operationalRisk.toFixed(1)}</div>
          <div className="text-center text-sm">{country.esgRisk.toFixed(1)}</div>
          <div className="text-center">
            <Badge variant={country.trend === 'improving' ? 'default' : 
                           country.trend === 'stable' ? 'secondary' : 'destructive'}>
              {country.trend}
            </Badge>
          </div>
          <div className="text-center">
            <Button variant="outline" size="sm">Details</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdvancedRiskAssessment() {
  const [selectedTab, setSelectedTab] = useState('overview');
  
  const { data: riskData, isLoading } = useQuery({
    queryKey: ["/api/risk-assessment/advanced"],
    refetchInterval: 30000,
  });

  const riskMetrics: RiskMetric[] = [
    {
      name: "Political Risk",
      score: 4.2,
      trend: 'down',
      impact: 'high',
      confidence: 87,
      description: "Government stability, policy changes, regulatory environment"
    },
    {
      name: "Currency Risk",
      score: 6.8,
      trend: 'up',
      impact: 'high',
      confidence: 92,
      description: "Exchange rate volatility, convertibility, hedging costs"
    },
    {
      name: "Operational Risk",
      score: 3.5,
      trend: 'stable',
      impact: 'medium',
      confidence: 78,
      description: "Infrastructure, logistics, human capital availability"
    },
    {
      name: "ESG Risk",
      score: 5.1,
      trend: 'down',
      impact: 'medium',
      confidence: 85,
      description: "Environmental compliance, social impact, governance quality"
    },
    {
      name: "Market Risk",
      score: 7.2,
      trend: 'up',
      impact: 'high',
      confidence: 90,
      description: "Market depth, liquidity, volatility, competition"
    },
    {
      name: "Credit Risk",
      score: 5.8,
      trend: 'stable',
      impact: 'high',
      confidence: 88,
      description: "Counterparty risk, banking system stability, default rates"
    }
  ];

  const countryRisks: CountryRisk[] = [
    {
      country: "Nigeria",
      overallRisk: 6.2,
      politicalRisk: 7.1,
      economicRisk: 6.8,
      operationalRisk: 5.4,
      esgRisk: 6.5,
      trend: 'improving'
    },
    {
      country: "Kenya",
      overallRisk: 4.8,
      politicalRisk: 4.2,
      economicRisk: 5.1,
      operationalRisk: 4.9,
      esgRisk: 5.2,
      trend: 'stable'
    },
    {
      country: "Ghana",
      overallRisk: 5.6,
      politicalRisk: 5.8,
      economicRisk: 6.2,
      operationalRisk: 4.9,
      esgRisk: 5.7,
      trend: 'improving'
    },
    {
      country: "South Africa",
      overallRisk: 5.9,
      politicalRisk: 6.8,
      economicRisk: 6.1,
      operationalRisk: 4.8,
      esgRisk: 6.2,
      trend: 'deteriorating'
    },
    {
      country: "Morocco",
      overallRisk: 3.8,
      politicalRisk: 3.2,
      economicRisk: 4.1,
      operationalRisk: 3.9,
      esgRisk: 4.0,
      trend: 'stable'
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Advanced Risk Assessment</h3>
          <p className="text-sm text-muted-foreground">
            Comprehensive risk analysis across political, economic, and operational dimensions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Shield className="h-3 w-3 mr-1" />
            Live Assessment
          </Badge>
          <Button variant="outline" size="sm">
            <Target className="h-4 w-4 mr-2" />
            Scenario Analysis
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Risk Overview</TabsTrigger>
          <TabsTrigger value="countries">Country Analysis</TabsTrigger>
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="mitigation">Mitigation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {riskMetrics.map((metric, index) => (
              <RiskScoreCard key={index} metric={metric} />
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Gauge className="h-5 w-5" />
                <span>Risk Correlation Matrix</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 text-xs">
                <div></div>
                <div className="text-center font-medium">Political</div>
                <div className="text-center font-medium">Currency</div>
                <div className="text-center font-medium">Operational</div>
                <div className="text-center font-medium">ESG</div>
                <div className="text-center font-medium">Market</div>
                <div className="text-center font-medium">Credit</div>
                
                {['Political', 'Currency', 'Operational', 'ESG', 'Market', 'Credit'].map((risk, i) => (
                  <React.Fragment key={risk}>
                    <div className="font-medium">{risk}</div>
                    {[1.00, 0.67, 0.34, 0.45, 0.78, 0.56][i] && (
                      <>
                        <div className="text-center p-1 bg-blue-100 dark:bg-blue-900/20 rounded">1.00</div>
                        <div className="text-center p-1 bg-green-100 dark:bg-green-900/20 rounded">0.67</div>
                        <div className="text-center p-1 bg-yellow-100 dark:bg-yellow-900/20 rounded">0.34</div>
                        <div className="text-center p-1 bg-orange-100 dark:bg-orange-900/20 rounded">0.45</div>
                        <div className="text-center p-1 bg-red-100 dark:bg-red-900/20 rounded">0.78</div>
                        <div className="text-center p-1 bg-purple-100 dark:bg-purple-900/20 rounded">0.56</div>
                      </>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="countries" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Country Risk Rankings</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CountryRiskTable countries={countryRisks} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Stress Test Scenarios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Global Recession", impact: -23.4, probability: 15 },
                    { name: "Commodity Shock", impact: -18.7, probability: 25 },
                    { name: "Political Instability", impact: -31.2, probability: 8 },
                    { name: "Currency Crisis", impact: -28.9, probability: 12 }
                  ].map((scenario, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium">{scenario.name}</div>
                        <div className="text-sm text-muted-foreground">{scenario.probability}% probability</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-red-600">{scenario.impact}%</div>
                        <div className="text-xs text-muted-foreground">Portfolio Impact</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Positive Scenarios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Infrastructure Boom", impact: +28.3, probability: 35 },
                    { name: "Resource Discovery", impact: +22.1, probability: 18 },
                    { name: "Trade Agreement", impact: +15.7, probability: 45 },
                    { name: "Tech Innovation", impact: +19.4, probability: 28 }
                  ].map((scenario, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium">{scenario.name}</div>
                        <div className="text-sm text-muted-foreground">{scenario.probability}% probability</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">+{scenario.impact}%</div>
                        <div className="text-xs text-muted-foreground">Portfolio Impact</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="mitigation" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Risk Mitigation Strategies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      risk: "Currency Risk",
                      strategy: "Multi-currency hedging",
                      effectiveness: 85,
                      cost: "2.3% of AUM"
                    },
                    {
                      risk: "Political Risk",
                      strategy: "Political risk insurance",
                      effectiveness: 72,
                      cost: "1.8% of investment"
                    },
                    {
                      risk: "Operational Risk",
                      strategy: "Local partnerships",
                      effectiveness: 78,
                      cost: "5-15% equity share"
                    }
                  ].map((mitigation, index) => (
                    <div key={index} className="p-4 border rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{mitigation.risk}</span>
                        <Badge variant="outline">{mitigation.effectiveness}% effective</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">{mitigation.strategy}</div>
                      <div className="text-xs text-muted-foreground">Cost: {mitigation.cost}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Portfolio Protection</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border rounded">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Current Protection Level</span>
                      <Badge variant="default">72%</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 mb-2">
                      <div className="h-2 bg-green-600 rounded-full" style={{ width: '72%' }} />
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Portfolio protected against moderate risk scenarios
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium">Recommended Actions:</div>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Increase currency hedging to 85% of FX exposure</li>
                      <li>• Add political risk insurance for Nigeria exposure</li>
                      <li>• Diversify across 3+ additional countries</li>
                      <li>• Implement ESG monitoring framework</li>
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
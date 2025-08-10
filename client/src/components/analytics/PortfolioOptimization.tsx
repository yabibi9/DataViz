import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  PieChart, 
  BarChart3, 
  TrendingUp, 
  Target,
  Zap,
  AlertTriangle,
  CheckCircle,
  Calculator,
  Settings,
  Download
} from "lucide-react";

interface OptimizationResult {
  portfolioValue: number;
  expectedReturn: number;
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
  allocations: Array<{
    asset: string;
    currentWeight: number;
    optimizedWeight: number;
    expectedReturn: number;
    risk: number;
  }>;
  constraints: {
    minWeight: number;
    maxWeight: number;
    sectorLimits: Record<string, number>;
    esgMinimum: number;
  };
}

interface RiskMetrics {
  var95: number;
  var99: number;
  expectedShortfall: number;
  beta: number;
  correlationMatrix: number[][];
  stressTestResults: Array<{
    scenario: string;
    impact: number;
    probability: number;
  }>;
}

function AllocationChart({ allocations }: { allocations: OptimizationResult['allocations'] }) {
  return (
    <div className="space-y-4">
      {allocations.map((allocation, index) => (
        <div key={index} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{allocation.asset}</span>
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">
                {allocation.currentWeight.toFixed(1)}%
              </span>
              <span>→</span>
              <span className="font-medium">
                {allocation.optimizedWeight.toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex space-x-2">
              <div className="flex-1">
                <Progress value={allocation.currentWeight} className="h-2" />
                <div className="text-xs text-muted-foreground mt-1">Current</div>
              </div>
              <div className="flex-1">
                <Progress value={allocation.optimizedWeight} className="h-2 bg-blue-100" />
                <div className="text-xs text-muted-foreground mt-1">Optimized</div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div>Expected Return: {allocation.expectedReturn.toFixed(1)}%</div>
            <div>Risk Score: {allocation.risk.toFixed(1)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function RiskAnalysis({ riskMetrics }: { riskMetrics: RiskMetrics }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                ${riskMetrics.var95.toFixed(1)}M
              </div>
              <div className="text-sm text-muted-foreground">VaR (95%)</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-700">
                ${riskMetrics.var99.toFixed(1)}M
              </div>
              <div className="text-sm text-muted-foreground">VaR (99%)</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                ${riskMetrics.expectedShortfall.toFixed(1)}M
              </div>
              <div className="text-sm text-muted-foreground">Expected Shortfall</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {riskMetrics.beta.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Portfolio Beta</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stress Test Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {riskMetrics.stressTestResults.map((test, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <div className="font-medium">{test.scenario}</div>
                  <div className="text-sm text-muted-foreground">
                    {test.probability}% probability
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${test.impact < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {test.impact > 0 ? '+' : ''}{test.impact.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Portfolio Impact</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function PortfolioOptimization() {
  const [selectedTab, setSelectedTab] = useState('optimization');
  const [optimizationMethod, setOptimizationMethod] = useState('mean_variance');
  
  const { data: optimizationData, isLoading } = useQuery({
    queryKey: ["/api/portfolio/optimization", optimizationMethod],
    refetchInterval: 300000, // 5 minutes
  });

  const mockOptimization: OptimizationResult = {
    portfolioValue: 285.4,
    expectedReturn: 16.8,
    volatility: 14.2,
    sharpeRatio: 1.18,
    maxDrawdown: 12.4,
    allocations: [
      {
        asset: "Kenyan Renewable Energy",
        currentWeight: 25,
        optimizedWeight: 32,
        expectedReturn: 18.5,
        risk: 16.2
      },
      {
        asset: "Nigerian FinTech",
        currentWeight: 20,
        optimizedWeight: 28,
        expectedReturn: 22.1,
        risk: 24.8
      },
      {
        asset: "Ghanaian Infrastructure",
        currentWeight: 30,
        optimizedWeight: 25,
        expectedReturn: 14.3,
        risk: 12.1
      },
      {
        asset: "South African Mining",
        currentWeight: 15,
        optimizedWeight: 10,
        expectedReturn: 12.8,
        risk: 18.5
      },
      {
        asset: "Moroccan Agriculture",
        currentWeight: 10,
        optimizedWeight: 5,
        expectedReturn: 11.2,
        risk: 15.3
      }
    ],
    constraints: {
      minWeight: 5,
      maxWeight: 35,
      sectorLimits: {
        renewable: 40,
        fintech: 30,
        infrastructure: 35
      },
      esgMinimum: 7.0
    }
  };

  const mockRiskMetrics: RiskMetrics = {
    var95: 42.8,
    var99: 67.3,
    expectedShortfall: 58.9,
    beta: 1.15,
    correlationMatrix: [
      [1.00, 0.45, 0.32, 0.28, 0.15],
      [0.45, 1.00, 0.38, 0.42, 0.22],
      [0.32, 0.38, 1.00, 0.55, 0.34],
      [0.28, 0.42, 0.55, 1.00, 0.41],
      [0.15, 0.22, 0.34, 0.41, 1.00]
    ],
    stressTestResults: [
      { scenario: "Global Recession", impact: -23.4, probability: 15 },
      { scenario: "Commodity Shock", impact: -18.7, probability: 25 },
      { scenario: "Political Instability", impact: -31.2, probability: 8 },
      { scenario: "Currency Crisis", impact: -28.9, probability: 12 },
      { scenario: "Infrastructure Boom", impact: +28.3, probability: 35 }
    ]
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Portfolio Optimization</h3>
          <p className="text-sm text-muted-foreground">
            Advanced optimization algorithms for institutional portfolio management
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Calculator className="h-3 w-3 mr-1" />
            Mean-Variance Model
          </Badge>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Constraints
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                ${mockOptimization.portfolioValue}M
              </div>
              <div className="text-sm text-muted-foreground">Portfolio Value</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {mockOptimization.expectedReturn.toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Expected Return</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {mockOptimization.volatility.toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Volatility</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {mockOptimization.sharpeRatio.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Sharpe Ratio</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
          <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
          <TabsTrigger value="constraints">Constraints</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="optimization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Asset Allocation Optimization</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AllocationChart allocations={mockOptimization.allocations} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Optimization Results</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Optimization Complete</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Portfolio optimized for maximum Sharpe ratio with ESG constraints
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Expected Annual Return</span>
                      <span className="font-medium">{mockOptimization.expectedReturn}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Portfolio Volatility</span>
                      <span className="font-medium">{mockOptimization.volatility}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Maximum Drawdown</span>
                      <span className="font-medium">{mockOptimization.maxDrawdown}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sharpe Ratio</span>
                      <span className="font-medium">{mockOptimization.sharpeRatio}</span>
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button className="w-full">
                      <Target className="h-4 w-4 mr-2" />
                      Implement Optimization
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="risk" className="space-y-6">
          <RiskAnalysis riskMetrics={mockRiskMetrics} />
        </TabsContent>

        <TabsContent value="constraints" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Investment Constraints</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Minimum Weight per Asset</label>
                    <div className="mt-1">
                      <input
                        type="range"
                        min="0"
                        max="20"
                        value={mockOptimization.constraints.minWeight}
                        className="w-full"
                        disabled
                      />
                      <div className="text-center text-sm text-muted-foreground">
                        {mockOptimization.constraints.minWeight}%
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Maximum Weight per Asset</label>
                    <div className="mt-1">
                      <input
                        type="range"
                        min="20"
                        max="50"
                        value={mockOptimization.constraints.maxWeight}
                        className="w-full"
                        disabled
                      />
                      <div className="text-center text-sm text-muted-foreground">
                        {mockOptimization.constraints.maxWeight}%
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Minimum ESG Score</label>
                    <div className="mt-1">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        step="0.1"
                        value={mockOptimization.constraints.esgMinimum}
                        className="w-full"
                        disabled
                      />
                      <div className="text-center text-sm text-muted-foreground">
                        {mockOptimization.constraints.esgMinimum}/10
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sector Limits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(mockOptimization.constraints.sectorLimits).map(([sector, limit]) => (
                    <div key={sector} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize">{sector}</span>
                        <span>{limit}% max</span>
                      </div>
                      <Progress value={limit} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Optimization Performance Analytics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded">
                  <div className="text-2xl font-bold text-green-600">847ms</div>
                  <div className="text-sm text-muted-foreground">Optimization Time</div>
                </div>
                <div className="text-center p-4 border rounded">
                  <div className="text-2xl font-bold text-blue-600">10,000</div>
                  <div className="text-sm text-muted-foreground">Simulations Run</div>
                </div>
                <div className="text-center p-4 border rounded">
                  <div className="text-2xl font-bold text-purple-600">99.8%</div>
                  <div className="text-sm text-muted-foreground">Convergence Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
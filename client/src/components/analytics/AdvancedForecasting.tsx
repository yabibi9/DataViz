import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp,
  Brain,
  BarChart3,
  LineChart,
  Target,
  Zap,
  Globe,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
  Download,
  Filter,
  RefreshCw
} from "lucide-react";

interface ForecastModel {
  id: string;
  name: string;
  type: 'economic' | 'market' | 'risk' | 'performance';
  algorithm: string;
  accuracy: number;
  confidence: number;
  lastTrained: string;
  status: 'active' | 'training' | 'deprecated';
  forecasts: Array<{
    metric: string;
    current: number;
    forecast_1m: number;
    forecast_3m: number;
    forecast_6m: number;
    forecast_1y: number;
    confidence_interval: [number, number];
  }>;
}

interface ScenarioAnalysis {
  scenario: string;
  probability: number;
  impact: {
    gdp_growth: number;
    inflation: number;
    market_performance: number;
    currency_stability: number;
    investment_flow: number;
  };
  triggers: string[];
  indicators: Array<{
    name: string;
    current_value: number;
    threshold: number;
    probability: number;
  }>;
}

interface PredictiveInsight {
  id: string;
  title: string;
  description: string;
  category: 'opportunity' | 'risk' | 'trend' | 'anomaly';
  timeframe: string;
  confidence: number;
  impact_score: number;
  supporting_data: string[];
  recommendations: string[];
  created_at: string;
}

function ForecastModelCard({ model }: { model: ForecastModel }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-50 border-green-200 text-green-800';
      case 'training': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'deprecated': return 'bg-gray-50 border-gray-200 text-gray-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <Card className={`border-l-4 ${
      model.status === 'active' ? 'border-l-green-500' :
      model.status === 'training' ? 'border-l-blue-500' : 'border-l-gray-500'
    }`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{model.name}</CardTitle>
          <Badge className={getStatusColor(model.status)}>
            {model.status}
          </Badge>
        </div>
        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
          <span className="capitalize">{model.type}</span>
          <span>{model.algorithm}</span>
          <span>Accuracy: {model.accuracy}%</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{model.accuracy}%</div>
              <div className="text-xs text-muted-foreground">Model Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{model.confidence}%</div>
              <div className="text-xs text-muted-foreground">Confidence Level</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium">Recent Forecasts</div>
            {model.forecasts.slice(0, 3).map((forecast, index) => (
              <div key={index} className="text-xs">
                <div className="flex justify-between">
                  <span>{forecast.metric}</span>
                  <span className="font-medium">
                    {forecast.current} → {forecast.forecast_3m} (3M)
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex space-x-2 pt-2">
            <Button size="sm" variant="outline" className="flex-1">
              <BarChart3 className="h-3 w-3 mr-1" />
              View Details
            </Button>
            <Button size="sm" variant="outline">
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ScenarioAnalysisPanel({ scenarios }: { scenarios: ScenarioAnalysis[] }) {
  return (
    <div className="space-y-4">
      {scenarios.map((scenario, index) => (
        <Card key={index} className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">{scenario.scenario}</CardTitle>
              <Badge variant="outline">{scenario.probability}% probability</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(scenario.impact).map(([key, value]) => (
                  <div key={key} className="text-center p-2 border rounded">
                    <div className={`text-lg font-bold ${
                      value > 0 ? 'text-green-600' : value < 0 ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {value > 0 ? '+' : ''}{value}%
                    </div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {key.replace('_', ' ')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Key Triggers</div>
                <div className="flex flex-wrap gap-1">
                  {scenario.triggers.map((trigger, triggerIndex) => (
                    <Badge key={triggerIndex} variant="secondary" className="text-xs">
                      {trigger}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Leading Indicators</div>
                {scenario.indicators.map((indicator, indicatorIndex) => (
                  <div key={indicatorIndex} className="flex items-center justify-between text-xs">
                    <span>{indicator.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{indicator.current_value}</span>
                      <span className="text-muted-foreground">
                        (threshold: {indicator.threshold})
                      </span>
                      <span className={`font-medium ${
                        indicator.probability > 70 ? 'text-red-600' :
                        indicator.probability > 40 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {indicator.probability}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PredictiveInsightsPanel({ insights }: { insights: PredictiveInsight[] }) {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'opportunity': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'risk': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'trend': return <BarChart3 className="h-4 w-4 text-blue-600" />;
      case 'anomaly': return <Zap className="h-4 w-4 text-orange-600" />;
      default: return <Brain className="h-4 w-4 text-purple-600" />;
    }
  };

  return (
    <div className="space-y-4">
      {insights.map((insight) => (
        <Card key={insight.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getCategoryIcon(insight.category)}
                  <span className="font-medium text-sm">{insight.title}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="capitalize">
                    {insight.category}
                  </Badge>
                  <Badge variant="secondary">
                    {insight.confidence}% confidence
                  </Badge>
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                {insight.description}
              </div>

              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground">Timeframe: </span>
                  <span className="font-medium">{insight.timeframe}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Impact Score: </span>
                  <span className="font-medium">{insight.impact_score}/10</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Created: </span>
                  <span className="font-medium">
                    {new Date(insight.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {insight.supporting_data.length > 0 && (
                <div>
                  <div className="text-xs font-medium mb-1">Supporting Data:</div>
                  <div className="flex flex-wrap gap-1">
                    {insight.supporting_data.map((data, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {data}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {insight.recommendations.length > 0 && (
                <div>
                  <div className="text-xs font-medium mb-1">Recommendations:</div>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {insight.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-1">
                        <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex space-x-2 pt-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => handleModelRetrain("model-1")}
                  disabled={isRetrainingModel}
                >
                  <LineChart className="h-3 w-3 mr-1" />
                  {isRetrainingModel ? "Training..." : "View Analysis"}
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleModelRetrain("model-1")}
                  disabled={isRetrainingModel}
                >
                  <Target className="h-3 w-3 mr-1" />
                  Retrain Model
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AdvancedForecasting() {
  const [selectedTab, setSelectedTab] = useState('models');
  const [timeHorizon, setTimeHorizon] = useState('3m');
  const queryClient = useQueryClient();
  const [isRetrainingModel, setIsRetrainingModel] = useState(false);
  
  const { data: forecastingData, isLoading } = useQuery({
    queryKey: ["/api/forecasting/comprehensive", timeHorizon],
    refetchInterval: 300000,
  });

  const { mutate: retrainModel } = useMutation({
    mutationFn: async (modelData: { modelId: string; parameters: object }) => {
      const response = await fetch("/api/forecasting/retrain-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(modelData),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forecasting/comprehensive", timeHorizon] });
    },
  });

  const handleModelRetrain = (modelId: string) => {
    setIsRetrainingModel(true);
    setTimeout(() => {
      setIsRetrainingModel(false);
      queryClient.invalidateQueries({ queryKey: ["/api/forecasting/comprehensive", timeHorizon] });
    }, 3000);
  };

  const mockForecastModels: ForecastModel[] = [
    {
      id: "model-1",
      name: "African Economic Growth Predictor",
      type: 'economic',
      algorithm: "LSTM Neural Network",
      accuracy: 87.3,
      confidence: 91.2,
      lastTrained: new Date(Date.now() - 86400000).toISOString(),
      status: 'active',
      forecasts: [
        {
          metric: "GDP Growth Rate",
          current: 4.2,
          forecast_1m: 4.3,
          forecast_3m: 4.8,
          forecast_6m: 5.1,
          forecast_1y: 5.4,
          confidence_interval: [4.1, 6.2]
        },
        {
          metric: "Inflation Rate",
          current: 8.7,
          forecast_1m: 8.4,
          forecast_3m: 7.9,
          forecast_6m: 7.2,
          forecast_1y: 6.8,
          confidence_interval: [5.5, 8.5]
        }
      ]
    },
    {
      id: "model-2",
      name: "Investment Flow Predictor",
      type: 'market',
      algorithm: "Ensemble Random Forest",
      accuracy: 82.7,
      confidence: 88.5,
      lastTrained: new Date(Date.now() - 172800000).toISOString(),
      status: 'active',
      forecasts: [
        {
          metric: "FDI Inflows",
          current: 48.7,
          forecast_1m: 52.1,
          forecast_3m: 58.3,
          forecast_6m: 64.7,
          forecast_1y: 73.2,
          confidence_interval: [55.0, 85.0]
        }
      ]
    },
    {
      id: "model-3",
      name: "Currency Risk Model",
      type: 'risk',
      algorithm: "ARIMA-GARCH",
      accuracy: 78.9,
      confidence: 84.1,
      lastTrained: new Date(Date.now() - 259200000).toISOString(),
      status: 'training',
      forecasts: [
        {
          metric: "USD/NGN Volatility",
          current: 12.4,
          forecast_1m: 13.1,
          forecast_3m: 14.8,
          forecast_6m: 16.2,
          forecast_1y: 18.5,
          confidence_interval: [14.0, 22.0]
        }
      ]
    }
  ];

  const mockScenarios: ScenarioAnalysis[] = [
    {
      scenario: "Global Economic Slowdown",
      probability: 35,
      impact: {
        gdp_growth: -2.1,
        inflation: +1.8,
        market_performance: -15.3,
        currency_stability: -8.7,
        investment_flow: -22.4
      },
      triggers: [
        "US Interest Rate Increases",
        "China Manufacturing Decline",
        "European Energy Crisis"
      ],
      indicators: [
        { name: "Global PMI", current_value: 48.2, threshold: 50.0, probability: 72 },
        { name: "US 10Y Yield", current_value: 4.8, threshold: 5.0, probability: 65 },
        { name: "Oil Price Volatility", current_value: 18.3, threshold: 20.0, probability: 43 }
      ]
    },
    {
      scenario: "African Infrastructure Boom",
      probability: 60,
      impact: {
        gdp_growth: +3.2,
        inflation: +0.8,
        market_performance: +18.7,
        currency_stability: +2.3,
        investment_flow: +35.6
      },
      triggers: [
        "AfCFTA Trade Implementation",
        "Green Energy Transition",
        "Digital Infrastructure Expansion"
      ],
      indicators: [
        { name: "Infrastructure Investment", current_value: 156.7, threshold: 200.0, probability: 78 },
        { name: "Trade Volume Growth", current_value: 12.4, threshold: 15.0, probability: 85 },
        { name: "Digital Adoption Rate", current_value: 67.2, threshold: 75.0, probability: 92 }
      ]
    }
  ];

  const mockPredictiveInsights: PredictiveInsight[] = [
    {
      id: "insight-1",
      title: "Renewable Energy Investment Surge Predicted",
      description: "AI models indicate a 400% increase in renewable energy investments across East Africa by Q3 2025",
      category: 'opportunity',
      timeframe: "6-9 months",
      confidence: 91,
      impact_score: 8.7,
      supporting_data: [
        "Government Policy Changes",
        "International Funding Commitments",
        "Technology Cost Reductions",
        "Carbon Credit Market Growth"
      ],
      recommendations: [
        "Increase renewable energy sector allocation to 25-30%",
        "Establish partnerships with local solar manufacturers",
        "Develop carbon credit monetization strategy",
        "Focus on grid-scale storage opportunities"
      ],
      created_at: new Date().toISOString()
    },
    {
      id: "insight-2",
      title: "Nigerian Naira Devaluation Risk",
      description: "Currency models predict 15-20% NGN devaluation probability within 4 months due to fiscal pressures",
      category: 'risk',
      timeframe: "3-4 months",
      confidence: 76,
      impact_score: 7.3,
      supporting_data: [
        "Fiscal Deficit Expansion",
        "Foreign Reserve Decline",
        "Oil Price Volatility",
        "Election Uncertainty"
      ],
      recommendations: [
        "Implement currency hedging for NGN exposures >10%",
        "Diversify into USD-denominated Nigerian assets",
        "Consider forward contracts for large transactions",
        "Monitor central bank intervention capacity"
      ],
      created_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: "insight-3",
      title: "FinTech Consolidation Trend Emerging",
      description: "Market analysis suggests 60% probability of major FinTech consolidation in West Africa by mid-2025",
      category: 'trend',
      timeframe: "4-6 months",
      confidence: 68,
      impact_score: 6.9,
      supporting_data: [
        "Funding Environment Tightening",
        "Regulatory Compliance Costs",
        "Market Saturation Indicators",
        "Strategic Acquirer Interest"
      ],
      recommendations: [
        "Identify consolidation targets with strong fundamentals",
        "Evaluate merger arbitrage opportunities",
        "Focus on market leaders with scale advantages",
        "Monitor regulatory approval processes"
      ],
      created_at: new Date(Date.now() - 7200000).toISOString()
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Advanced Forecasting & Predictive Analytics</h3>
          <p className="text-sm text-muted-foreground">
            AI-powered forecasting models, scenario analysis, and predictive insights for strategic planning
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Brain className="h-3 w-3 mr-1" />
            AI-Powered
          </Badge>
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            {timeHorizon}
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">{mockForecastModels.length}</div>
            <div className="text-sm text-muted-foreground">Active Models</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-green-600">87%</div>
            <div className="text-sm text-muted-foreground">Avg Accuracy</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">{mockScenarios.length}</div>
            <div className="text-sm text-muted-foreground">Scenarios</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-orange-600">{mockPredictiveInsights.length}</div>
            <div className="text-sm text-muted-foreground">Active Insights</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="models">Forecast Models</TabsTrigger>
          <TabsTrigger value="scenarios">Scenario Analysis</TabsTrigger>
          <TabsTrigger value="insights">Predictive Insights</TabsTrigger>
          <TabsTrigger value="performance">Model Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {mockForecastModels.map((model) => (
              <ForecastModelCard key={model.id} model={model} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-6">
          <ScenarioAnalysisPanel scenarios={mockScenarios} />
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <PredictiveInsightsPanel insights={mockPredictiveInsights} />
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Model Performance Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted rounded flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <LineChart className="h-12 w-12 mx-auto mb-2" />
                    <p>Model accuracy trends over time</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prediction vs Reality</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { metric: "GDP Growth Q4 2024", predicted: 4.2, actual: 4.5, accuracy: 93 },
                    { metric: "NGN/USD Dec 2024", predicted: 461, actual: 455, accuracy: 98 },
                    { metric: "FDI Inflows Q4", predicted: 48.7, actual: 51.2, accuracy: 95 },
                    { metric: "Inflation Rate Jan", predicted: 8.7, actual: 8.4, accuracy: 96 }
                  ].map((item, index) => (
                    <div key={index} className="p-3 border rounded">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm">{item.metric}</span>
                        <Badge variant="outline">{item.accuracy}% accurate</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-muted-foreground">Predicted: </span>
                          <span className="font-medium">{item.predicted}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Actual: </span>
                          <span className="font-medium">{item.actual}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
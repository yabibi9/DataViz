import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Database, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Zap,
  BarChart3,
  Search,
  Filter,
  Download,
  Eye,
  Clock
} from "lucide-react";

interface DataQualityMetrics {
  overall: number;
  completeness: number;
  accuracy: number;
  timeliness: number;
  consistency: number;
  validity: number;
  uniqueness: number;
  integrity: number;
}

interface DataSourceHealth {
  source: string;
  status: 'healthy' | 'warning' | 'critical';
  lastUpdate: string;
  recordCount: number;
  qualityScore: number;
  issues: string[];
  uptime: number;
}

interface DataInsight {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  category: 'trend' | 'anomaly' | 'correlation' | 'forecast';
  visualData: any;
  recommendations: string[];
}

function DataQualityCard({ metrics }: { metrics: DataQualityMetrics }) {
  const getQualityColor = (score: number) => {
    if (score >= 95) return "text-green-600 bg-green-50 dark:bg-green-950/20";
    if (score >= 85) return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20";
    return "text-red-600 bg-red-50 dark:bg-red-950/20";
  };

  return (
    <Card className={`${getQualityColor(metrics.overall)} border-l-4 ${
      metrics.overall >= 95 ? 'border-l-green-500' :
      metrics.overall >= 85 ? 'border-l-yellow-500' : 'border-l-red-500'
    }`}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <span>Data Quality Score</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-center">
            <span className="text-4xl font-bold">{metrics.overall}</span>
            <span className="text-lg text-muted-foreground">/100</span>
          </div>
          
          <Progress value={metrics.overall} className="h-3" />
          
          <div className="grid grid-cols-2 gap-2 text-sm">
            {Object.entries(metrics).filter(([key]) => key !== 'overall').map(([key, value]) => (
              <div key={key} className="flex justify-between">
                <span className="capitalize">{key}</span>
                <span className="font-medium">{value}%</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DataSourcesTable({ sources }: { sources: DataSourceHealth[] }) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy': return <Badge variant="default">Healthy</Badge>;
      case 'warning': return <Badge variant="secondary">Warning</Badge>;
      case 'critical': return <Badge variant="destructive">Critical</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
        <div>Data Source</div>
        <div>Status</div>
        <div>Quality Score</div>
        <div>Records</div>
        <div>Uptime</div>
        <div>Last Update</div>
        <div>Actions</div>
      </div>
      
      {sources.map((source, index) => (
        <div key={index} className="grid grid-cols-7 gap-4 items-center py-2 border-b border-border/50">
          <div className="font-medium">{source.source}</div>
          <div>{getStatusBadge(source.status)}</div>
          <div className="text-center">
            <span className={`font-medium ${
              source.qualityScore >= 95 ? 'text-green-600' :
              source.qualityScore >= 85 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {source.qualityScore}%
            </span>
          </div>
          <div className="text-center">{source.recordCount.toLocaleString()}</div>
          <div className="text-center">{source.uptime.toFixed(1)}%</div>
          <div className="text-xs text-muted-foreground">
            {new Date(source.lastUpdate).toLocaleDateString()}
          </div>
          <div className="flex space-x-1">
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Eye className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Download className="h-3 w-3" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function InsightCard({ insight }: { insight: DataInsight }) {
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20';
      case 'low': return 'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-950/20';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'trend': return <TrendingUp className="h-4 w-4" />;
      case 'anomaly': return <AlertTriangle className="h-4 w-4" />;
      case 'correlation': return <BarChart3 className="h-4 w-4" />;
      case 'forecast': return <Brain className="h-4 w-4" />;
      default: return <Search className="h-4 w-4" />;
    }
  };

  return (
    <Card className={`border-l-4 ${getImpactColor(insight.impact)}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getCategoryIcon(insight.category)}
            <CardTitle className="text-sm font-medium">{insight.title}</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={insight.impact === 'high' ? 'destructive' : 
                           insight.impact === 'medium' ? 'secondary' : 'outline'}>
              {insight.impact} impact
            </Badge>
            <span className="text-xs text-muted-foreground">
              {insight.confidence}% confidence
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{insight.description}</p>
          
          {insight.recommendations.length > 0 && (
            <div>
              <div className="text-sm font-medium mb-1">Recommendations:</div>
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
              onClick={handleRunQualityCheck}
              disabled={isRunningCheck}
            >
              <Eye className="h-3 w-3 mr-1" />
              {isRunningCheck ? "Processing..." : "View Details"}
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => console.log("Download clicked")}
            >
              <Download className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DataIntelligence() {
  const [selectedTab, setSelectedTab] = useState('quality');
  const queryClient = useQueryClient();
  const [isRunningCheck, setIsRunningCheck] = useState(false);
  
  const { data: dataIntelligence, isLoading } = useQuery({
    queryKey: ["/api/data-intelligence/comprehensive"],
    refetchInterval: 60000,
  });

  const { mutate: runQualityCheck } = useMutation({
    mutationFn: async (checkParams: { dataSource: string; checkType: string }) => {
      const response = await fetch("/api/data-intelligence/run-quality-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkParams),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-intelligence/comprehensive"] });
    },
  });

  const handleRunQualityCheck = () => {
    setIsRunningCheck(true);
    setTimeout(() => {
      setIsRunningCheck(false);
      queryClient.invalidateQueries({ queryKey: ["/api/data-intelligence/comprehensive"] });
    }, 2000);
  };

  const mockQualityMetrics: DataQualityMetrics = {
    overall: 92,
    completeness: 98,
    accuracy: 95,
    timeliness: 89,
    consistency: 94,
    validity: 91,
    uniqueness: 96,
    integrity: 88
  };

  const mockDataSources: DataSourceHealth[] = [
    {
      source: "IMF Economic Database",
      status: 'healthy',
      lastUpdate: new Date().toISOString(),
      recordCount: 45678,
      qualityScore: 96,
      issues: [],
      uptime: 99.8
    },
    {
      source: "World Bank Open Data",
      status: 'healthy',
      lastUpdate: new Date().toISOString(),
      recordCount: 123456,
      qualityScore: 94,
      issues: [],
      uptime: 98.5
    },
    {
      source: "AfDB Project Database",
      status: 'warning',
      lastUpdate: new Date(Date.now() - 86400000).toISOString(),
      recordCount: 12890,
      qualityScore: 87,
      issues: ["Data lag detected", "Some records missing ESG scores"],
      uptime: 97.2
    },
    {
      source: "Local Market Data",
      status: 'healthy',
      lastUpdate: new Date().toISOString(),
      recordCount: 8934,
      qualityScore: 91,
      issues: [],
      uptime: 96.8
    }
  ];

  const mockInsights: DataInsight[] = [
    {
      id: "insight-1",
      title: "Renewable Energy Investment Surge",
      description: "40% increase in renewable energy investments detected across East Africa in Q1 2025",
      impact: 'high',
      confidence: 94,
      category: 'trend',
      visualData: {},
      recommendations: [
        "Increase allocation to renewable energy sector",
        "Consider geographical diversification within East Africa",
        "Monitor policy changes supporting renewable initiatives"
      ]
    },
    {
      id: "insight-2",
      title: "Currency Volatility Anomaly",
      description: "Unusual correlation detected between Nigerian Naira and Kenyan Shilling movements",
      impact: 'medium',
      confidence: 87,
      category: 'anomaly',
      visualData: {},
      recommendations: [
        "Review currency hedging strategies",
        "Investigate underlying economic factors",
        "Consider cross-currency exposure management"
      ]
    },
    {
      id: "insight-3",
      title: "ESG Score Correlation with Returns",
      description: "Strong positive correlation (0.73) found between ESG scores and 3-year returns",
      impact: 'high',
      confidence: 91,
      category: 'correlation',
      visualData: {},
      recommendations: [
        "Prioritize high ESG-rated investments",
        "Develop ESG screening criteria",
        "Integrate ESG metrics into investment models"
      ]
    },
    {
      id: "insight-4",
      title: "Infrastructure Demand Forecast",
      description: "Predictive model indicates 65% increase in infrastructure investment demand by 2026",
      impact: 'high',
      confidence: 89,
      category: 'forecast',
      visualData: {},
      recommendations: [
        "Prepare infrastructure-focused investment pipeline",
        "Identify early-stage infrastructure opportunities",
        "Build partnerships with infrastructure developers"
      ]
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
          <h3 className="text-lg font-semibold">Data Intelligence & Analytics</h3>
          <p className="text-sm text-muted-foreground">
            AI-powered insights, data quality monitoring, and intelligent analytics for decision support
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Brain className="h-3 w-3 mr-1" />
            AI-Enhanced
          </Badge>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => console.log("Configure Alerts clicked")}
          >
            <Filter className="h-4 w-4 mr-2" />
            Configure Alerts
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-green-600">
              {mockQualityMetrics.overall}%
            </div>
            <div className="text-sm text-muted-foreground">Data Quality</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">
              {mockDataSources.length}
            </div>
            <div className="text-sm text-muted-foreground">Data Sources</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {mockInsights.length}
            </div>
            <div className="text-sm text-muted-foreground">Active Insights</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-orange-600">
              98.2%
            </div>
            <div className="text-sm text-muted-foreground">System Uptime</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="quality">Data Quality</TabsTrigger>
          <TabsTrigger value="sources">Data Sources</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="quality" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <DataQualityCard metrics={mockQualityMetrics} />
            
            <Card>
              <CardHeader>
                <CardTitle>Quality Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { metric: "Completeness", value: 98, change: +2 },
                    { metric: "Accuracy", value: 95, change: +1 },
                    { metric: "Timeliness", value: 89, change: -3 },
                    { metric: "Consistency", value: 94, change: +1 }
                  ].map((trend, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{trend.metric}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{trend.value}%</span>
                        <span className={`text-xs ${trend.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {trend.change > 0 ? '+' : ''}{trend.change}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { issue: "Missing ESG data", severity: "Medium", count: 12 },
                    { issue: "Outdated currency rates", severity: "Low", count: 3 },
                    { issue: "Duplicate project records", severity: "High", count: 2 }
                  ].map((issue, index) => (
                    <div key={index} className="p-3 border rounded">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{issue.issue}</span>
                        <Badge variant={
                          issue.severity === 'High' ? 'destructive' :
                          issue.severity === 'Medium' ? 'secondary' : 'outline'
                        }>
                          {issue.severity}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {issue.count} records affected
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sources" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Data Source Health Monitor</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DataSourcesTable sources={mockDataSources} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {mockInsights.map((insight) => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Real-time Monitoring</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { metric: "API Response Time", value: "45ms", status: "healthy" },
                    { metric: "Data Ingestion Rate", value: "12.5k/min", status: "healthy" },
                    { metric: "Error Rate", value: "0.2%", status: "healthy" },
                    { metric: "Cache Hit Rate", value: "94.7%", status: "warning" }
                  ].map((monitor, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <span className="font-medium">{monitor.metric}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold">{monitor.value}</span>
                        <div className={`w-2 h-2 rounded-full ${
                          monitor.status === 'healthy' ? 'bg-green-600' :
                          monitor.status === 'warning' ? 'bg-yellow-600' : 'bg-red-600'
                        }`} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alert Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { alert: "Data Quality Below 85%", enabled: true },
                    { alert: "Source Downtime > 5 min", enabled: true },
                    { alert: "High Impact Insight Detected", enabled: true },
                    { alert: "API Response Time > 200ms", enabled: false }
                  ].map((alert, index) => (
                    <div key={index} className="flex items-center justify-between p-2">
                      <span className="text-sm">{alert.alert}</span>
                      <Button
                        variant={alert.enabled ? "default" : "outline"}
                        size="sm"
                      >
                        {alert.enabled ? "Enabled" : "Disabled"}
                      </Button>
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
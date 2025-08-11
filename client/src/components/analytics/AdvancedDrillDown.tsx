import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChevronDown,
  ChevronRight,
  BarChart3,
  LineChart,
  PieChart,
  TrendingUp,
  Calendar,
  Filter,
  Download,
  Eye,
  Maximize2,
  ArrowUpRight,
  Target,
  DollarSign,
  Globe,
  Users
} from "lucide-react";

interface DrillDownLevel {
  id: string;
  title: string;
  level: number;
  parentId?: string;
  metrics: Record<string, any>;
  children?: DrillDownLevel[];
  visualizationType: 'bar' | 'line' | 'pie' | 'scatter' | 'heatmap';
  timeGranularity: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

interface DetailedMetric {
  name: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  benchmark?: number;
  details: Record<string, any>;
}

function DrillDownNode({ 
  level, 
  isExpanded, 
  onToggle, 
  onDrillDown,
  depth = 0 
}: {
  level: DrillDownLevel;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  onDrillDown: (level: DrillDownLevel) => void;
  depth?: number;
}) {
  const hasChildren = level.children && level.children.length > 0;
  
  return (
    <div className={`pl-${depth * 4}`}>
      <Card className="mb-2 hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {hasChildren && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToggle(level.id)}
                  className="h-6 w-6 p-0"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              )}
              
              <div>
                <h4 className="font-medium text-sm">{level.title}</h4>
                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                  <span>Level {level.level}</span>
                  <span className="capitalize">{level.visualizationType} Chart</span>
                  <span className="capitalize">{level.timeGranularity} Data</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="text-right">
                <div className="text-lg font-bold">
                  {typeof level.metrics.primary === 'number' 
                    ? level.metrics.primary.toLocaleString() 
                    : level.metrics.primary}
                </div>
                <div className="text-xs text-muted-foreground">
                  {level.metrics.secondary}
                </div>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDrillDown(level)}
              >
                <Eye className="h-3 w-3 mr-1" />
                Drill Down
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {isExpanded && hasChildren && (
        <div className="ml-4 border-l pl-4">
          {level.children!.map((child) => (
            <DrillDownNode
              key={child.id}
              level={child}
              isExpanded={false}
              onToggle={onToggle}
              onDrillDown={onDrillDown}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DetailedMetricsGrid({ metrics }: { metrics: DetailedMetric[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {metrics.map((metric, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{metric.name}</span>
              <Badge variant={
                metric.trend === 'up' ? 'default' :
                metric.trend === 'down' ? 'destructive' : 'secondary'
              }>
                {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
                {Math.abs(metric.change)}%
              </Badge>
            </div>
            
            <div className="text-2xl font-bold mb-1">
              {typeof metric.value === 'number' 
                ? metric.value.toLocaleString() 
                : metric.value}
            </div>
            
            {metric.benchmark && (
              <div className="text-xs text-muted-foreground mb-2">
                Benchmark: {metric.benchmark}
              </div>
            )}
            
            <div className="space-y-1">
              {Object.entries(metric.details).map(([key, value]) => (
                <div key={key} className="flex justify-between text-xs">
                  <span className="text-muted-foreground capitalize">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AdvancedVisualizationPanel({ 
  selectedLevel,
  onClose 
}: {
  selectedLevel: DrillDownLevel;
  onClose: () => void;
}) {
  const [timeRange, setTimeRange] = useState('1y');
  const [granularity, setGranularity] = useState(selectedLevel.timeGranularity);
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background w-[95vw] h-[90vh] rounded-lg shadow-xl overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h2 className="text-lg font-semibold">{selectedLevel.title} - Detailed Analysis</h2>
            <p className="text-sm text-muted-foreground">
              Level {selectedLevel.level} • {selectedLevel.visualizationType} visualization
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              {timeRange}
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => console.log("Filter clicked")}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => console.log("Export clicked")}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={onClose}>
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="p-4 h-[calc(90vh-80px)] overflow-auto">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
              <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
              <TabsTrigger value="correlations">Correlations</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <BarChart3 className="h-5 w-5" />
                        <span>Primary Visualization</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80 bg-muted rounded flex items-center justify-center">
                        <div className="text-center text-muted-foreground">
                          <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                          <p>Interactive {selectedLevel.visualizationType} chart</p>
                          <p className="text-sm">Granularity: {granularity}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Key Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {Object.entries(selectedLevel.metrics).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-sm capitalize">
                              {key.replace(/([A-Z])/g, ' $1')}
                            </span>
                            <span className="font-medium">{value}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <Button 
                          className="w-full justify-start" 
                          variant="outline"
                          onClick={() => console.log("Set Alert Thresholds clicked")}
                        >
                          <Target className="h-4 w-4 mr-2" />
                          Set Alert Thresholds
                        </Button>
                        <Button 
                          className="w-full justify-start" 
                          variant="outline"
                          onClick={() => console.log("Compare to Benchmark clicked")}
                        >
                          <ArrowUpRight className="h-4 w-4 mr-2" />
                          Compare to Benchmark
                        </Button>
                        <Button 
                          className="w-full justify-start" 
                          variant="outline"
                          onClick={() => console.log("Export Analysis clicked")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export Analysis
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="trends" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Historical Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 bg-muted rounded flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <LineChart className="h-8 w-8 mx-auto mb-2" />
                        <p>Time series analysis</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Seasonal Patterns</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 bg-muted rounded flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                        <p>Seasonal decomposition</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="comparison" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Comparative Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-96 bg-muted rounded flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <PieChart className="h-12 w-12 mx-auto mb-2" />
                      <p>Multi-dimensional comparison</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="forecasting" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Predictive Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-96 bg-muted rounded flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <TrendingUp className="h-12 w-12 mx-auto mb-2" />
                      <p>AI-powered forecasting models</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="correlations" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Correlation Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-96 bg-muted rounded flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                      <p>Cross-variable correlations</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export function AdvancedDrillDown() {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedLevel, setSelectedLevel] = useState<DrillDownLevel | null>(null);
  
  const { data: drillDownData, isLoading } = useQuery({
    queryKey: ["/api/analytics/drill-down-structure"],
    refetchInterval: 300000,
  });

  const { data: detailedMetricsData } = useQuery({
    queryKey: ["/api/analytics/detailed-metrics"],
    refetchInterval: 300000,
  });

  const hierarchyData = drillDownData?.hierarchy || [
    {
      id: "africa-overview",
      title: "Africa Investment Overview",
      level: 1,
      metrics: { 
        primary: 2847.3, 
        secondary: "B USD Total Market Cap",
        growth: "+12.4%",
        projects: 1247
      },
      visualizationType: 'bar',
      timeGranularity: 'quarterly',
      children: [
        {
          id: "sectors",
          title: "Sector Analysis",
          level: 2,
          parentId: "africa-overview",
          metrics: { 
            primary: 8, 
            secondary: "Active Sectors",
            topSector: "Renewable Energy",
            allocation: "32%"
          },
          visualizationType: 'pie',
          timeGranularity: 'monthly',
          children: [
            {
              id: "renewable-energy",
              title: "Renewable Energy Deep Dive",
              level: 3,
              parentId: "sectors",
              metrics: { 
                primary: 847.2, 
                secondary: "M USD Invested",
                projects: 187,
                countries: 15
              },
              visualizationType: 'line',
              timeGranularity: 'weekly'
            },
            {
              id: "fintech",
              title: "FinTech Analysis",
              level: 3,
              parentId: "sectors",
              metrics: { 
                primary: 623.8, 
                secondary: "M USD Invested",
                projects: 145,
                countries: 12
              },
              visualizationType: 'scatter',
              timeGranularity: 'daily'
            }
          ]
        },
        {
          id: "countries",
          title: "Country Performance",
          level: 2,
          parentId: "africa-overview",
          metrics: { 
            primary: 54, 
            secondary: "Countries",
            topCountry: "Nigeria",
            allocation: "28%"
          },
          visualizationType: 'heatmap',
          timeGranularity: 'quarterly',
          children: [
            {
              id: "nigeria",
              title: "Nigeria Investment Landscape",
              level: 3,
              parentId: "countries",
              metrics: { 
                primary: 798.4, 
                secondary: "M USD Invested",
                gdpGrowth: "3.2%",
                riskScore: 6.8
              },
              visualizationType: 'bar',
              timeGranularity: 'monthly'
            }
          ]
        }
      ]
    }
  ];

  const detailedMetrics = detailedMetricsData?.metrics || [
    {
      name: "Total Investment Volume",
      value: "2.84B",
      change: 12.4,
      trend: 'up',
      benchmark: 2.1,
      details: {
        ytdGrowth: "+18.7%",
        qoqGrowth: "+4.2%",
        avgTicketSize: "15.2M",
        activeProjects: 1247
      }
    },
    {
      name: "Portfolio Performance",
      value: "16.8%",
      change: 2.3,
      trend: 'up',
      benchmark: 14.5,
      details: {
        sharpeRatio: 1.18,
        maxDrawdown: "12.4%",
        volatility: "14.2%",
        beta: 1.15
      }
    },
    {
      name: "ESG Compliance Rate",
      value: "87%",
      change: 5.2,
      trend: 'up',
      benchmark: 82,
      details: {
        environmental: "85%",
        social: "78%",
        governance: "82%",
        sdgAlignment: "92%"
      }
    },
    {
      name: "Risk-Adjusted Returns",
      value: "14.2%",
      change: 1.8,
      trend: 'up',
      benchmark: 12.8,
      details: {
        infoRatio: 0.89,
        trackingError: "3.2%",
        activeReturn: "2.4%",
        consistency: "94%"
      }
    }
  ];

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const { mutate: navigateDrillDown } = useMutation({
    mutationFn: async (params: { nodeId: string; level: number; filters: any }) => {
      const response = await fetch("/api/analytics/drill-down/navigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Drill-down navigation completed:", data);
    },
  });

  const handleDrillDown = (level: DrillDownLevel) => {
    setSelectedLevel(level);
    navigateDrillDown({
      nodeId: level.id,
      level: level.level,
      filters: { type: level.type || "general" }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Advanced Analytics Drill-Down</h3>
          <p className="text-sm text-muted-foreground">
            Multi-level hierarchical analysis with detailed breakdowns and interactive visualizations
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Globe className="h-3 w-3 mr-1" />
            Global View
          </Badge>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Configure Hierarchy
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Hierarchical Analysis Tree</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mockHierarchy.map((level) => (
                  <DrillDownNode
                    key={level.id}
                    level={level}
                    isExpanded={expandedNodes.has(level.id)}
                    onToggle={toggleNode}
                    onDrillDown={handleDrillDown}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Key Performance Indicators</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { label: "Active Analysis Levels", value: "12", icon: BarChart3 },
                  { label: "Real-time Metrics", value: "2,847", icon: TrendingUp },
                  { label: "Data Points", value: "45.2M", icon: DollarSign },
                  { label: "Countries Covered", value: "54", icon: Globe }
                ].map((kpi, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 border rounded">
                    <kpi.icon className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <div className="text-sm text-muted-foreground">{kpi.label}</div>
                      <div className="font-bold">{kpi.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Comprehensive Metrics Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailedMetricsGrid metrics={mockDetailedMetrics} />
        </CardContent>
      </Card>

      {selectedLevel && (
        <AdvancedVisualizationPanel
          selectedLevel={selectedLevel}
          onClose={() => setSelectedLevel(null)}
        />
      )}
    </div>
  );
}
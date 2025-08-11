import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building2,
  Users,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Globe,
  BarChart3,
  DollarSign,
  Target,
  Zap,
  Eye,
  Settings,
  Download,
  Filter
} from "lucide-react";

interface InstitutionalMetric {
  category: string;
  metrics: Array<{
    name: string;
    value: string | number;
    change: number;
    benchmark?: number;
    status: 'healthy' | 'warning' | 'critical';
    trend: 'up' | 'down' | 'stable';
    details: string;
  }>;
}

interface ComplianceStatus {
  framework: string;
  status: 'compliant' | 'partial' | 'non-compliant';
  score: number;
  lastAudit: string;
  nextReview: string;
  requirements: Array<{
    requirement: string;
    status: 'met' | 'pending' | 'failed';
    details: string;
  }>;
}

interface RiskAlert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'operational' | 'market' | 'credit' | 'liquidity' | 'regulatory';
  title: string;
  description: string;
  impact: string;
  probability: number;
  recommendations: string[];
  timestamp: string;
  status: 'active' | 'monitoring' | 'resolved';
}

function InstitutionalMetricsGrid({ metrics }: { metrics: InstitutionalMetric[] }) {
  return (
    <div className="space-y-6">
      {metrics.map((category, index) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5" />
              <span>{category.category}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {category.metrics.map((metric, metricIndex) => (
                <div key={metricIndex} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{metric.name}</span>
                    <Badge variant={
                      metric.status === 'healthy' ? 'default' :
                      metric.status === 'warning' ? 'secondary' : 'destructive'
                    }>
                      {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
                    </Badge>
                  </div>
                  
                  <div className="text-2xl font-bold mb-1">
                    {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
                  </div>
                  
                  <div className="text-xs text-muted-foreground mb-2">
                    {metric.details}
                  </div>
                  
                  {metric.benchmark && (
                    <div className="text-xs">
                      <span className="text-muted-foreground">Benchmark: </span>
                      <span className="font-medium">{metric.benchmark}</span>
                    </div>
                  )}
                  
                  <div className={`text-xs font-medium ${
                    metric.change > 0 ? 'text-green-600' : 
                    metric.change < 0 ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}% vs previous period
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function CompliancePanel({ complianceData }: { complianceData: ComplianceStatus[] }) {
  return (
    <div className="space-y-4">
      {complianceData.map((framework, index) => (
        <Card key={index} className={`border-l-4 ${
          framework.status === 'compliant' ? 'border-l-green-500' :
          framework.status === 'partial' ? 'border-l-yellow-500' : 'border-l-red-500'
        }`}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">{framework.framework}</CardTitle>
              <Badge variant={
                framework.status === 'compliant' ? 'default' :
                framework.status === 'partial' ? 'secondary' : 'destructive'
              }>
                {framework.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{framework.score}%</div>
                  <div className="text-xs text-muted-foreground">Compliance Score</div>
                </div>
                <div className="flex-1">
                  <Progress value={framework.score} className="h-2" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground">Last Audit: </span>
                  <span className="font-medium">{new Date(framework.lastAudit).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Next Review: </span>
                  <span className="font-medium">{new Date(framework.nextReview).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-sm font-medium">Requirements Status:</div>
                {framework.requirements.map((req, reqIndex) => (
                  <div key={reqIndex} className="flex items-center justify-between text-xs">
                    <span>{req.requirement}</span>
                    <div className="flex items-center space-x-1">
                      {req.status === 'met' ? (
                        <CheckCircle className="h-3 w-3 text-green-600" />
                      ) : req.status === 'pending' ? (
                        <Clock className="h-3 w-3 text-yellow-600" />
                      ) : (
                        <AlertTriangle className="h-3 w-3 text-red-600" />
                      )}
                      <span className="capitalize">{req.status}</span>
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

function RiskAlertsPanel({ alerts }: { alerts: RiskAlert[] }) {
  const [filter, setFilter] = useState<'all' | 'active' | 'critical'>('active');
  
  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'active') return alert.status === 'active';
    if (filter === 'critical') return alert.severity === 'critical';
    return true;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'high': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20';
      default: return 'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Risk Alerts</h4>
        <div className="flex items-center space-x-2">
          {['all', 'active', 'critical'].map((filterOption) => (
            <Button
              key={filterOption}
              variant={filter === filterOption ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(filterOption as any)}
            >
              {filterOption === 'all' ? `All (${alerts.length})` :
               filterOption === 'active' ? `Active (${alerts.filter(a => a.status === 'active').length})` :
               `Critical (${alerts.filter(a => a.severity === 'critical').length})`}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredAlerts.map((alert) => (
          <Card key={alert.id} className={`border-l-4 ${getSeverityColor(alert.severity)}`}>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge variant={
                      alert.severity === 'critical' ? 'destructive' :
                      alert.severity === 'high' ? 'destructive' :
                      alert.severity === 'medium' ? 'secondary' : 'outline'
                    }>
                      {alert.severity}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {alert.category}
                    </Badge>
                    <Badge variant={
                      alert.status === 'active' ? 'destructive' :
                      alert.status === 'monitoring' ? 'secondary' : 'default'
                    }>
                      {alert.status}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(alert.timestamp).toLocaleString()}
                  </span>
                </div>
                
                <div>
                  <div className="font-medium text-sm mb-1">{alert.title}</div>
                  <div className="text-xs text-muted-foreground mb-2">{alert.description}</div>
                  <div className="text-xs">
                    <span className="font-medium">Impact: </span>
                    <span>{alert.impact}</span>
                    <span className="ml-4 font-medium">Probability: </span>
                    <span>{alert.probability}%</span>
                  </div>
                </div>
                
                {alert.recommendations.length > 0 && (
                  <div>
                    <div className="text-xs font-medium mb-1">Recommendations:</div>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      {alert.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start space-x-1">
                          <span>•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Eye className="h-3 w-3 mr-1" />
                    Details
                  </Button>
                  <Button size="sm" variant="outline">
                    <Target className="h-3 w-3 mr-1" />
                    Mitigate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function InstitutionalDashboard() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const queryClient = useQueryClient();
  const [isUpdatingCompliance, setIsUpdatingCompliance] = useState(false);
  
  const { data: institutionalData, isLoading } = useQuery({
    queryKey: ["/api/institutional/comprehensive"],
    refetchInterval: 60000,
  });

  const { mutate: updateCompliance } = useMutation({
    mutationFn: async (complianceData: { framework: string; requirements: string[] }) => {
      const response = await fetch("/api/institutional/update-compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(complianceData),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/institutional/comprehensive"] });
    },
  });

  const handleComplianceUpdate = (framework: string) => {
    setIsUpdatingCompliance(true);
    setTimeout(() => {
      setIsUpdatingCompliance(false);
      queryClient.invalidateQueries({ queryKey: ["/api/institutional/comprehensive"] });
    }, 2500);
  };

  const mockInstitutionalMetrics: InstitutionalMetric[] = [
    {
      category: "Operational Performance",
      metrics: [
        {
          name: "Assets Under Management",
          value: "4.2B",
          change: 8.7,
          benchmark: 3.8,
          status: 'healthy',
          trend: 'up',
          details: "USD Billions"
        },
        {
          name: "Portfolio Utilization",
          value: "87%",
          change: 2.3,
          benchmark: 85,
          status: 'healthy',
          trend: 'up',
          details: "Active allocation rate"
        },
        {
          name: "Transaction Volume",
          value: "1.24M",
          change: 15.2,
          status: 'healthy',
          trend: 'up',
          details: "Monthly transactions"
        }
      ]
    },
    {
      category: "Risk Management",
      metrics: [
        {
          name: "Value at Risk (95%)",
          value: "67.3M",
          change: -12.4,
          benchmark: 75,
          status: 'healthy',
          trend: 'down',
          details: "USD Millions"
        },
        {
          name: "Stress Test Score",
          value: "8.4",
          change: 0.8,
          benchmark: 8.0,
          status: 'healthy',
          trend: 'up',
          details: "Out of 10"
        },
        {
          name: "Risk-Adjusted Return",
          value: "14.2%",
          change: 1.8,
          benchmark: 12.5,
          status: 'healthy',
          trend: 'up',
          details: "Annualized"
        }
      ]
    },
    {
      category: "Regulatory Compliance",
      metrics: [
        {
          name: "Compliance Score",
          value: "94%",
          change: 3.1,
          benchmark: 90,
          status: 'healthy',
          trend: 'up',
          details: "Overall rating"
        },
        {
          name: "Audit Findings",
          value: "2",
          change: -67,
          status: 'healthy',
          trend: 'down',
          details: "Open items"
        },
        {
          name: "Reporting Accuracy",
          value: "99.7%",
          change: 0.2,
          benchmark: 99.5,
          status: 'healthy',
          trend: 'up',
          details: "Data quality"
        }
      ]
    }
  ];

  const mockComplianceData: ComplianceStatus[] = [
    {
      framework: "Basel III Capital Requirements",
      status: 'compliant',
      score: 96,
      lastAudit: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      nextReview: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
      requirements: [
        { requirement: "Capital Adequacy Ratio", status: 'met', details: "Current: 14.2% (Required: 10.5%)" },
        { requirement: "Liquidity Coverage Ratio", status: 'met', details: "Current: 125% (Required: 100%)" },
        { requirement: "Leverage Ratio", status: 'met', details: "Current: 5.8% (Required: 3%)" }
      ]
    },
    {
      framework: "IFRS Reporting Standards",
      status: 'partial',
      score: 87,
      lastAudit: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      nextReview: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
      requirements: [
        { requirement: "Fair Value Measurements", status: 'met', details: "Level 1-3 classifications complete" },
        { requirement: "Expected Credit Losses", status: 'pending', details: "Model validation in progress" },
        { requirement: "Hedge Accounting", status: 'met', details: "Documentation up to date" }
      ]
    },
    {
      framework: "ESG Disclosure Requirements",
      status: 'compliant',
      score: 92,
      lastAudit: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      nextReview: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      requirements: [
        { requirement: "Climate Risk Assessment", status: 'met', details: "TCFD framework implemented" },
        { requirement: "Social Impact Reporting", status: 'met', details: "UN SDG alignment documented" },
        { requirement: "Governance Metrics", status: 'met', details: "Board diversity targets met" }
      ]
    }
  ];

  const mockRiskAlerts: RiskAlert[] = [
    {
      id: "risk-1",
      severity: 'high',
      category: 'market',
      title: "Currency Exposure Concentration",
      description: "Nigerian Naira exposure exceeds 30% portfolio limit",
      impact: "Potential 15-20% portfolio volatility increase",
      probability: 75,
      recommendations: [
        "Implement currency hedging strategy",
        "Diversify across additional African currencies",
        "Consider forward contracts for large exposures"
      ],
      timestamp: new Date().toISOString(),
      status: 'active'
    },
    {
      id: "risk-2",
      severity: 'medium',
      category: 'operational',
      title: "Data Quality Degradation",
      description: "Market data completeness dropped to 92% from 97%",
      impact: "Reduced accuracy in risk calculations",
      probability: 60,
      recommendations: [
        "Investigate data source reliability",
        "Implement backup data providers",
        "Review data validation processes"
      ],
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      status: 'monitoring'
    },
    {
      id: "risk-3",
      severity: 'critical',
      category: 'regulatory',
      title: "Compliance Deadline Approaching",
      description: "New ESG reporting requirements due in 30 days",
      impact: "Potential regulatory penalties and reputational damage",
      probability: 95,
      recommendations: [
        "Accelerate ESG data collection",
        "Engage compliance consultant",
        "Prepare preliminary draft report"
      ],
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      status: 'active'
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
          <h3 className="text-lg font-semibold">Institutional Dashboard</h3>
          <p className="text-sm text-muted-foreground">
            Comprehensive institutional oversight with regulatory compliance, risk management, and operational metrics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Shield className="h-3 w-3 mr-1" />
            Institutional Grade
          </Badge>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">4.2B</div>
            <div className="text-sm text-muted-foreground">Assets Under Management</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-green-600">94%</div>
            <div className="text-sm text-muted-foreground">Compliance Score</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-orange-600">67.3M</div>
            <div className="text-sm text-muted-foreground">Value at Risk (95%)</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">8.4</div>
            <div className="text-sm text-muted-foreground">Stress Test Score</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Performance Overview</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="risks">Risk Management</TabsTrigger>
          <TabsTrigger value="reporting">Reporting</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <InstitutionalMetricsGrid metrics={mockInstitutionalMetrics} />
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <CompliancePanel complianceData={mockComplianceData} />
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Compliance Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { date: "Feb 15, 2025", task: "Basel III Quarterly Report", status: "upcoming" },
                    { date: "Feb 28, 2025", task: "ESG Disclosure Submission", status: "critical" },
                    { date: "Mar 15, 2025", task: "IFRS Annual Audit", status: "upcoming" },
                    { date: "Mar 31, 2025", task: "Risk Assessment Review", status: "planned" }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium text-sm">{item.task}</div>
                        <div className="text-xs text-muted-foreground">{item.date}</div>
                      </div>
                      <Badge variant={
                        item.status === 'critical' ? 'destructive' :
                        item.status === 'upcoming' ? 'secondary' : 'outline'
                      }>
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="risks" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RiskAlertsPanel alerts={mockRiskAlerts} />
            </div>
            
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Risk Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { type: "Market Risk", level: "Medium", score: 6.2 },
                      { type: "Credit Risk", level: "Low", score: 3.8 },
                      { type: "Operational Risk", level: "Low", score: 4.1 },
                      { type: "Liquidity Risk", level: "Low", score: 2.9 }
                    ].map((risk, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">{risk.type}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">{risk.score}</span>
                          <Badge variant={
                            risk.level === 'High' ? 'destructive' :
                            risk.level === 'Medium' ? 'secondary' : 'outline'
                          }>
                            {risk.level}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Stress Test Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { scenario: "Market Crash (-30%)", impact: "-18.7%" },
                      { scenario: "Currency Crisis", impact: "-24.3%" },
                      { scenario: "Credit Event", impact: "-12.1%" },
                      { scenario: "Liquidity Shock", impact: "-8.9%" }
                    ].map((test, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{test.scenario}</span>
                        <span className="font-medium text-red-600">{test.impact}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reporting" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Report Generation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Daily Risk Report", frequency: "Daily", lastRun: "Today 06:00", status: "completed" },
                    { name: "Weekly Performance Summary", frequency: "Weekly", lastRun: "Mon 08:00", status: "completed" },
                    { name: "Monthly Compliance Report", frequency: "Monthly", lastRun: "Jan 31 23:59", status: "completed" },
                    { name: "Quarterly Regulatory Filing", frequency: "Quarterly", lastRun: "Dec 31 18:00", status: "completed" }
                  ].map((report, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium text-sm">{report.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {report.frequency} • Last: {report.lastRun}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{report.status}</Badge>
                        <Button size="sm" variant="outline">
                          <Download 
                            className="h-3 w-3" 
                            onClick={() => console.log("Download report clicked")}
                          />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Quality Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { metric: "Data Completeness", value: 98.7, target: 98.0 },
                    { metric: "Data Accuracy", value: 99.2, target: 99.0 },
                    { metric: "Data Timeliness", value: 96.8, target: 95.0 },
                    { metric: "Data Consistency", value: 97.5, target: 96.0 }
                  ].map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{item.metric}</span>
                        <span className="font-medium">{item.value}%</span>
                      </div>
                      <Progress value={item.value} className="h-2" />
                      <div className="text-xs text-muted-foreground">
                        Target: {item.target}%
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
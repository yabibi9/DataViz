import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Leaf, 
  Users, 
  Building, 
  Award,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Target,
  Globe,
  BarChart3
} from "lucide-react";

interface ESGMetrics {
  environmental: {
    score: number;
    carbonFootprint: number;
    renewableEnergy: number;
    waterUsage: number;
    wasteReduction: number;
    trend: 'improving' | 'stable' | 'declining';
  };
  social: {
    score: number;
    jobCreation: number;
    genderEquality: number;
    communityImpact: number;
    healthSafety: number;
    trend: 'improving' | 'stable' | 'declining';
  };
  governance: {
    score: number;
    transparency: number;
    boardDiversity: number;
    ethicalPractices: number;
    riskManagement: number;
    trend: 'improving' | 'stable' | 'declining';
  };
  overall: {
    score: number;
    rating: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC';
    percentile: number;
  };
}

interface ImpactMetrics {
  directJobs: number;
  indirectJobs: number;
  co2Reduction: number;
  peopleServed: number;
  economicValue: number;
  socialReturn: number;
}

interface ESGComparison {
  project: string;
  sector: string;
  esgScore: number;
  environmental: number;
  social: number;
  governance: number;
  rating: string;
  trend: 'up' | 'down' | 'stable';
}

function ESGScoreCard({ title, score, trend, icon, details }: {
  title: string;
  score: number;
  trend: 'improving' | 'stable' | 'declining';
  icon: React.ReactNode;
  details: Record<string, number>;
}) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 dark:bg-green-950/20";
    if (score >= 60) return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20";
    return "text-red-600 bg-red-50 dark:bg-red-950/20";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'declining': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <CheckCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <Card className={`${getScoreColor(score)} border-l-4 ${
      score >= 80 ? 'border-l-green-500' :
      score >= 60 ? 'border-l-yellow-500' : 'border-l-red-500'
    }`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {icon}
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
          </div>
          <div className="flex items-center space-x-1">
            {getTrendIcon(trend)}
            <span className="text-xs capitalize">{trend}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="text-center">
            <span className="text-3xl font-bold">{score}</span>
            <span className="text-sm text-muted-foreground">/100</span>
          </div>
          
          <Progress value={score} className="h-2" />
          
          <div className="space-y-1">
            {Object.entries(details).map(([key, value]) => (
              <div key={key} className="flex justify-between text-xs">
                <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <span>{value}/100</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ImpactDashboard({ metrics }: { metrics: ImpactMetrics }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {metrics.directJobs.toLocaleString()}
          </div>
          <div className="text-sm text-muted-foreground">Direct Jobs Created</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            {metrics.co2Reduction.toLocaleString()}t
          </div>
          <div className="text-sm text-muted-foreground">CO2 Reduction</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {metrics.peopleServed.toLocaleString()}
          </div>
          <div className="text-sm text-muted-foreground">People Served</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">
            ${metrics.economicValue.toFixed(1)}M
          </div>
          <div className="text-sm text-muted-foreground">Economic Value</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-teal-600">
            {metrics.socialReturn.toFixed(1)}x
          </div>
          <div className="text-sm text-muted-foreground">Social ROI</div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-indigo-600">
            {metrics.indirectJobs.toLocaleString()}
          </div>
          <div className="text-sm text-muted-foreground">Indirect Jobs</div>
        </CardContent>
      </Card>
    </div>
  );
}

function ESGComparison({ comparisons }: { comparisons: ESGComparison[] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-8 gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
        <div>Project</div>
        <div>Sector</div>
        <div>ESG Score</div>
        <div>Environment</div>
        <div>Social</div>
        <div>Governance</div>
        <div>Rating</div>
        <div>Trend</div>
      </div>
      
      {comparisons.map((comparison, index) => (
        <div key={index} className="grid grid-cols-8 gap-4 items-center py-2 border-b border-border/50">
          <div className="font-medium text-sm">{comparison.project}</div>
          <div className="text-sm text-muted-foreground">{comparison.sector}</div>
          <div className="text-center">
            <Badge variant={comparison.esgScore >= 80 ? 'default' : 
                           comparison.esgScore >= 60 ? 'secondary' : 'destructive'}>
              {comparison.esgScore}
            </Badge>
          </div>
          <div className="text-center text-sm">{comparison.environmental}</div>
          <div className="text-center text-sm">{comparison.social}</div>
          <div className="text-center text-sm">{comparison.governance}</div>
          <div className="text-center">
            <Badge variant="outline">{comparison.rating}</Badge>
          </div>
          <div className="text-center">
            {comparison.trend === 'up' ? 
              <TrendingUp className="h-4 w-4 text-green-600 mx-auto" /> :
              comparison.trend === 'down' ?
              <AlertTriangle className="h-4 w-4 text-red-600 mx-auto" /> :
              <CheckCircle className="h-4 w-4 text-gray-600 mx-auto" />
            }
          </div>
        </div>
      ))}
    </div>
  );
}

export function ESGAnalytics() {
  const [selectedTab, setSelectedTab] = useState('overview');
  
  const { data: esgData, isLoading } = useQuery({
    queryKey: ["/api/analytics/esg-comprehensive"],
    refetchInterval: 60000,
  });

  const mockESGMetrics: ESGMetrics = {
    environmental: {
      score: 85,
      carbonFootprint: 78,
      renewableEnergy: 92,
      waterUsage: 83,
      wasteReduction: 87,
      trend: 'improving'
    },
    social: {
      score: 78,
      jobCreation: 85,
      genderEquality: 72,
      communityImpact: 81,
      healthSafety: 74,
      trend: 'improving'
    },
    governance: {
      score: 82,
      transparency: 88,
      boardDiversity: 76,
      ethicalPractices: 84,
      riskManagement: 80,
      trend: 'stable'
    },
    overall: {
      score: 82,
      rating: 'A',
      percentile: 85
    }
  };

  const mockImpactMetrics: ImpactMetrics = {
    directJobs: 12500,
    indirectJobs: 38700,
    co2Reduction: 245000,
    peopleServed: 890000,
    economicValue: 156.8,
    socialReturn: 4.2
  };

  const mockComparisons: ESGComparison[] = [
    {
      project: "Kenya Solar Grid",
      sector: "Renewable Energy",
      esgScore: 88,
      environmental: 92,
      social: 85,
      governance: 87,
      rating: "A+",
      trend: 'up'
    },
    {
      project: "Nigeria FinTech",
      sector: "Financial Services",
      esgScore: 75,
      environmental: 68,
      social: 82,
      governance: 75,
      rating: "A-",
      trend: 'up'
    },
    {
      project: "Ghana Infrastructure",
      sector: "Infrastructure",
      esgScore: 82,
      environmental: 78,
      social: 86,
      governance: 82,
      rating: "A",
      trend: 'stable'
    },
    {
      project: "Morocco Agriculture",
      sector: "Agriculture",
      esgScore: 79,
      environmental: 85,
      social: 74,
      governance: 78,
      rating: "A-",
      trend: 'up'
    }
  ];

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
          <h3 className="text-lg font-semibold">ESG Analytics & Impact Assessment</h3>
          <p className="text-sm text-muted-foreground">
            Comprehensive environmental, social, and governance analysis for sustainable investing
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Award className="h-3 w-3 mr-1" />
            ESG Rating: {mockESGMetrics.overall.rating}
          </Badge>
          <Button variant="outline" size="sm">
            <Globe className="h-4 w-4 mr-2" />
            SDG Mapping
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-green-600">
              {mockESGMetrics.overall.score}
            </div>
            <div className="text-sm text-muted-foreground">Overall ESG Score</div>
            <Badge variant="default" className="mt-2">
              {mockESGMetrics.overall.rating} Rating
            </Badge>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">
              {mockESGMetrics.overall.percentile}th
            </div>
            <div className="text-sm text-muted-foreground">Percentile Rank</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {mockImpactMetrics.socialReturn.toFixed(1)}x
            </div>
            <div className="text-sm text-muted-foreground">Social ROI</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-orange-600">
              {(mockImpactMetrics.co2Reduction / 1000).toFixed(0)}K
            </div>
            <div className="text-sm text-muted-foreground">CO2 Tons Reduced</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">ESG Overview</TabsTrigger>
          <TabsTrigger value="impact">Impact Metrics</TabsTrigger>
          <TabsTrigger value="comparison">Benchmarking</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ESGScoreCard
              title="Environmental"
              score={mockESGMetrics.environmental.score}
              trend={mockESGMetrics.environmental.trend}
              icon={<Leaf className="h-5 w-5" />}
              details={{
                carbonFootprint: mockESGMetrics.environmental.carbonFootprint,
                renewableEnergy: mockESGMetrics.environmental.renewableEnergy,
                waterUsage: mockESGMetrics.environmental.waterUsage,
                wasteReduction: mockESGMetrics.environmental.wasteReduction
              }}
            />
            
            <ESGScoreCard
              title="Social"
              score={mockESGMetrics.social.score}
              trend={mockESGMetrics.social.trend}
              icon={<Users className="h-5 w-5" />}
              details={{
                jobCreation: mockESGMetrics.social.jobCreation,
                genderEquality: mockESGMetrics.social.genderEquality,
                communityImpact: mockESGMetrics.social.communityImpact,
                healthSafety: mockESGMetrics.social.healthSafety
              }}
            />
            
            <ESGScoreCard
              title="Governance"
              score={mockESGMetrics.governance.score}
              trend={mockESGMetrics.governance.trend}
              icon={<Building className="h-5 w-5" />}
              details={{
                transparency: mockESGMetrics.governance.transparency,
                boardDiversity: mockESGMetrics.governance.boardDiversity,
                ethicalPractices: mockESGMetrics.governance.ethicalPractices,
                riskManagement: mockESGMetrics.governance.riskManagement
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="impact" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Social & Environmental Impact</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ImpactDashboard metrics={mockImpactMetrics} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>UN Sustainable Development Goals Alignment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { goal: "SDG 1: No Poverty", progress: 78, target: 85 },
                  { goal: "SDG 7: Clean Energy", progress: 92, target: 90 },
                  { goal: "SDG 8: Decent Work", progress: 85, target: 80 },
                  { goal: "SDG 13: Climate Action", progress: 88, target: 85 }
                ].map((sdg, index) => (
                  <div key={index} className="p-3 border rounded">
                    <div className="text-sm font-medium mb-2">{sdg.goal}</div>
                    <Progress value={sdg.progress} className="h-2 mb-1" />
                    <div className="text-xs text-muted-foreground">
                      {sdg.progress}% (Target: {sdg.target}%)
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>ESG Benchmarking</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ESGComparison comparisons={mockComparisons} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>ESG Score Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { month: "Jan 2025", score: 78, change: +2 },
                    { month: "Feb 2025", score: 80, change: +2 },
                    { month: "Mar 2025", score: 82, change: +2 },
                    { month: "Apr 2025", score: 82, change: 0 }
                  ].map((trend, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <span className="font-medium">{trend.month}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold">{trend.score}</span>
                        <span className={`text-sm ${trend.change > 0 ? 'text-green-600' : trend.change < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                          {trend.change > 0 ? '+' : ''}{trend.change}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Improvement Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { area: "Board Gender Diversity", current: 76, target: 85, priority: "High" },
                    { area: "Supply Chain Transparency", current: 68, target: 80, priority: "Medium" },
                    { area: "Community Engagement", current: 72, target: 85, priority: "High" },
                    { area: "Carbon Reporting", current: 78, target: 90, priority: "Medium" }
                  ].map((opportunity, index) => (
                    <div key={index} className="p-3 border rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{opportunity.area}</span>
                        <Badge variant={opportunity.priority === 'High' ? 'destructive' : 'secondary'}>
                          {opportunity.priority}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Current: {opportunity.current}</span>
                          <span>Target: {opportunity.target}</span>
                        </div>
                        <Progress value={(opportunity.current / opportunity.target) * 100} className="h-2" />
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
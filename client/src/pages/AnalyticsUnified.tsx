import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSection } from "@/components/ui/PageSection";
import { StatsGrid } from "@/components/ui/StatsGrid";
import { LoadingStats, LoadingCard } from "@/components/ui/LoadingStates";
import { EmptyState } from "@/components/ui/EmptyStates";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EnterpriseMetricsGrid } from "@/components/analytics/EnterpriseMetricsGrid";
import { RealTimeDataStreaming } from "@/components/analytics/RealTimeDataStreaming";
import { AdvancedVisualization } from "@/components/analytics/AdvancedVisualization";
import { SystemHealthDashboard } from "@/components/analytics/SystemHealthDashboard";
import { AdvancedRiskAssessment } from "@/components/analytics/AdvancedRiskAssessment";
import { MacroeconomicDashboard } from "@/components/analytics/MacroeconomicDashboard";
import { InvestmentDecisionEngine } from "@/components/analytics/InvestmentDecisionEngine";
import { PortfolioOptimization } from "@/components/analytics/PortfolioOptimization";
import { ESGAnalytics } from "@/components/analytics/ESGAnalytics";
import { AdvancedDrillDown } from "@/components/analytics/AdvancedDrillDown";
import { MarketDataPlatform } from "@/components/analytics/MarketDataPlatform";
import { DataIntelligence } from "@/components/analytics/DataIntelligence";
import { InstitutionalDashboard } from "@/components/analytics/InstitutionalDashboard";
import { AdvancedForecasting } from "@/components/analytics/AdvancedForecasting";
import { 
  BarChart3, 
  TrendingUp, 
  Globe, 
  PieChart,
  Activity,
  Download,
  RefreshCw,
  Database,
  Brain,
  Target,
  Shield,
  DollarSign,
  MapPin,
  Filter,
  Eye,
  AlertCircle,
  ChevronRight,
  ArrowLeft,
  Briefcase,
  TrendingDown,
  Building,
  Users
} from "lucide-react";

export function AnalyticsUnified() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [timeframe, setTimeframe] = useState('1y');
  const [isConnected, setIsConnected] = useState(true);

  const { data: analyticsData, isLoading, error, refetch } = useQuery<{
    marketCap: string;
    activeProjects: string;
    avgReturns: string;
    riskScore: string;
  }>({
    queryKey: ["/api/analytics", selectedTab, selectedCountry, selectedSector, timeframe],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: liveData, isLoading: isLoadingLive } = useQuery({
    queryKey: ["/api/live-market-data"],
    refetchInterval: 10000, // More frequent for live data
  });

  const { data: marketIndicators } = useQuery({
    queryKey: ["/api/analytics/market-indicators"],
    refetchInterval: 15000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded animate-pulse w-64" />
          <div className="h-5 bg-muted rounded animate-pulse w-96" />
        </div>
        <div className="h-10 bg-muted rounded animate-pulse w-80" />
        <LoadingStats count={4} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LoadingCard />
          <LoadingCard />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState 
        icon={AlertCircle}
        title="Failed to load analytics data"
        description="Please check your connection and try again."
        action={{
          label: "Try Again",
          onClick: () => refetch(),
          icon: RefreshCw
        }}
      />
    );
  }

  const marketStats = [
    {
      title: "Market Capitalization",
      value: `$${analyticsData?.marketCap || "847"}B`,
      change: { value: 5.2, period: "vs last quarter", trend: "up" as const },
      icon: PieChart,
      variant: "primary" as const
    },
    {
      title: "Active Projects",
      value: analyticsData?.activeProjects || "1,247",
      change: { value: 18, period: "new this month", trend: "up" as const },
      icon: Target
    },
    {
      title: "Average Returns",
      value: `${analyticsData?.avgReturns || "14.2"}%`,
      change: { value: 2.1, period: "YoY improvement", trend: "up" as const },
      icon: TrendingUp,
      variant: "success" as const
    },
    {
      title: "Risk Score",
      value: `${analyticsData?.riskScore || "7.6"}/10`,
      change: { value: 0.3, period: "improvement", trend: "up" as const },
      icon: Shield,
      variant: "warning" as const
    }
  ];

  const countries = [
    { code: 'all', name: 'All Countries' },
    { code: 'KEN', name: 'Kenya' },
    { code: 'NGA', name: 'Nigeria' },
    { code: 'GHA', name: 'Ghana' },
    { code: 'ZAF', name: 'South Africa' },
    { code: 'ETH', name: 'Ethiopia' },
    { code: 'MAR', name: 'Morocco' }
  ];

  const sectors = [
    { code: 'all', name: 'All Sectors' },
    { code: 'renewable_energy', name: 'Renewable Energy' },
    { code: 'agriculture', name: 'Agriculture' },
    { code: 'fintech', name: 'FinTech' },
    { code: 'infrastructure', name: 'Infrastructure' },
    { code: 'healthcare', name: 'Healthcare' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Advanced Analytics"
        description="Real-time market intelligence and investment analytics across African markets"
        icon={BarChart3}
        badge={{ 
          text: isConnected ? "Live Data" : "Simulated", 
          variant: isConnected ? "default" : "secondary" 
        }}
        action={{
          label: "Export Report",
          onClick: () => console.log("Export report"),
          icon: Download,
          variant: "outline"
        }}
      >
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-muted-foreground">Country:</span>
            <select 
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="text-sm border border-border rounded px-2 py-1"
            >
              {countries.map(country => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-muted-foreground">Sector:</span>
            <select 
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="text-sm border border-border rounded px-2 py-1"
            >
              {sectors.map(sector => (
                <option key={sector.code} value={sector.code}>
                  {sector.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-muted-foreground">Period:</span>
            {['1m', '3m', '6m', '1y', '2y'].map((period) => (
              <Button
                key={period}
                variant={timeframe === period ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeframe(period)}
              >
                {period}
              </Button>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </PageHeader>

      {/* Market Overview Stats */}
      <PageSection>
        <StatsGrid stats={marketStats} columns={4} />
      </PageSection>

      {/* Analytics Tabs */}
      <PageSection>
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="drilldown">Drill-Down</TabsTrigger>
            <TabsTrigger value="market">Market Data</TabsTrigger>
            <TabsTrigger value="intelligence">Intelligence</TabsTrigger>
            <TabsTrigger value="institutional">Institutional</TabsTrigger>
            <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Enterprise Metrics Grid */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Enterprise Analytics</h3>
              <EnterpriseMetricsGrid data={marketIndicators as any} />
            </div>

            {/* Real-time Data Streaming */}
            <div className="space-y-4">
              <RealTimeDataStreaming />
            </div>

            {/* Advanced Visualizations */}
            <div className="space-y-4">
              <AdvancedVisualization />
            </div>

            {/* System Health Dashboard */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">System Performance</h3>
              <SystemHealthDashboard />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Market Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                      <p>Market performance chart</p>
                      <p className="text-sm">Real-time data visualization</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Globe className="h-5 w-5" />
                    <span>Regional Distribution</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { region: 'West Africa', percentage: 35, projects: 445 },
                      { region: 'East Africa', percentage: 28, projects: 349 },
                      { region: 'Southern Africa', percentage: 22, projects: 274 },
                      { region: 'North Africa', percentage: 15, projects: 179 }
                    ].map((item) => (
                      <div key={item.region} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{item.region}</span>
                          <span className="text-muted-foreground">{item.projects} projects</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sectors" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'Renewable Energy', growth: '+24%', projects: 284, avgReturn: '16.2%', risk: 'Medium' },
                { name: 'Agriculture', growth: '+18%', projects: 195, avgReturn: '14.8%', risk: 'Low' },
                { name: 'FinTech', growth: '+42%', projects: 127, avgReturn: '22.1%', risk: 'High' },
                { name: 'Infrastructure', growth: '+12%', projects: 203, avgReturn: '12.5%', risk: 'Low' },
                { name: 'Healthcare', growth: '+31%', projects: 98, avgReturn: '18.7%', risk: 'Medium' },
                { name: 'Manufacturing', growth: '+9%', projects: 156, avgReturn: '11.3%', risk: 'Medium' }
              ].map((sector) => (
                <Card key={sector.name}>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-sm">{sector.name}</h3>
                        <Badge variant={sector.growth.startsWith('+') ? 'default' : 'secondary'}>
                          {sector.growth}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <div className="text-muted-foreground">Projects</div>
                          <div className="font-medium">{sector.projects}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Avg Return</div>
                          <div className="font-medium text-green-600">{sector.avgReturn}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Risk Level</div>
                          <div className="font-medium">{sector.risk}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="countries" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Country Performance</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Click on any country to view detailed investment landscape analysis
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { country: 'Nigeria', flag: '🇳🇬', gdp: '+3.2%', projects: 234, investment: '$1.2B', risk: '6.8' },
                    { country: 'Kenya', flag: '🇰🇪', gdp: '+5.1%', projects: 189, investment: '$890M', risk: '7.2' },
                    { country: 'Ghana', flag: '🇬🇭', gdp: '+4.3%', projects: 156, investment: '$670M', risk: '7.0' },
                    { country: 'South Africa', flag: '🇿🇦', gdp: '+2.8%', projects: 198, investment: '$1.1B', risk: '6.5' },
                    { country: 'Ethiopia', flag: '🇪🇹', gdp: '+6.2%', projects: 134, investment: '$540M', risk: '5.8' }
                  ].map((countryData) => (
                    <div 
                      key={countryData.country} 
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:shadow-md transition-shadow cursor-pointer hover:border-blue-300"
                      onClick={() => {
                        // Navigate to country detail view
                        window.open(`/country-detail/${countryData.country}`, '_blank');
                      }}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{countryData.flag}</span>
                        <div>
                          <div className="font-medium">{countryData.country}</div>
                          <div className="text-sm text-muted-foreground">GDP Growth: {countryData.gdp}</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-6 text-center">
                        <div>
                          <div className="text-sm text-muted-foreground">Projects</div>
                          <div className="font-medium">{countryData.projects}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Investment</div>
                          <div className="font-medium">{countryData.investment}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Risk Score</div>
                          <div className="font-medium">{countryData.risk}/10</div>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="risk" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5" />
                    <span>Risk Matrix</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Shield className="h-8 w-8 mx-auto mb-2" />
                      <p>Risk assessment matrix</p>
                      <p className="text-sm">8-pillar risk analysis</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Risk Factors</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { factor: 'Political Risk', score: 7.2, trend: 'stable' },
                      { factor: 'Currency Risk', score: 6.8, trend: 'improving' },
                      { factor: 'Regulatory Risk', score: 7.5, trend: 'stable' },
                      { factor: 'Market Risk', score: 6.5, trend: 'deteriorating' },
                      { factor: 'Operational Risk', score: 7.8, trend: 'improving' }
                    ].map((risk) => (
                      <div key={risk.factor} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{risk.factor}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">{risk.score}/10</span>
                          <Badge 
                            variant={
                              risk.trend === 'improving' ? 'default' : 
                              risk.trend === 'deteriorating' ? 'destructive' : 'secondary'
                            }
                            className="text-xs"
                          >
                            {risk.trend}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="risk" className="space-y-6">
          <AdvancedRiskAssessment />
        </TabsContent>

        <TabsContent value="macro" className="space-y-6">
          <MacroeconomicDashboard />
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-6">
          <PortfolioOptimization />
        </TabsContent>

        <TabsContent value="esg" className="space-y-6">
          <ESGAnalytics />
        </TabsContent>

        <TabsContent value="drilldown" className="space-y-6">
          <AdvancedDrillDown />
        </TabsContent>

        <TabsContent value="market" className="space-y-6">
          <MarketDataPlatform />
        </TabsContent>

        <TabsContent value="intelligence" className="space-y-6">
          <DataIntelligence />
        </TabsContent>

        <TabsContent value="institutional" className="space-y-6">
          <InstitutionalDashboard />
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-6">
          <AdvancedForecasting />
        </TabsContent>

        <TabsContent value="additional" className="space-y-6">
          <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-5 w-5" />
                  <span>AI-Powered Forecasts</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold">Market Predictions</h4>
                    {[
                      { metric: 'African GDP Growth (2025)', prediction: '4.2%', confidence: '87%' },
                      { metric: 'FDI Inflows', prediction: '+15%', confidence: '73%' },
                      { metric: 'Infrastructure Investment', prediction: '$45B', confidence: '81%' },
                      { metric: 'Renewable Energy Capacity', prediction: '+28%', confidence: '92%' }
                    ].map((forecast) => (
                      <div key={forecast.metric} className="flex justify-between items-center">
                        <div>
                          <div className="text-sm font-medium">{forecast.metric}</div>
                          <div className="text-lg font-bold text-primary">{forecast.prediction}</div>
                        </div>
                        <Badge variant="outline">{forecast.confidence} confidence</Badge>
                      </div>
                    ))}
                  </div>
                  
                  <div className="h-64 flex items-center justify-center text-muted-foreground border border-border rounded-lg">
                    <div className="text-center">
                      <TrendingUp className="h-8 w-8 mx-auto mb-2" />
                      <p>Forecast visualization</p>
                      <p className="text-sm">AI-powered predictions</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </PageSection>
    </div>
  );
}
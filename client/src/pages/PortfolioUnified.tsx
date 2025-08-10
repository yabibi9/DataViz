import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSection } from "@/components/ui/PageSection";
import { StatsGrid } from "@/components/ui/StatsGrid";
import { LoadingStats, LoadingGrid } from "@/components/ui/LoadingStates";
import { EmptyState, ErrorState } from "@/components/ui/EmptyStates";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  PieChart, 
  TrendingUp, 
  Wallet, 
  Target,
  DollarSign,
  BarChart3,
  Calendar,
  Download,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Shield,
  Globe,
  Building2
} from "lucide-react";

export function PortfolioUnified() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [timeframe, setTimeframe] = useState('1y');

  const { data: portfolioData, isLoading, error, refetch } = useQuery({
    queryKey: ["/api/portfolio", timeframe],
  });

  const { data: investments, isLoading: isLoadingInvestments } = useQuery({
    queryKey: ["/api/portfolio/investments"],
  });

  const { data: performance, isLoading: isLoadingPerformance } = useQuery({
    queryKey: ["/api/portfolio/performance", timeframe],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded animate-pulse w-48" />
          <div className="h-5 bg-muted rounded animate-pulse w-96" />
        </div>
        <LoadingStats count={4} />
        <LoadingGrid count={6} columns={3} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState 
        onRetry={refetch}
        message="Failed to load portfolio data. Please check your connection and try again."
      />
    );
  }

  const portfolioStats = [
    {
      title: "Total Portfolio Value",
      value: `$${portfolioData?.totalValue || "12.4"}M`,
      change: { value: 8.2, period: "vs last quarter", trend: "up" as const },
      icon: Wallet,
      variant: "primary" as const
    },
    {
      title: "Active Investments",
      value: portfolioData?.activeInvestments || "23",
      change: { value: 2, period: "new this quarter", trend: "up" as const },
      icon: Target
    },
    {
      title: "Total Returns",
      value: `${portfolioData?.totalReturns || "16.7"}%`,
      change: { value: 3.2, period: "YoY improvement", trend: "up" as const },
      icon: TrendingUp,
      variant: "success" as const
    },
    {
      title: "Risk Score",
      value: `${portfolioData?.riskScore || "7.2"}/10`,
      change: { value: 0.5, period: "improvement", trend: "up" as const },
      icon: Shield,
      variant: "warning" as const
    }
  ];

  const mockInvestments = [
    {
      id: '1',
      name: 'Kenya Solar Grid Project',
      country: 'Kenya',
      sector: 'Renewable Energy',
      amount: 2500000,
      dateInvested: '2024-01-15',
      currentValue: 2890000,
      returns: 15.6,
      status: 'performing'
    },
    {
      id: '2',
      name: 'Ghana AgriTech Hub',
      country: 'Ghana',
      sector: 'Agriculture',
      amount: 1800000,
      dateInvested: '2024-03-22',
      currentValue: 2070000,
      returns: 15.0,
      status: 'performing'
    },
    {
      id: '3',
      name: 'Nigerian FinTech Platform',
      country: 'Nigeria',
      sector: 'Technology',
      amount: 3200000,
      dateInvested: '2023-11-08',
      currentValue: 4160000,
      returns: 30.0,
      status: 'outperforming'
    },
    {
      id: '4',
      name: 'Ethiopia Infrastructure Bond',
      country: 'Ethiopia',
      sector: 'Infrastructure',
      amount: 5000000,
      dateInvested: '2023-06-10',
      currentValue: 4850000,
      returns: -3.0,
      status: 'underperforming'
    }
  ];

  const sectorAllocation = [
    { sector: 'Renewable Energy', percentage: 35, value: 4.34 },
    { sector: 'Technology', percentage: 25, value: 3.10 },
    { sector: 'Agriculture', percentage: 20, value: 2.48 },
    { sector: 'Infrastructure', percentage: 15, value: 1.86 },
    { sector: 'Healthcare', percentage: 5, value: 0.62 }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'outperforming': return 'bg-green-100 text-green-800';
      case 'performing': return 'bg-blue-100 text-blue-800';
      case 'underperforming': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Investment Portfolio"
        description="Monitor and manage your African investment portfolio with detailed analytics and performance tracking"
        icon={PieChart}
        badge={{ text: "Live Tracking", variant: "secondary" }}
        action={{
          label: "Add Investment",
          onClick: () => console.log("Add investment"),
          icon: Plus
        }}
      >
        {/* Timeframe Selector */}
        <div className="flex items-center space-x-2">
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
      </PageHeader>

      {/* Portfolio Stats */}
      <PageSection>
        <StatsGrid stats={portfolioStats} columns={4} />
      </PageSection>

      {/* Portfolio Tabs */}
      <PageSection>
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="investments">Investments</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="allocation">Allocation</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Portfolio Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                      <p>Portfolio performance chart</p>
                      <p className="text-sm">Historical returns visualization</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Globe className="h-5 w-5" />
                    <span>Geographic Distribution</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { country: 'Nigeria', percentage: 28, flag: '🇳🇬' },
                      { country: 'Kenya', percentage: 24, flag: '🇰🇪' },
                      { country: 'Ghana', percentage: 18, flag: '🇬🇭' },
                      { country: 'South Africa', percentage: 16, flag: '🇿🇦' },
                      { country: 'Others', percentage: 14, flag: '🌍' }
                    ].map((item) => (
                      <div key={item.country} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <div className="flex items-center space-x-2">
                            <span>{item.flag}</span>
                            <span>{item.country}</span>
                          </div>
                          <span className="text-muted-foreground">{item.percentage}%</span>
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Top Performer</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="font-medium">Nigerian FinTech Platform</div>
                    <div className="text-2xl font-bold text-green-600">+30.0%</div>
                    <div className="text-sm text-muted-foreground">Returns since investment</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="font-medium">Ghana AgriTech Hub</div>
                    <div className="text-sm text-muted-foreground">Dividend payment received</div>
                    <div className="text-sm font-medium text-green-600">+$45,000</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Next Milestone</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="font-medium">Kenya Solar Grid</div>
                    <div className="text-sm text-muted-foreground">Expected completion</div>
                    <div className="text-sm font-medium">Q2 2025</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="investments" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Active Investments</h3>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Investment
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {mockInvestments.map((investment) => (
                <Card key={investment.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-3">
                          <h4 className="font-medium">{investment.name}</h4>
                          <Badge className={getStatusColor(investment.status)}>
                            {investment.status}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{investment.country}</span>
                          <span>•</span>
                          <span>{investment.sector}</span>
                          <span>•</span>
                          <span>Invested {new Date(investment.dateInvested).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div className="text-right space-y-1">
                        <div className="font-medium">
                          ${investment.currentValue.toLocaleString()}
                        </div>
                        <div className={`text-sm flex items-center space-x-1 ${
                          investment.returns >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {investment.returns >= 0 ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          <span>{investment.returns >= 0 ? '+' : ''}{investment.returns}%</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Performance Analytics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4" />
                    <p className="text-lg font-medium">Performance Analytics</p>
                    <p className="text-sm">Detailed charts and metrics would be displayed here</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Risk Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { metric: 'Sharpe Ratio', value: '1.24', status: 'good' },
                      { metric: 'Max Drawdown', value: '-5.8%', status: 'acceptable' },
                      { metric: 'Beta', value: '0.87', status: 'good' },
                      { metric: 'Alpha', value: '3.2%', status: 'excellent' }
                    ].map((item) => (
                      <div key={item.metric} className="flex justify-between items-center">
                        <span className="text-sm font-medium">{item.metric}</span>
                        <div className="text-right">
                          <div className="font-medium">{item.value}</div>
                          <Badge 
                            variant={item.status === 'excellent' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {item.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Returns Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { period: '1 Month', returns: '+2.4%' },
                      { period: '3 Months', returns: '+7.8%' },
                      { period: '6 Months', returns: '+12.5%' },
                      { period: '1 Year', returns: '+16.7%' },
                      { period: 'Since Inception', returns: '+28.9%' }
                    ].map((item) => (
                      <div key={item.period} className="flex justify-between items-center">
                        <span className="text-sm">{item.period}</span>
                        <span className="font-medium text-green-600">{item.returns}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="allocation" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sector Allocation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sectorAllocation.map((item) => (
                      <div key={item.sector} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{item.sector}</span>
                          <span className="text-muted-foreground">
                            ${item.value}M ({item.percentage}%)
                          </span>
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

              <Card>
                <CardHeader>
                  <CardTitle>Rebalancing Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Technology Underweight</h4>
                      <p className="text-sm text-blue-700">
                        Consider increasing technology allocation by 5-10% to match target portfolio.
                      </p>
                      <Button variant="outline" size="sm" className="mt-2">
                        View Opportunities
                      </Button>
                    </div>
                    
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Renewable Energy Strong</h4>
                      <p className="text-sm text-green-700">
                        Current allocation performing well. Consider maintaining current position.
                      </p>
                    </div>
                    
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <h4 className="font-medium text-yellow-900 mb-2">Geographic Concentration</h4>
                      <p className="text-sm text-yellow-700">
                        Consider diversifying into East African markets for better balance.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </PageSection>
    </div>
  );
}
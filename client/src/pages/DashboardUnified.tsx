import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSection } from "@/components/ui/PageSection";
import { StatsGrid, StatCard } from "@/components/ui/StatsGrid";
import { LoadingStats, LoadingGrid } from "@/components/ui/LoadingStates";
import { EmptyState, ErrorState } from "@/components/ui/EmptyStates";
import { ProjectCard } from "@/components/marketplace/ProjectCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart3, 
  TrendingUp, 
  Shield, 
  Target, 
  DollarSign, 
  Users,
  Plus,
  ArrowRight,
  Activity,
  Globe
} from "lucide-react";

export function DashboardUnified() {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');

  const { data: dashboardData, isLoading, error, refetch } = useQuery<{
    stats: {
      totalProjects: number;
      totalInvestments: string;
      portfolioCompanies: number;
      avgRiskScore: string;
    };
  }>({
    queryKey: ["/api/dashboard", selectedPeriod],
  });

  const { data: featuredProjects = [], isLoading: isLoadingProjects } = useQuery<any[]>({
    queryKey: ["/api/projects?featured=true&limit=4"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded animate-pulse w-48" />
          <div className="h-5 bg-muted rounded animate-pulse w-96" />
        </div>
        <LoadingStats count={4} />
        <LoadingGrid count={4} columns={4} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState 
        onRetry={refetch}
        message="Failed to load dashboard data. Please check your connection and try again."
      />
    );
  }

  const stats = [
    {
      title: "Total Projects",
      value: dashboardData?.stats?.totalProjects || "127",
      change: { value: 12, period: "vs last month", trend: "up" as const },
      icon: Target,
      variant: "primary" as const
    },
    {
      title: "Active Investments",
      value: `$${dashboardData?.stats?.totalInvestments || "2.4"}B`,
      change: { value: 8, period: "vs last month", trend: "up" as const },
      icon: DollarSign,
      variant: "success" as const
    },
    {
      title: "Portfolio Companies",
      value: dashboardData?.stats?.portfolioCompanies || "45",
      change: { value: 3, period: "new this month", trend: "up" as const },
      icon: Users
    },
    {
      title: "Risk Score",
      value: dashboardData?.stats?.avgRiskScore || "7.8/10",
      change: { value: 2, period: "improvement", trend: "up" as const },
      icon: Shield,
      variant: "warning" as const
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Investment Dashboard"
        description="Monitor your African investment portfolio with real-time analytics and risk insights"
        icon={BarChart3}
        badge={{ text: "Live Data", variant: "secondary" }}
        action={{
          label: "New Investment",
          onClick: () => console.log("New investment"),
          icon: Plus
        }}
      >
        {/* Period Selector */}
        <div className="flex items-center space-x-2">
          {['7d', '30d', '90d', '1y'].map((period) => (
            <Button
              key={period}
              variant={selectedPeriod === period ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPeriod(period)}
            >
              {period}
            </Button>
          ))}
        </div>
      </PageHeader>

      {/* Stats Overview */}
      <PageSection>
        <StatsGrid stats={stats} columns={4} />
      </PageSection>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Performance */}
        <PageSection variant="card" title="Portfolio Performance" icon={TrendingUp} className="lg:col-span-2">
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <Activity className="h-8 w-8 mx-auto mb-2" />
              <p>Portfolio performance chart would be here</p>
              <p className="text-sm">Connect to live data sources</p>
            </div>
          </div>
        </PageSection>

        {/* Quick Actions */}
        <PageSection variant="card" title="Quick Actions">
          <div className="space-y-3">
            <Button className="w-full justify-start" variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Investment
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Shield className="h-4 w-4 mr-2" />
              Risk Assessment
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Globe className="h-4 w-4 mr-2" />
              Market Analysis
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </PageSection>
      </div>

      {/* Featured Projects */}
      <PageSection 
        title="Featured Investment Opportunities" 
        description="Curated high-potential projects from across Africa"
      >
        {isLoadingProjects ? (
          <LoadingGrid count={4} columns={4} />
        ) : Array.isArray(featuredProjects) && featuredProjects.length > 0 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredProjects.slice(0, 4).map((project: any) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onCompare={() => console.log('Compare', project.id)}
                  onViewDetails={() => console.log('View details', project.id)}
                  onExpressInterest={() => console.log('Express interest', project.id)}
                  isComparing={false}
                />
              ))}
            </div>
            <div className="text-center">
              <Button variant="outline">
                View All Projects
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            title="No featured projects available"
            description="Check back later for new investment opportunities"
            action={{
              label: "Browse All Projects",
              onClick: () => console.log("Browse projects")
            }}
          />
        )}
      </PageSection>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PageSection variant="card" title="Recent Activity">
          <div className="space-y-4">
            {[
              { type: "investment", description: "New investment in Kenya Solar Project", amount: "$2.5M", time: "2 hours ago" },
              { type: "update", description: "Ghana AgriTech Hub reached 85% completion", time: "5 hours ago" },
              { type: "alert", description: "Currency risk alert for NGN projects", time: "1 day ago" },
              { type: "milestone", description: "Rwanda Health Platform went operational", time: "2 days ago" }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.description}</p>
                  <p className="text-xs text-muted-foreground">{item.time}</p>
                </div>
                {item.amount && (
                  <Badge variant="secondary">{item.amount}</Badge>
                )}
              </div>
            ))}
          </div>
        </PageSection>

        <PageSection variant="card" title="Market Insights">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="text-2xl font-bold text-green-600">+12%</div>
                <div className="text-xs text-muted-foreground">African GDP Growth</div>
              </div>
              <div className="text-center p-4 border border-border rounded-lg">
                <div className="text-2xl font-bold text-blue-600">$45B</div>
                <div className="text-xs text-muted-foreground">FDI Inflows</div>
              </div>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-1">Top Performing Sector</p>
              <p className="text-lg font-bold text-primary">Renewable Energy</p>
              <p className="text-xs text-muted-foreground">18.5% average returns</p>
            </div>
          </div>
        </PageSection>
      </div>
    </div>
  );
}
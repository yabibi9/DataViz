import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSection } from "@/components/ui/PageSection";
import { LoadingStats, LoadingCard } from "@/components/ui/LoadingStates";
import { EmptyState } from "@/components/ui/EmptyStates";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  BarChart3, 
  TrendingUp, 
  Globe, 
  PieChart,
  Activity,
  Download,
  RefreshCw,
  Filter,
  Search,
  Shield,
  DollarSign,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Database,
  BookOpen,
  Settings,
  Bell,
  ArrowUpDown,
  Eye,
  FileText,
  Zap,
  TrendingDown
} from "lucide-react";

// Advanced Analytics Module - Institutional Grade African Investment Platform
export function AdvancedAnalytics() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [timeframe, setTimeframe] = useState('1y');
  const [isConnected, setIsConnected] = useState(true);

  // Filters for Project Screener
  const [projectFilters, setProjectFilters] = useState({
    stage: 'all',
    ticketSize: [0, 100], // Million USD
    expectedIRR: [0, 30], // Percentage
    currency: 'all',
    tenor: 'all',
    blendedFinance: false,
    dataVetted: false,
    hedgeAvailable: false,
    permitsInHand: false
  });

  const { data: analyticsData, isLoading, error, refetch } = useQuery<{
    marketCap: string;
    activeProjects: string;
    avgReturns: string;
    riskScore: string;
    readinessScore: string;
    policyStabilityIndex: string;
    dataFreshness: string;
    esgAssuranceLevel: string;
  }>({
    queryKey: ["/api/analytics/advanced", selectedTab, selectedCountry, selectedSector, timeframe],
    refetchInterval: 30000,
  });

  const { data: liveData, isLoading: isLoadingLive } = useQuery({
    queryKey: ["/api/live-market-data"],
    refetchInterval: 10000,
  });

  const { data: projectsData, isLoading: isLoadingProjects } = useQuery({
    queryKey: ["/api/projects/screener", projectFilters],
    refetchInterval: 60000,
  });

  const { data: riskData } = useQuery({
    queryKey: ["/api/risk-assessment", selectedCountry, selectedSector],
    refetchInterval: 30000,
  });

  const { data: policyData } = useQuery({
    queryKey: ["/api/policy-tracker", selectedCountry],
    refetchInterval: 300000, // 5 minutes
  });

  const { data: fxData } = useQuery({
    queryKey: ["/api/fx-data"],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded animate-pulse w-48" />
          <div className="h-5 bg-muted rounded animate-pulse w-96" />
        </div>
        <LoadingStats count={6} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-64 bg-muted rounded animate-pulse" />
          <div className="h-64 bg-muted rounded animate-pulse" />
          <div className="h-64 bg-muted rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState 
        icon={AlertTriangle}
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data & Analytics"
        description="Institutional-grade African investment intelligence and decision support"
        badge={isConnected ? { text: "LIVE DATA", variant: "default" } : { text: "OFFLINE", variant: "destructive" }}
      >
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Label htmlFor="country-filter">Country:</Label>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="nigeria">Nigeria</SelectItem>
                <SelectItem value="kenya">Kenya</SelectItem>
                <SelectItem value="ghana">Ghana</SelectItem>
                <SelectItem value="rwanda">Rwanda</SelectItem>
                <SelectItem value="south-africa">South Africa</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Label htmlFor="sector-filter">Sector:</Label>
            <Select value={selectedSector} onValueChange={setSelectedSector}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sectors</SelectItem>
                <SelectItem value="renewable-energy">Renewable Energy</SelectItem>
                <SelectItem value="agriculture">Agriculture</SelectItem>
                <SelectItem value="infrastructure">Infrastructure</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </PageHeader>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="screener">Project Screener</TabsTrigger>
          <TabsTrigger value="risk">Risk & Readiness</TabsTrigger>
          <TabsTrigger value="policy">Policy Tracker</TabsTrigger>
          <TabsTrigger value="fx">FX & Hedging</TabsTrigger>
          <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
          <TabsTrigger value="impact">Impact & ESG</TabsTrigger>
          <TabsTrigger value="dataroom">Data Room</TabsTrigger>
          <TabsTrigger value="studio">Analytics Studio</TabsTrigger>
        </TabsList>

        {/* 1. Overview (Country/Sector Snapshot) */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Readiness Score</p>
                    <p className="text-2xl font-bold">{analyticsData?.readinessScore || "87"}</p>
                  </div>
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <div className="mt-2">
                  <Badge variant="secondary">Grade A-</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">AfroRisk Rating</p>
                    <p className="text-2xl font-bold">{analyticsData?.riskScore || "7.6"}/10</p>
                  </div>
                  <Shield className="h-8 w-8 text-green-600" />
                </div>
                <div className="mt-2">
                  <Badge variant="outline">Low Risk</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Policy Stability</p>
                    <p className="text-2xl font-bold">{analyticsData?.policyStabilityIndex || "72"}</p>
                  </div>
                  <BookOpen className="h-8 w-8 text-blue-600" />
                </div>
                <div className="mt-2">
                  <Badge variant="secondary">Stable</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Data Freshness</p>
                    <p className="text-2xl font-bold">{analyticsData?.dataFreshness || "94"}%</p>
                  </div>
                  <Database className="h-8 w-8 text-orange-600" />
                </div>
                <div className="mt-2">
                  <Badge variant="secondary">Fresh</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Country x Sector Heatmap */}
          <PageSection title="Risk-Return Heatmap" description="Countries × Sectors with A–E risk grade and expected IRR ranges">
            <div className="grid grid-cols-6 gap-2 text-xs">
              <div className="font-medium">Country/Sector</div>
              <div className="font-medium text-center">Renewable Energy</div>
              <div className="font-medium text-center">Agriculture</div>
              <div className="font-medium text-center">Infrastructure</div>
              <div className="font-medium text-center">Technology</div>
              <div className="font-medium text-center">Healthcare</div>
              
              {['Nigeria', 'Kenya', 'Ghana', 'Rwanda', 'South Africa'].map((country, countryIdx) => (
                <React.Fragment key={`country-row-${countryIdx}`}>
                  <div className="font-medium py-2">{country}</div>
                  {['renewable-energy', 'agriculture', 'infrastructure', 'technology', 'healthcare'].map((sector, idx) => (
                    <div key={`${country}-${sector}-${idx}`} className="p-2 rounded border text-center">
                      <div className="font-bold text-green-600">A-</div>
                      <div className="text-xs text-muted-foreground">12-15%</div>
                      <div className="w-full bg-muted rounded-full h-1 mt-1">
                        <div className="bg-green-500 h-1 rounded-full" style={{width: `${85 + idx * 3}%`}}></div>
                      </div>
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </PageSection>

          {/* KPI Tiles */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: "GDP Growth", value: "+6.2%", trend: "up", icon: TrendingUp },
              { label: "Inflation", value: "8.4%", trend: "down", icon: TrendingDown },
              { label: "Policy Stability", value: "72/100", trend: "up", icon: Shield },
              { label: "Grid Reliability", value: "89%", trend: "up", icon: Zap },
              { label: "FX Volatility", value: "12.3%", trend: "down", icon: BarChart3 },
              { label: "Sovereign Spread", value: "245bp", trend: "down", icon: Globe }
            ].map((kpi, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{kpi.label}</p>
                      <p className="text-lg font-bold">{kpi.value}</p>
                    </div>
                    <kpi.icon className={`h-5 w-5 ${kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}`} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 2. Project Screener */}
        <TabsContent value="screener" className="space-y-6">
          <PageSection title="Project Screener" description="Filter and compare investment opportunities">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="space-y-4">
                <div>
                  <Label>Project Stage</Label>
                  <Select value={projectFilters.stage} onValueChange={(value) => setProjectFilters({...projectFilters, stage: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Stages</SelectItem>
                      <SelectItem value="development">Development</SelectItem>
                      <SelectItem value="ready">Investment Ready</SelectItem>
                      <SelectItem value="operational">Operational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Ticket Size (USD Million)</Label>
                  <div className="px-2 py-4">
                    <Slider
                      value={projectFilters.ticketSize}
                      onValueChange={(value) => setProjectFilters({...projectFilters, ticketSize: value})}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>${projectFilters.ticketSize[0]}M</span>
                      <span>${projectFilters.ticketSize[1]}M</span>
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Expected IRR (%)</Label>
                  <div className="px-2 py-4">
                    <Slider
                      value={projectFilters.expectedIRR}
                      onValueChange={(value) => setProjectFilters({...projectFilters, expectedIRR: value})}
                      max={30}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>{projectFilters.expectedIRR[0]}%</span>
                      <span>{projectFilters.expectedIRR[1]}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="data-vetted"
                      checked={projectFilters.dataVetted}
                      onCheckedChange={(checked) => setProjectFilters({...projectFilters, dataVetted: checked})}
                    />
                    <Label htmlFor="data-vetted">Data-Vetted ✔</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="blended-finance"
                      checked={projectFilters.blendedFinance}
                      onCheckedChange={(checked) => setProjectFilters({...projectFilters, blendedFinance: checked})}
                    />
                    <Label htmlFor="blended-finance">Blended-Finance Fit ✔</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="hedge-available"
                      checked={projectFilters.hedgeAvailable}
                      onCheckedChange={(checked) => setProjectFilters({...projectFilters, hedgeAvailable: checked})}
                    />
                    <Label htmlFor="hedge-available">Currency Hedge Available ✔</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="permits-in-hand"
                      checked={projectFilters.permitsInHand}
                      onCheckedChange={(checked) => setProjectFilters({...projectFilters, permitsInHand: checked})}
                    />
                    <Label htmlFor="permits-in-hand">Permits In-Hand ✔</Label>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Search className="h-4 w-4" />
                      <Input placeholder="Search projects..." className="w-64" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <ArrowUpDown className="h-4 w-4 mr-2" />
                        Sort
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {[
                      {
                        title: "Kenya Solar Farm Development",
                        country: "Kenya",
                        sector: "Renewable Energy",
                        stage: "Investment Ready",
                        ticketSize: "$45M",
                        expectedIRR: "14.2%",
                        riskGrade: "A-",
                        flags: ["Data-Vetted", "Hedge Available", "Permits In-Hand"]
                      },
                      {
                        title: "Ghana AgriTech Processing Hub",
                        country: "Ghana", 
                        sector: "Agriculture",
                        stage: "Development",
                        ticketSize: "$28M",
                        expectedIRR: "16.8%",
                        riskGrade: "B+",
                        flags: ["Blended-Finance Fit", "Data-Vetted"]
                      },
                      {
                        title: "Rwanda Digital Infrastructure",
                        country: "Rwanda",
                        sector: "Technology", 
                        stage: "Operational",
                        ticketSize: "$35M",
                        expectedIRR: "13.5%",
                        riskGrade: "A",
                        flags: ["Data-Vetted", "Permits In-Hand"]
                      }
                    ].map((project, index) => (
                      <Card key={index} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold">{project.title}</h3>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                                <span>{project.country}</span>
                                <span>•</span>
                                <span>{project.sector}</span>
                                <span>•</span>
                                <span>{project.stage}</span>
                              </div>
                              <div className="flex items-center space-x-4 mt-2">
                                <Badge variant="outline">{project.ticketSize}</Badge>
                                <Badge variant="secondary">{project.expectedIRR} IRR</Badge>
                                <Badge variant={project.riskGrade.startsWith('A') ? 'default' : 'secondary'}>
                                  {project.riskGrade} Risk
                                </Badge>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {project.flags.map((flag, flagIndex) => (
                                  <Badge key={flagIndex} variant="outline" className="text-xs">
                                    {flag} ✓
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </Button>
                              <Button size="sm">
                                Compare
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </PageSection>
        </TabsContent>

        {/* 3. Risk & Readiness Dashboard */}
        <TabsContent value="risk" className="space-y-6">
          <PageSection title="Risk & Readiness Dashboard" description="Project-level AfroRisk Rating and readiness assessment">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>AfroRisk Rating Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { dimension: "Country Risk", score: 85, color: "bg-green-500" },
                      { dimension: "Sector Risk", score: 78, color: "bg-blue-500" },
                      { dimension: "Counterparty Risk", score: 92, color: "bg-green-600" },
                      { dimension: "Construction Risk", score: 74, color: "bg-yellow-500" },
                      { dimension: "FX/Liquidity Risk", score: 68, color: "bg-orange-500" },
                      { dimension: "Legal/Permits", score: 89, color: "bg-green-500" },
                      { dimension: "ESG/Safeguards", score: 81, color: "bg-blue-500" },
                      { dimension: "Data Quality", score: 94, color: "bg-green-600" }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{item.dimension}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-muted rounded-full h-2">
                            <div className={`${item.color} h-2 rounded-full`} style={{width: `${item.score}%`}}></div>
                          </div>
                          <span className="text-sm font-bold w-8">{item.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Blended Finance Impact</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold">8.2%</div>
                        <div className="text-xs text-muted-foreground">Base WACC</div>
                      </div>
                      <div className="text-center p-4 border rounded-lg bg-green-50">
                        <div className="text-2xl font-bold text-green-600">6.1%</div>
                        <div className="text-xs text-muted-foreground">Blended WACC</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>First-Loss Capital</span>
                        <span className="text-green-600">-120bp</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>DFI Guarantee</span>
                        <span className="text-green-600">-85bp</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Tenor Extension</span>
                        <span className="text-green-600">-35bp</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">DSCR Improvement</span>
                        <span className="text-lg font-bold text-green-600">1.42x → 1.67x</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </PageSection>
        </TabsContent>

        {/* 4. Policy & Regulatory Tracker */}
        <TabsContent value="policy" className="space-y-6">
          <PageSection title="Policy & Regulatory Tracker" description="Legislative events and regulatory changes impact analysis">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button variant="outline" size="sm">
                    <Bell className="h-4 w-4 mr-2" />
                    Set Alerts
                  </Button>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter Events
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">Policy Stability: 72/100</Badge>
                  <Badge variant="outline">12-Month Outlook: Stable</Badge>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  {
                    date: "2025-01-15",
                    country: "Kenya", 
                    type: "Tariff Change",
                    description: "Solar FiT increased to $0.12/kWh (+8%)",
                    impact: "Positive",
                    source: "Energy Regulatory Commission"
                  },
                  {
                    date: "2025-01-08",
                    country: "Nigeria",
                    type: "FX Regulation",
                    description: "New repatriation guidelines for renewable energy projects",
                    impact: "Neutral",
                    source: "Central Bank of Nigeria"
                  },
                  {
                    date: "2024-12-22",
                    country: "Ghana",
                    type: "Land Rights",
                    description: "Streamlined land acquisition for infrastructure projects",
                    impact: "Positive",
                    source: "Lands Commission"
                  }
                ].map((event, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge variant="outline">{event.country}</Badge>
                            <Badge variant="secondary">{event.type}</Badge>
                            <Badge variant={event.impact === 'Positive' ? 'default' : event.impact === 'Negative' ? 'destructive' : 'secondary'}>
                              {event.impact}
                            </Badge>
                          </div>
                          <p className="font-medium">{event.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">Source: {event.source}</p>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          {event.date}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </PageSection>
        </TabsContent>

        {/* 5. FX & Hedging Workbench */}
        <TabsContent value="fx" className="space-y-6">
          <PageSection title="FX & Hedging Workbench" description="Currency risk management and hedging scenarios">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Live FX Rates</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { pair: "USD/NGN", spot: "461.25", change: "-0.8%", vol: "12.3%" },
                      { pair: "USD/KES", spot: "127.45", change: "+0.3%", vol: "8.7%" },
                      { pair: "USD/GHS", spot: "12.85", change: "-1.2%", vol: "15.2%" },
                      { pair: "USD/RWF", spot: "1,285", change: "+0.1%", vol: "6.1%" }
                    ].map((rate, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{rate.pair}</div>
                          <div className="text-sm text-muted-foreground">Volatility: {rate.vol}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{rate.spot}</div>
                          <div className={`text-sm ${rate.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                            {rate.change}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Hedge Calculator</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label>Currency Pair</Label>
                      <Select defaultValue="usd-ngn">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="usd-ngn">USD/NGN</SelectItem>
                          <SelectItem value="usd-kes">USD/KES</SelectItem>
                          <SelectItem value="usd-ghs">USD/GHS</SelectItem>
                          <SelectItem value="usd-rwf">USD/RWF</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Hedge Coverage (%)</Label>
                      <div className="px-2 py-4">
                        <Slider defaultValue={[75]} max={100} step={5} className="w-full" />
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>0%</span>
                          <span>75%</span>
                          <span>100%</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-muted rounded-lg">
                        <div className="text-lg font-bold">2.3%</div>
                        <div className="text-xs text-muted-foreground">Hedge Cost (annual)</div>
                      </div>
                      <div className="text-center p-3 bg-muted rounded-lg">
                        <div className="text-lg font-bold">1.52x</div>
                        <div className="text-xs text-muted-foreground">Hedged DSCR</div>
                      </div>
                    </div>

                    <Button className="w-full">
                      Request Hedge Quotes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </PageSection>
        </TabsContent>

        {/* Additional tabs would continue with similar structure... */}
        <TabsContent value="benchmarks" className="space-y-6">
          <PageSection title="Benchmarks & Indices" description="Sector scorecards and country comparables">
            <div className="text-center py-12">
              <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Benchmarks Module</h3>
              <p className="text-muted-foreground">Comprehensive sector and country benchmarking coming soon</p>
            </div>
          </PageSection>
        </TabsContent>

        <TabsContent value="impact" className="space-y-6">
          <PageSection title="Impact & ESG Panel" description="SDG-aligned metrics and ESG assessments">
            <div className="text-center py-12">
              <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Impact & ESG Module</h3>
              <p className="text-muted-foreground">Impact measurement and ESG analysis tools coming soon</p>
            </div>
          </PageSection>
        </TabsContent>

        <TabsContent value="dataroom" className="space-y-6">
          <PageSection title="Data Room Lite & Gaps" description="Readiness checklist and data gap analysis">
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Data Room Module</h3>
              <p className="text-muted-foreground">Document management and readiness tracking coming soon</p>
            </div>
          </PageSection>
        </TabsContent>

        <TabsContent value="studio" className="space-y-6">
          <PageSection title="Analytics Studio" description="Advanced queries and API access for power users">
            <div className="text-center py-12">
              <Settings className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Analytics Studio</h3>
              <p className="text-muted-foreground">Advanced analytics and API tools coming soon</p>
            </div>
          </PageSection>
        </TabsContent>
      </Tabs>
    </div>
  );
}
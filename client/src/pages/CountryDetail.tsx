import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ArrowLeft,
  Users,
  TrendingUp,
  Briefcase,
  Shield,
  Target,
  MapPin,
  DollarSign,
  Building,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye
} from "lucide-react";

interface CountryData {
  flag: string;
  gdp: string;
  projects: number;
  investment: string;
  risk: string;
  population: string;
  currency: string;
  inflationRate: string;
  easeOfBusiness: string;
  fdiInflows: string;
  capitalCity: string;
  primaryLanguage: string;
  timeZone: string;
  creditRating: string;
  sectors: Record<string, {
    projects: number;
    investment: string;
    growth: string;
    avgReturn: string;
  }>;
  riskFactors: Record<string, {
    score: number;
    trend: string;
    description: string;
  }>;
  keyInvestments: Array<{
    name: string;
    value: string;
    sector: string;
    status: string;
    timeline: string;
  }>;
  economicIndicators: Record<string, string>;
  investmentTheme: string;
  marketAnalysis: {
    strengths: string[];
    challenges: string[];
    opportunities: string[];
  };
}

export function CountryDetail() {
  const { countryName } = useParams<{ countryName: string }>();
  const navigate = useNavigate();

  const { data: countryData, isLoading, error } = useQuery<CountryData>({
    queryKey: ["/api/country-details", countryName],
    enabled: !!countryName,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-10 w-24 bg-muted rounded animate-pulse" />
          <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-muted rounded animate-pulse" />
      </div>
    );
  }

  if (error || !countryData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button 
            variant="outline" 
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Country Not Found</h2>
            <p className="text-muted-foreground">
              We couldn't find detailed information for {countryName}. Please try again or contact support.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <Activity className="h-4 w-4 text-green-600" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'development':
      case 'construction':
        return <Clock className="h-4 w-4 text-orange-600" />;
      default:
        return <Eye className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend.toLowerCase()) {
      case 'improving':
        return 'text-green-600';
      case 'deteriorating':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <Button 
          variant="outline" 
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Analytics</span>
        </Button>
        <div className="flex items-center space-x-2">
          <span className="text-3xl">{countryData.flag}</span>
          <h1 className="text-2xl font-bold">{countryName}</h1>
        </div>
      </div>

      {/* Investment Theme */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Investment Landscape</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground leading-relaxed text-lg">{countryData.investmentTheme}</p>
        </CardContent>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Population</p>
                <p className="text-2xl font-bold">{countryData.population}</p>
                <p className="text-xs text-muted-foreground mt-1">{countryData.capitalCity}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">FDI Inflows</p>
                <p className="text-2xl font-bold">{countryData.fdiInflows}</p>
                <p className="text-xs text-muted-foreground mt-1">Annual</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ease of Business</p>
                <p className="text-2xl font-bold">{countryData.easeOfBusiness}</p>
                <p className="text-xs text-muted-foreground mt-1">World Bank Ranking</p>
              </div>
              <Briefcase className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Credit Rating</p>
                <p className="text-2xl font-bold">{countryData.creditRating}</p>
                <p className="text-xs text-muted-foreground mt-1">Risk Score: {countryData.risk}/10</p>
              </div>
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Country Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Currency</span>
                <span className="font-medium">{countryData.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Primary Language</span>
                <span className="font-medium">{countryData.primaryLanguage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Time Zone</span>
                <span className="font-medium">{countryData.timeZone}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">GDP Growth</span>
                <span className="font-medium text-green-600">{countryData.gdp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Inflation Rate</span>
                <span className="font-medium text-red-600">{countryData.inflationRate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Active Projects</span>
                <span className="font-medium">{countryData.projects}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Investment</span>
                <span className="font-medium text-blue-600">{countryData.investment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Capital City</span>
                <span className="font-medium">{countryData.capitalCity}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Economic Indicators */}
      <Card>
        <CardHeader>
          <CardTitle>Economic Indicators</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(countryData.economicIndicators).map(([key, value]) => (
              <div key={key} className="text-center p-3 border rounded-lg">
                <div className="text-xs text-muted-foreground capitalize mb-1">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div className="font-bold text-lg">{value}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sector Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Sector Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(countryData.sectors).map(([sector, data]) => (
              <div key={sector} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{sector}</h4>
                  <Badge variant={data.growth.startsWith('+') ? 'default' : 'secondary'}>
                    {data.growth}
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <div className="text-muted-foreground">Projects</div>
                    <div className="font-medium">{data.projects}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Investment</div>
                    <div className="font-medium">{data.investment}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Avg Return</div>
                    <div className="font-medium text-green-600">{data.avgReturn}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Risk Assessment */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Assessment Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {Object.entries(countryData.riskFactors).map(([factor, data]) => (
              <div key={factor} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium capitalize">{factor} Risk</h4>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold">{data.score}/10</span>
                    <Badge variant={
                      data.trend === 'improving' ? 'default' : 
                      data.trend === 'deteriorating' ? 'destructive' : 'secondary'
                    }>
                      <span className={getTrendColor(data.trend)}>{data.trend}</span>
                    </Badge>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      data.score >= 7 ? 'bg-green-600' :
                      data.score >= 5 ? 'bg-yellow-600' : 'bg-red-600'
                    }`}
                    style={{ width: `${(data.score / 10) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">{data.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {countryData.marketAnalysis.strengths.map((strength, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">{strength}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">Challenges</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {countryData.marketAnalysis.challenges.map((challenge, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm">{challenge}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-blue-600">Opportunities</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {countryData.marketAnalysis.opportunities.map((opportunity, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">{opportunity}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Key Investments */}
      <Card>
        <CardHeader>
          <CardTitle>Key Investment Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {countryData.keyInvestments.map((investment, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    {getStatusIcon(investment.status)}
                    <h4 className="font-semibold">{investment.name}</h4>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <span>{investment.sector}</span>
                    <span>•</span>
                    <span className="font-medium text-green-600">{investment.value}</span>
                    <span>•</span>
                    <span>{investment.timeline}</span>
                  </div>
                </div>
                <Badge variant={
                  investment.status === 'Active' ? 'default' :
                  investment.status === 'Completed' ? 'secondary' : 'outline'
                }>
                  {investment.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  BarChart3,
  Globe,
  Building,
  Zap,
  Target,
  AlertCircle,
  Calendar,
  Activity
} from "lucide-react";

interface MacroIndicator {
  name: string;
  current: number;
  forecast: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  unit: string;
  confidence: number;
  lastUpdated: string;
}

interface CountryEconomics {
  country: string;
  gdpGrowth: number;
  inflation: number;
  unemployment: number;
  fiscalBalance: number;
  currentAccount: number;
  creditRating: string;
  outlook: 'positive' | 'stable' | 'negative';
}

function MacroIndicatorCard({ indicator }: { indicator: MacroIndicator }) {
  const getTrendColor = (trend: string, change: number) => {
    if (trend === 'up' && change > 0) return "text-green-600";
    if (trend === 'down' && change < 0) return "text-red-600";
    return "text-gray-600";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4" />;
      case 'down': return <TrendingDown className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">{indicator.name}</CardTitle>
          <div className={`flex items-center space-x-1 ${getTrendColor(indicator.trend, indicator.change)}`}>
            {getTrendIcon(indicator.trend)}
            <span className="text-xs font-medium">
              {indicator.change > 0 ? '+' : ''}{indicator.change.toFixed(1)}%
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold">{indicator.current.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">{indicator.unit}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Forecast</span>
            <span className="font-medium">{indicator.forecast.toFixed(1)}{indicator.unit}</span>
          </div>
          
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Confidence</span>
            <Badge variant={indicator.confidence >= 80 ? 'default' : 'secondary'}>
              {indicator.confidence}%
            </Badge>
          </div>
          
          <div className="text-xs text-muted-foreground">
            Updated: {new Date(indicator.lastUpdated).toLocaleDateString()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CountryEconomicsTable({ countries }: { countries: CountryEconomics[] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-8 gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
        <div>Country</div>
        <div>GDP Growth</div>
        <div>Inflation</div>
        <div>Unemployment</div>
        <div>Fiscal Balance</div>
        <div>Current Account</div>
        <div>Credit Rating</div>
        <div>Outlook</div>
      </div>
      
      {countries.map((country, index) => (
        <div key={index} className="grid grid-cols-8 gap-4 items-center py-3 border-b border-border/50 hover:bg-muted/50">
          <div className="font-medium">{country.country}</div>
          <div className={`text-center ${country.gdpGrowth > 3 ? 'text-green-600' : country.gdpGrowth > 0 ? 'text-yellow-600' : 'text-red-600'}`}>
            {country.gdpGrowth.toFixed(1)}%
          </div>
          <div className={`text-center ${country.inflation < 5 ? 'text-green-600' : country.inflation < 10 ? 'text-yellow-600' : 'text-red-600'}`}>
            {country.inflation.toFixed(1)}%
          </div>
          <div className="text-center">{country.unemployment.toFixed(1)}%</div>
          <div className={`text-center ${country.fiscalBalance > -3 ? 'text-green-600' : 'text-red-600'}`}>
            {country.fiscalBalance.toFixed(1)}%
          </div>
          <div className={`text-center ${country.currentAccount > -5 ? 'text-green-600' : 'text-red-600'}`}>
            {country.currentAccount.toFixed(1)}%
          </div>
          <div className="text-center">
            <Badge variant={
              country.creditRating.includes('A') ? 'default' :
              country.creditRating.includes('B') ? 'secondary' : 'destructive'
            }>
              {country.creditRating}
            </Badge>
          </div>
          <div className="text-center">
            <Badge variant={
              country.outlook === 'positive' ? 'default' :
              country.outlook === 'stable' ? 'secondary' : 'destructive'
            }>
              {country.outlook}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MacroeconomicDashboard() {
  const [selectedTab, setSelectedTab] = useState('indicators');
  
  const { data: macroData, isLoading } = useQuery({
    queryKey: ["/api/macroeconomic/indicators"],
    refetchInterval: 60000,
  });

  const indicators: MacroIndicator[] = [
    {
      name: "Africa GDP Growth",
      current: 4.2,
      forecast: 4.8,
      change: 0.6,
      trend: 'up',
      unit: '%',
      confidence: 87,
      lastUpdated: new Date().toISOString()
    },
    {
      name: "Inflation Rate",
      current: 8.4,
      forecast: 7.1,
      change: -1.3,
      trend: 'down',
      unit: '%',
      confidence: 82,
      lastUpdated: new Date().toISOString()
    },
    {
      name: "FDI Inflows",
      current: 48.7,
      forecast: 52.3,
      change: 12.4,
      trend: 'up',
      unit: 'B USD',
      confidence: 79,
      lastUpdated: new Date().toISOString()
    },
    {
      name: "Exchange Rate Volatility",
      current: 15.2,
      forecast: 13.8,
      change: -2.1,
      trend: 'down',
      unit: '%',
      confidence: 91,
      lastUpdated: new Date().toISOString()
    },
    {
      name: "Commodity Prices",
      current: 156.8,
      forecast: 162.4,
      change: 8.7,
      trend: 'up',
      unit: 'Index',
      confidence: 74,
      lastUpdated: new Date().toISOString()
    },
    {
      name: "Sovereign Spreads",
      current: 385,
      forecast: 358,
      change: -7.2,
      trend: 'down',
      unit: 'bps',
      confidence: 88,
      lastUpdated: new Date().toISOString()
    }
  ];

  const countryData: CountryEconomics[] = [
    {
      country: "Nigeria",
      gdpGrowth: 3.2,
      inflation: 15.6,
      unemployment: 33.3,
      fiscalBalance: -4.8,
      currentAccount: -2.1,
      creditRating: "B+",
      outlook: 'stable'
    },
    {
      country: "Kenya",
      gdpGrowth: 5.1,
      inflation: 8.3,
      unemployment: 5.2,
      fiscalBalance: -6.2,
      currentAccount: -5.8,
      creditRating: "B+",
      outlook: 'positive'
    },
    {
      country: "Ghana",
      gdpGrowth: 4.8,
      inflation: 12.2,
      unemployment: 4.5,
      fiscalBalance: -7.9,
      currentAccount: -3.4,
      creditRating: "B-",
      outlook: 'stable'
    },
    {
      country: "South Africa",
      gdpGrowth: 1.9,
      inflation: 5.4,
      unemployment: 29.8,
      fiscalBalance: -5.1,
      currentAccount: -2.8,
      creditRating: "BB-",
      outlook: 'negative'
    },
    {
      country: "Morocco",
      gdpGrowth: 3.8,
      inflation: 3.1,
      unemployment: 11.2,
      fiscalBalance: -3.2,
      currentAccount: -1.8,
      creditRating: "BBB-",
      outlook: 'stable'
    },
    {
      country: "Ethiopia",
      gdpGrowth: 7.2,
      inflation: 18.7,
      unemployment: 19.1,
      fiscalBalance: -2.8,
      currentAccount: -6.2,
      creditRating: "B",
      outlook: 'positive'
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Macroeconomic Dashboard</h3>
          <p className="text-sm text-muted-foreground">
            Real-time economic indicators and forecasts across African markets
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Globe className="h-3 w-3 mr-1" />
            54 Countries
          </Badge>
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Historical Data
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="indicators">Key Indicators</TabsTrigger>
          <TabsTrigger value="countries">Country Analysis</TabsTrigger>
          <TabsTrigger value="forecasts">Forecasts</TabsTrigger>
          <TabsTrigger value="correlations">Correlations</TabsTrigger>
        </TabsList>

        <TabsContent value="indicators" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {indicators.map((indicator, index) => (
              <MacroIndicatorCard key={index} indicator={indicator} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5" />
                  <span>Currency Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { pair: "USD/NGN", rate: 461.25, change: -2.3 },
                    { pair: "USD/KES", rate: 127.84, change: 1.2 },
                    { pair: "USD/GHS", rate: 12.14, change: -0.8 },
                    { pair: "USD/ZAR", rate: 18.52, change: 0.5 }
                  ].map((currency, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div className="font-medium">{currency.pair}</div>
                      <div className="text-right">
                        <div className="font-bold">{currency.rate}</div>
                        <div className={`text-sm ${currency.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {currency.change > 0 ? '+' : ''}{currency.change}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building className="h-5 w-5" />
                  <span>Sector Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { sector: "Financial Services", performance: 18.7, trend: 'up' },
                    { sector: "Telecommunications", performance: 12.4, trend: 'up' },
                    { sector: "Mining", performance: -3.2, trend: 'down' },
                    { sector: "Agriculture", performance: 8.9, trend: 'up' }
                  ].map((sector, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div className="font-medium">{sector.sector}</div>
                      <div className="flex items-center space-x-2">
                        <span className={`font-bold ${sector.performance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {sector.performance > 0 ? '+' : ''}{sector.performance}%
                        </span>
                        {sector.trend === 'up' ? 
                          <TrendingUp className="h-4 w-4 text-green-600" /> : 
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        }
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="countries" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Country Economic Indicators</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CountryEconomicsTable countries={countryData} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecasts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>12-Month Forecasts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { metric: "Regional GDP Growth", current: 4.2, forecast: 4.8, confidence: 87 },
                    { metric: "Average Inflation", current: 8.4, forecast: 7.1, confidence: 82 },
                    { metric: "FDI Inflows", current: 48.7, forecast: 52.3, confidence: 79 },
                    { metric: "Sovereign Risk Premium", current: 385, forecast: 358, confidence: 88 }
                  ].map((forecast, index) => (
                    <div key={index} className="p-4 border rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{forecast.metric}</span>
                        <Badge variant="outline">{forecast.confidence}% confidence</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-muted-foreground">Current</div>
                          <div className="font-bold">{forecast.current}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Forecast</div>
                          <div className="font-bold">{forecast.forecast}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Scenarios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { scenario: "Global Recession", probability: 25, impact: "GDP -2.1%" },
                    { scenario: "Commodity Boom", probability: 35, impact: "GDP +1.8%" },
                    { scenario: "China Slowdown", probability: 40, impact: "GDP -1.2%" },
                    { scenario: "Climate Events", probability: 60, impact: "GDP -0.8%" }
                  ].map((scenario, index) => (
                    <div key={index} className="p-4 border rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{scenario.scenario}</span>
                        <Badge variant={scenario.probability > 50 ? 'destructive' : 'secondary'}>
                          {scenario.probability}% probability
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">{scenario.impact}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="correlations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Economic Indicator Correlations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-6 gap-2 text-xs">
                <div></div>
                <div className="text-center font-medium">GDP</div>
                <div className="text-center font-medium">Inflation</div>
                <div className="text-center font-medium">FDI</div>
                <div className="text-center font-medium">Currency</div>
                <div className="text-center font-medium">Commodities</div>
                
                {[
                  { name: 'GDP Growth', values: [1.00, -0.34, 0.67, 0.45, 0.23] },
                  { name: 'Inflation', values: [-0.34, 1.00, -0.28, -0.56, 0.12] },
                  { name: 'FDI Inflows', values: [0.67, -0.28, 1.00, 0.34, 0.45] },
                  { name: 'Currency', values: [0.45, -0.56, 0.34, 1.00, -0.23] },
                  { name: 'Commodities', values: [0.23, 0.12, 0.45, -0.23, 1.00] }
                ].map((indicator, i) => (
                  <React.Fragment key={indicator.name}>
                    <div className="font-medium text-xs">{indicator.name}</div>
                    {indicator.values.map((value, j) => (
                      <div key={j} className={`text-center p-1 rounded text-xs ${
                        value > 0.5 ? 'bg-green-100 dark:bg-green-900/20' :
                        value > 0.2 ? 'bg-yellow-100 dark:bg-yellow-900/20' :
                        value > -0.2 ? 'bg-gray-100 dark:bg-gray-900/20' :
                        value > -0.5 ? 'bg-orange-100 dark:bg-orange-900/20' :
                        'bg-red-100 dark:bg-red-900/20'
                      }`}>
                        {value.toFixed(2)}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target, 
  Shield, 
  Zap,
  DollarSign,
  BarChart3,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "stable";
  confidence?: number;
  icon: React.ReactNode;
  subMetrics?: Array<{
    label: string;
    value: string;
    trend?: "up" | "down" | "stable";
  }>;
}

function MetricCard({ title, value, change, trend, confidence, icon, subMetrics }: MetricCardProps) {
  const getTrendIcon = (trendType?: string) => {
    switch (trendType) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-blue-600" />;
    }
  };

  const getChangeColor = (change?: string) => {
    if (!change) return "text-muted-foreground";
    return change.startsWith("+") ? "text-green-600" : "text-red-600";
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          {icon}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold">{value}</span>
          <div className="flex items-center space-x-1">
            {getTrendIcon(trend)}
            {change && <span className={`text-sm ${getChangeColor(change)}`}>{change}</span>}
          </div>
        </div>
        
        {confidence && (
          <div className="flex items-center space-x-2">
            <span className="text-xs text-muted-foreground">Confidence:</span>
            <div className="flex-1 bg-muted rounded-full h-1.5">
              <div 
                className="bg-blue-600 h-1.5 rounded-full" 
                style={{ width: `${confidence * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium">{Math.round(confidence * 100)}%</span>
          </div>
        )}

        {subMetrics && (
          <div className="space-y-1 pt-2 border-t">
            {subMetrics.map((metric, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{metric.label}</span>
                <div className="flex items-center space-x-1">
                  <span className="font-medium">{metric.value}</span>
                  {metric.trend && getTrendIcon(metric.trend)}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface EnterpriseMetricsGridProps {
  data?: {
    africaGdpGrowth?: any;
    totalMarketCap?: any;
    investmentFlows?: any;
    riskPremium?: any;
    sectorMomentum?: any[];
  };
}

export function EnterpriseMetricsGrid({ data }: EnterpriseMetricsGridProps) {
  if (!data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Africa GDP Growth"
          value={data.africaGdpGrowth?.current || "4.2%"}
          change={`Forecast: ${data.africaGdpGrowth?.forecast || "4.8%"}`}
          trend="up"
          confidence={data.africaGdpGrowth?.confidence || 0.87}
          icon={<TrendingUp className="h-5 w-5 text-green-600" />}
          subMetrics={[
            { label: "IMF", value: "4.1%", trend: "up" },
            { label: "AfDB", value: "4.4%", trend: "up" },
            { label: "World Bank", value: "4.0%", trend: "stable" }
          ]}
        />

        <MetricCard
          title="Total Market Cap"
          value={`$${data.totalMarketCap?.current || "2,847"}B`}
          change={data.totalMarketCap?.change24h || "+2.3%"}
          trend="up"
          confidence={0.92}
          icon={<DollarSign className="h-5 w-5 text-blue-600" />}
          subMetrics={[
            { label: "Liquidity", value: "74%", trend: "up" },
            { label: "Volatility", value: "Medium", trend: "stable" },
            { label: "Volume", value: "$1.2B", trend: "up" }
          ]}
        />

        <MetricCard
          title="Investment Flows"
          value={`$${data.investmentFlows?.fdi?.ytd || "48.7"}B`}
          change={data.investmentFlows?.fdi?.change || "+12.4%"}
          trend="up"
          confidence={0.81}
          icon={<Target className="h-5 w-5 text-purple-600" />}
          subMetrics={[
            { label: "FDI", value: data.investmentFlows?.fdi?.change || "+12.4%", trend: "up" },
            { label: "Portfolio", value: data.investmentFlows?.portfolio?.change || "+8.9%", trend: "up" },
            { label: "Blended", value: data.investmentFlows?.blended?.change || "+18.2%", trend: "up" }
          ]}
        />

        <MetricCard
          title="Risk Premium"
          value={`${data.riskPremium?.sovereignSpread || "385"} bps`}
          change="Tightening"
          trend="down"
          confidence={0.78}
          icon={<Shield className="h-5 w-5 text-orange-600" />}
          subMetrics={[
            { label: "Sovereign", value: "385 bps", trend: "down" },
            { label: "Corporate", value: "425 bps", trend: "down" },
            { label: "Trend", value: "Tightening", trend: "up" }
          ]}
        />
      </div>

      {/* Sector Momentum */}
      {data.sectorMomentum && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Zap className="h-5 w-5" />
              <span>Sector Momentum</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.sectorMomentum.map((sector, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{sector.sector}</span>
                    </div>
                    <Badge variant={
                      sector.trend === "accelerating" ? "default" :
                      sector.trend === "strong" ? "secondary" : "outline"
                    }>
                      {sector.trend}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          sector.score >= 0.8 ? "bg-green-600" :
                          sector.score >= 0.6 ? "bg-blue-600" : "bg-yellow-600"
                        }`}
                        style={{ width: `${sector.score * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8">{Math.round(sector.score * 100)}</span>
                    {sector.score >= 0.8 ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : sector.score >= 0.6 ? (
                      <Activity className="h-4 w-4 text-blue-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
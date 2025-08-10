import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Activity, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  TrendingUp, 
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Pause,
  Play
} from "lucide-react";

interface DataStreamProps {
  endpoint: string;
  title: string;
  refreshInterval?: number;
  icon?: React.ReactNode;
  formatter?: (data: any) => React.ReactNode;
}

function DataStreamCard({ endpoint, title, refreshInterval = 30000, icon, formatter }: DataStreamProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [endpoint],
    refetchInterval: isPaused ? false : refreshInterval,
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    if (data) {
      setLastUpdate(new Date());
    }
  }, [data]);

  const getStatusIcon = () => {
    if (error) return <WifiOff className="h-4 w-4 text-red-600" />;
    if (isLoading) return <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />;
    return <Wifi className="h-4 w-4 text-green-600" />;
  };

  const getStatusBadge = () => {
    if (error) return <Badge variant="destructive">Disconnected</Badge>;
    if (isPaused) return <Badge variant="secondary">Paused</Badge>;
    return <Badge variant="default">Live</Badge>;
  };

  const formatLastUpdate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    
    if (minutes > 0) return `${minutes}m ago`;
    return `${seconds}s ago`;
  };

  return (
    <Card className="border-l-4 border-l-blue-600">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {icon}
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            {getStatusBadge()}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Last update: {formatLastUpdate(lastUpdate)}</span>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPaused(!isPaused)}
              className="h-6 w-6 p-0"
            >
              {isPaused ? (
                <Play className="h-3 w-3" />
              ) : (
                <Pause className="h-3 w-3" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="min-h-[60px] flex items-center justify-center">
          {error ? (
            <div className="text-center text-red-600">
              <AlertCircle className="h-6 w-6 mx-auto mb-1" />
              <p className="text-xs">Connection Error</p>
            </div>
          ) : isLoading && !data ? (
            <div className="text-center text-muted-foreground">
              <RefreshCw className="h-6 w-6 mx-auto mb-1 animate-spin" />
              <p className="text-xs">Loading...</p>
            </div>
          ) : data ? (
            formatter ? formatter(data) : (
              <div className="text-center">
                <CheckCircle className="h-6 w-6 mx-auto mb-1 text-green-600" />
                <p className="text-xs">Data Received</p>
              </div>
            )
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

export function RealTimeDataStreaming() {
  const marketDataFormatter = (data: any) => (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Market Status</span>
        <Badge variant={data?.marketStatus === "OPEN" ? "default" : "secondary"}>
          {data?.marketStatus || "CLOSED"}
        </Badge>
      </div>
      <div className="text-xs text-muted-foreground">
        Connection: {data?.connected ? "Active" : "Inactive"}
      </div>
    </div>
  );

  const metricsFormatter = (data: any) => (
    <div className="w-full space-y-2">
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-muted-foreground">GDP Growth</span>
          <div className="font-medium text-green-600">
            {data?.africaGdpGrowth?.current || "4.2%"}
          </div>
        </div>
        <div>
          <span className="text-muted-foreground">Market Cap</span>
          <div className="font-medium">
            ${data?.totalMarketCap?.current || "2,847"}B
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-1">
        <TrendingUp className="h-3 w-3 text-green-600" />
        <span className="text-xs text-green-600">
          {data?.totalMarketCap?.change24h || "+2.3%"}
        </span>
      </div>
    </div>
  );

  const riskFormatter = (data: any) => (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">AfroRisk Score</span>
        <span className="text-lg font-bold text-blue-600">
          {data?.afroRiskRating || "78"}/100
        </span>
      </div>
      <div className="w-full bg-muted rounded-full h-1.5">
        <div 
          className="bg-blue-600 h-1.5 rounded-full" 
          style={{ width: `${(data?.afroRiskRating || 78)}%` }}
        />
      </div>
    </div>
  );

  const esgFormatter = (data: any) => (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">ESG Composite</span>
        <span className="text-lg font-bold text-green-600">
          {data?.compositeScore || "72.4"}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1 text-xs">
        <div className="text-center">
          <div className="text-muted-foreground">E</div>
          <div className="font-medium">{data?.breakdown?.environmental?.score || "68.7"}</div>
        </div>
        <div className="text-center">
          <div className="text-muted-foreground">S</div>
          <div className="font-medium">{data?.breakdown?.social?.score || "71.8"}</div>
        </div>
        <div className="text-center">
          <div className="text-muted-foreground">G</div>
          <div className="font-medium">{data?.breakdown?.governance?.score || "76.7"}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Real-Time Data Streams</h3>
        <div className="flex items-center space-x-2">
          <Activity className="h-4 w-4 text-green-600" />
          <span className="text-sm text-muted-foreground">Live Updates</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DataStreamCard
          endpoint="/api/live-market-data"
          title="Market Data"
          icon={<Activity className="h-4 w-4 text-blue-600" />}
          formatter={marketDataFormatter}
          refreshInterval={5000}
        />

        <DataStreamCard
          endpoint="/api/analytics/market-indicators"
          title="Key Indicators"
          icon={<TrendingUp className="h-4 w-4 text-green-600" />}
          formatter={metricsFormatter}
          refreshInterval={15000}
        />

        <DataStreamCard
          endpoint="/api/risk-assessment/all/all"
          title="Risk Assessment"
          icon={<AlertCircle className="h-4 w-4 text-orange-600" />}
          formatter={riskFormatter}
          refreshInterval={30000}
        />

        <DataStreamCard
          endpoint="/api/analytics/esg-scores"
          title="ESG Metrics"
          icon={<CheckCircle className="h-4 w-4 text-green-600" />}
          formatter={esgFormatter}
          refreshInterval={60000}
        />
      </div>
    </div>
  );
}
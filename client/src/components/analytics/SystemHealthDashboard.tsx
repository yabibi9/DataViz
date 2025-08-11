import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Activity, 
  Cpu, 
  Database, 
  Gauge, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Zap,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Download,
  Shield,
  Server
} from "lucide-react";

interface SystemHealthProps {
  overall: number;
  components: {
    performance: number;
    reliability: number;
    scalability: number;
    security: number;
  };
  status: 'excellent' | 'good' | 'warning' | 'critical';
}

function HealthScoreCard({ title, score, icon, status }: {
  title: string;
  score: number;
  icon: React.ReactNode;
  status: 'excellent' | 'good' | 'warning' | 'critical';
}) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 dark:bg-green-950/20';
      case 'good': return 'text-blue-600 bg-blue-50 dark:bg-blue-950/20';
      case 'warning': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20';
      case 'critical': return 'text-red-600 bg-red-50 dark:bg-red-950/20';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-blue-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className={`border-l-4 ${
      status === 'excellent' ? 'border-l-green-500' :
      status === 'good' ? 'border-l-blue-500' :
      status === 'warning' ? 'border-l-yellow-500' : 'border-l-red-500'
    }`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className={`text-3xl font-bold ${getScoreColor(score)}`}>{score}</span>
            <Badge className={getStatusColor(status)}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${
                score >= 90 ? 'bg-green-600' :
                score >= 75 ? 'bg-blue-600' :
                score >= 60 ? 'bg-yellow-600' : 'bg-red-600'
              }`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function SystemHealthDashboard() {
  const { data: healthData, isLoading, refetch } = useQuery<SystemHealthProps>({
    queryKey: ["/api/system/health"],
    refetchInterval: 30000,
  });

  const { data: performanceData } = useQuery({
    queryKey: ["/api/performance/metrics"],
    refetchInterval: 15000,
  });

  const { data: dataQuality } = useQuery({
    queryKey: ["/api/data-quality/report"],
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!healthData) {
    return (
      <div className="text-center text-muted-foreground">
        <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
        <p>Unable to load system health data</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Health Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">System Health Dashboard</h3>
          <p className="text-sm text-muted-foreground">
            Real-time monitoring of platform performance and reliability
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={
            healthData.status === 'excellent' ? 'default' :
            healthData.status === 'good' ? 'secondary' :
            healthData.status === 'warning' ? 'destructive' : 'destructive'
          }>
            {healthData.status === 'excellent' && <CheckCircle className="h-3 w-3 mr-1" />}
            {healthData.status === 'warning' && <AlertTriangle className="h-3 w-3 mr-1" />}
            Overall: {healthData.overall}/100
          </Badge>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Health Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <HealthScoreCard
          title="Performance"
          score={healthData.components.performance}
          status={healthData.components.performance >= 90 ? 'excellent' : 
                 healthData.components.performance >= 75 ? 'good' : 
                 healthData.components.performance >= 60 ? 'warning' : 'critical'}
          icon={<Zap className="h-5 w-5 text-blue-600" />}
        />
        <HealthScoreCard
          title="Reliability"
          score={healthData.components.reliability}
          status={healthData.components.reliability >= 95 ? 'excellent' : 
                 healthData.components.reliability >= 90 ? 'good' : 
                 healthData.components.reliability >= 80 ? 'warning' : 'critical'}
          icon={<Shield className="h-5 w-5 text-green-600" />}
        />
        <HealthScoreCard
          title="Scalability"
          score={healthData.components.scalability}
          status={healthData.components.scalability >= 80 ? 'excellent' : 
                 healthData.components.scalability >= 65 ? 'good' : 
                 healthData.components.scalability >= 50 ? 'warning' : 'critical'}
          icon={<Server className="h-5 w-5 text-purple-600" />}
        />
        <HealthScoreCard
          title="Security"
          score={healthData.components.security}
          status={healthData.components.security >= 90 ? 'excellent' : 
                 healthData.components.security >= 80 ? 'good' : 
                 healthData.components.security >= 70 ? 'warning' : 'critical'}
          icon={<Shield className="h-5 w-5 text-orange-600" />}
        />
      </div>

      {/* Performance Metrics */}
      {performanceData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Response Time Metrics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Average</span>
                  <span className="font-medium">{performanceData.responseTime?.average || 45}ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">95th Percentile</span>
                  <span className="font-medium">{performanceData.responseTime?.p95 || 120}ms</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">99th Percentile</span>
                  <span className="font-medium">{performanceData.responseTime?.p99 || 200}ms</span>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Requests/sec</span>
                    <span className="font-medium">{performanceData.throughput?.requestsPerSecond?.toFixed(1) || '12.5'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Cpu className="h-5 w-5" />
                <span>Resource Utilization</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { label: 'CPU', value: performanceData.resourceUtilization?.cpu || 25, color: 'bg-blue-600' },
                  { label: 'Memory', value: performanceData.resourceUtilization?.memory || 45, color: 'bg-green-600' },
                  { label: 'Database', value: performanceData.resourceUtilization?.database || 35, color: 'bg-purple-600' },
                  { label: 'Network', value: performanceData.resourceUtilization?.network || 15, color: 'bg-orange-600' }
                ].map((resource, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{resource.label}</span>
                      <span className="font-medium">{resource.value}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${resource.color}`}
                        style={{ width: `${resource.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Data Quality Status */}
      {dataQuality && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Data Quality Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Object.entries(dataQuality.overall || {}).map(([metric, value]) => (
                <div key={metric} className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {typeof value === 'number' ? Math.round(value * 100) : '0'}%
                  </div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {metric.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                </div>
              ))}
            </div>
            
            {dataQuality.recommendations && dataQuality.recommendations.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-medium mb-2">Recommendations</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {dataQuality.recommendations.slice(0, 3).map((rec, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="flex items-center justify-end space-x-2">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => console.log("Export Report clicked")}
        >
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => console.log("Schedule Check clicked")}
        >
          <Clock className="h-4 w-4 mr-2" />
          Schedule Check
        </Button>
      </div>
    </div>
  );
}
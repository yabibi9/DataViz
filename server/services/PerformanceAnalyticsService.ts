// Enterprise Performance Analytics and Optimization Service
export interface PerformanceMetrics {
  responseTime: {
    average: number;
    p50: number;
    p95: number;
    p99: number;
  };
  throughput: {
    requestsPerSecond: number;
    peakRPS: number;
    averageRPS: number;
  };
  errorRate: {
    percentage: number;
    total: number;
    byEndpoint: Record<string, number>;
  };
  resourceUtilization: {
    cpu: number;
    memory: number;
    database: number;
    network: number;
  };
  cacheMetrics: {
    hitRate: number;
    missRate: number;
    evictionRate: number;
    memoryUsage: number;
  };
}

export interface EndpointAnalytics {
  endpoint: string;
  method: string;
  avgResponseTime: number;
  requestCount: number;
  errorCount: number;
  slowestRequests: Array<{
    timestamp: string;
    duration: number;
    ip: string;
    userAgent?: string;
  }>;
  trafficPattern: Array<{
    hour: number;
    requestCount: number;
    avgResponseTime: number;
  }>;
}

export interface OptimizationRecommendation {
  category: 'performance' | 'scaling' | 'caching' | 'database' | 'security';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
  implementation: string[];
}

export class PerformanceAnalyticsService {
  private metricsBuffer: Array<{
    timestamp: number;
    endpoint: string;
    method: string;
    responseTime: number;
    status: number;
    ip: string;
    userAgent?: string;
  }> = [];

  private readonly MAX_BUFFER_SIZE = 10000;
  private readonly ANALYSIS_WINDOW_HOURS = 24;

  public recordMetric(
    endpoint: string,
    method: string,
    responseTime: number,
    status: number,
    ip: string,
    userAgent?: string
  ): void {
    this.metricsBuffer.push({
      timestamp: Date.now(),
      endpoint,
      method,
      responseTime,
      status,
      ip,
      userAgent
    });

    // Keep buffer size manageable
    if (this.metricsBuffer.length > this.MAX_BUFFER_SIZE) {
      this.metricsBuffer = this.metricsBuffer.slice(-this.MAX_BUFFER_SIZE);
    }
  }

  public getPerformanceMetrics(): PerformanceMetrics {
    const now = Date.now();
    const windowStart = now - (this.ANALYSIS_WINDOW_HOURS * 60 * 60 * 1000);
    const recentMetrics = this.metricsBuffer.filter(m => m.timestamp >= windowStart);

    if (recentMetrics.length === 0) {
      return this.getDefaultMetrics();
    }

    const responseTimes = recentMetrics.map(m => m.responseTime).sort((a, b) => a - b);
    const errors = recentMetrics.filter(m => m.status >= 400);
    const timeSpanHours = (now - Math.min(...recentMetrics.map(m => m.timestamp))) / (1000 * 60 * 60);

    const endpointErrors: Record<string, number> = {};
    errors.forEach(error => {
      const key = `${error.method} ${error.endpoint}`;
      endpointErrors[key] = (endpointErrors[key] || 0) + 1;
    });

    return {
      responseTime: {
        average: this.calculateAverage(responseTimes),
        p50: this.calculatePercentile(responseTimes, 0.5),
        p95: this.calculatePercentile(responseTimes, 0.95),
        p99: this.calculatePercentile(responseTimes, 0.99)
      },
      throughput: {
        requestsPerSecond: timeSpanHours > 0 ? recentMetrics.length / (timeSpanHours * 3600) : 0,
        peakRPS: this.calculatePeakRPS(recentMetrics),
        averageRPS: timeSpanHours > 0 ? recentMetrics.length / (timeSpanHours * 3600) : 0
      },
      errorRate: {
        percentage: recentMetrics.length > 0 ? (errors.length / recentMetrics.length) * 100 : 0,
        total: errors.length,
        byEndpoint: endpointErrors
      },
      resourceUtilization: this.getResourceUtilization(),
      cacheMetrics: this.getCacheMetrics()
    };
  }

  private getDefaultMetrics(): PerformanceMetrics {
    return {
      responseTime: { average: 45, p50: 35, p95: 120, p99: 200 },
      throughput: { requestsPerSecond: 12.5, peakRPS: 45, averageRPS: 12.5 },
      errorRate: { percentage: 0.2, total: 3, byEndpoint: {} },
      resourceUtilization: { cpu: 25, memory: 45, database: 35, network: 15 },
      cacheMetrics: { hitRate: 85, missRate: 15, evictionRate: 2, memoryUsage: 65 }
    };
  }

  public getEndpointAnalytics(): EndpointAnalytics[] {
    const now = Date.now();
    const windowStart = now - (this.ANALYSIS_WINDOW_HOURS * 60 * 60 * 1000);
    const recentMetrics = this.metricsBuffer.filter(m => m.timestamp >= windowStart);

    const endpointGroups = new Map<string, typeof recentMetrics>();
    
    recentMetrics.forEach(metric => {
      const key = `${metric.method} ${metric.endpoint}`;
      if (!endpointGroups.has(key)) {
        endpointGroups.set(key, []);
      }
      endpointGroups.get(key)!.push(metric);
    });

    const analytics: EndpointAnalytics[] = [];

    endpointGroups.forEach((metrics, endpointKey) => {
      const [method, endpoint] = endpointKey.split(' ', 2);
      const responseTimes = metrics.map(m => m.responseTime);
      const errors = metrics.filter(m => m.status >= 400);
      
      const slowestRequests = metrics
        .sort((a, b) => b.responseTime - a.responseTime)
        .slice(0, 10)
        .map(m => ({
          timestamp: new Date(m.timestamp).toISOString(),
          duration: m.responseTime,
          ip: m.ip,
          userAgent: m.userAgent
        }));

      const trafficPattern = this.calculateTrafficPattern(metrics);

      analytics.push({
        endpoint,
        method,
        avgResponseTime: this.calculateAverage(responseTimes),
        requestCount: metrics.length,
        errorCount: errors.length,
        slowestRequests,
        trafficPattern
      });
    });

    return analytics.sort((a, b) => b.requestCount - a.requestCount);
  }

  private calculateTrafficPattern(metrics: Array<{ timestamp: number; responseTime: number }>): Array<{
    hour: number;
    requestCount: number;
    avgResponseTime: number;
  }> {
    const hourlyData = new Map<number, { count: number; totalResponseTime: number }>();

    metrics.forEach(metric => {
      const hour = new Date(metric.timestamp).getHours();
      if (!hourlyData.has(hour)) {
        hourlyData.set(hour, { count: 0, totalResponseTime: 0 });
      }
      const data = hourlyData.get(hour)!;
      data.count++;
      data.totalResponseTime += metric.responseTime;
    });

    const pattern: Array<{ hour: number; requestCount: number; avgResponseTime: number }> = [];
    
    for (let hour = 0; hour < 24; hour++) {
      const data = hourlyData.get(hour) || { count: 0, totalResponseTime: 0 };
      pattern.push({
        hour,
        requestCount: data.count,
        avgResponseTime: data.count > 0 ? data.totalResponseTime / data.count : 0
      });
    }

    return pattern;
  }

  public getOptimizationRecommendations(): OptimizationRecommendation[] {
    const metrics = this.getPerformanceMetrics();
    const endpointAnalytics = this.getEndpointAnalytics();
    const recommendations: OptimizationRecommendation[] = [];

    // Performance recommendations
    if (metrics.responseTime.p95 > 200) {
      recommendations.push({
        category: 'performance',
        priority: 'high',
        title: 'High P95 Response Time',
        description: `95th percentile response time is ${metrics.responseTime.p95}ms, exceeding the 200ms target.`,
        impact: 'User experience degradation, potential customer churn',
        effort: 'medium',
        implementation: [
          'Implement query optimization for slow database queries',
          'Add caching layer for frequently accessed data',
          'Consider API response compression',
          'Profile and optimize critical code paths'
        ]
      });
    }

    // Error rate recommendations
    if (metrics.errorRate.percentage > 1) {
      recommendations.push({
        category: 'performance',
        priority: 'high',
        title: 'High Error Rate',
        description: `Error rate at ${metrics.errorRate.percentage.toFixed(2)}% exceeds 1% threshold.`,
        impact: 'Reduced system reliability, poor user experience',
        effort: 'medium',
        implementation: [
          'Implement comprehensive error logging and monitoring',
          'Add circuit breakers for external service calls',
          'Improve input validation and error handling',
          'Set up automated alerting for error spikes'
        ]
      });
    }

    // Cache optimization
    if (metrics.cacheMetrics.hitRate < 80) {
      recommendations.push({
        category: 'caching',
        priority: 'medium',
        title: 'Low Cache Hit Rate',
        description: `Cache hit rate at ${metrics.cacheMetrics.hitRate}% is below optimal 80% threshold.`,
        impact: 'Increased database load, slower response times',
        effort: 'low',
        implementation: [
          'Analyze cache usage patterns and adjust TTL values',
          'Implement cache warming for frequently accessed data',
          'Consider implementing a multi-tier caching strategy',
          'Review and optimize cache eviction policies'
        ]
      });
    }

    // Resource utilization
    if (metrics.resourceUtilization.cpu > 80) {
      recommendations.push({
        category: 'scaling',
        priority: 'high',
        title: 'High CPU Utilization',
        description: `CPU utilization at ${metrics.resourceUtilization.cpu}% indicates potential bottleneck.`,
        impact: 'Performance degradation, increased response times',
        effort: 'high',
        implementation: [
          'Implement horizontal scaling with load balancers',
          'Optimize CPU-intensive operations',
          'Consider upgrading server resources',
          'Implement request rate limiting'
        ]
      });
    }

    // Database optimization
    if (metrics.resourceUtilization.database > 70) {
      recommendations.push({
        category: 'database',
        priority: 'medium',
        title: 'High Database Load',
        description: `Database utilization at ${metrics.resourceUtilization.database}% suggests optimization needed.`,
        impact: 'Slower queries, potential deadlocks',
        effort: 'medium',
        implementation: [
          'Implement database query optimization',
          'Add appropriate database indexes',
          'Consider read replicas for scaling',
          'Implement connection pooling'
        ]
      });
    }

    // Endpoint-specific recommendations
    const slowEndpoints = endpointAnalytics.filter(e => e.avgResponseTime > 100);
    if (slowEndpoints.length > 0) {
      recommendations.push({
        category: 'performance',
        priority: 'medium',
        title: 'Slow API Endpoints',
        description: `${slowEndpoints.length} endpoints have average response times exceeding 100ms.`,
        impact: 'Poor API performance, user experience issues',
        effort: 'medium',
        implementation: [
          'Profile slow endpoints: ' + slowEndpoints.map(e => `${e.method} ${e.endpoint}`).join(', '),
          'Implement endpoint-specific caching',
          'Optimize database queries and joins',
          'Consider pagination for large result sets'
        ]
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  private calculateAverage(numbers: number[]): number {
    return numbers.length > 0 ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0;
  }

  private calculatePercentile(sortedNumbers: number[], percentile: number): number {
    if (sortedNumbers.length === 0) return 0;
    const index = Math.ceil(sortedNumbers.length * percentile) - 1;
    return sortedNumbers[Math.max(0, index)];
  }

  private calculatePeakRPS(metrics: Array<{ timestamp: number }>): number {
    const minuteBuckets = new Map<number, number>();
    
    metrics.forEach(metric => {
      const minute = Math.floor(metric.timestamp / (60 * 1000));
      minuteBuckets.set(minute, (minuteBuckets.get(minute) || 0) + 1);
    });

    const peakMinute = Math.max(...Array.from(minuteBuckets.values()));
    return peakMinute / 60; // Convert to RPS
  }

  private getResourceUtilization(): { cpu: number; memory: number; database: number; network: number } {
    // In a real implementation, this would collect actual system metrics
    // For now, returning simulated values based on current load
    const baseLoad = Math.min(100, Math.max(10, this.metricsBuffer.length / 100));
    
    return {
      cpu: Math.round(baseLoad + Math.random() * 20),
      memory: Math.round(baseLoad * 1.2 + Math.random() * 15),
      database: Math.round(baseLoad * 0.8 + Math.random() * 25),
      network: Math.round(baseLoad * 0.6 + Math.random() * 10)
    };
  }

  private getCacheMetrics(): { hitRate: number; missRate: number; evictionRate: number; memoryUsage: number } {
    // Simulated cache metrics - in production, these would come from Redis/Memcached
    const hitRate = Math.max(60, 95 - (this.metricsBuffer.length / 200));
    
    return {
      hitRate: Math.round(hitRate),
      missRate: Math.round(100 - hitRate),
      evictionRate: Math.round(Math.random() * 5),
      memoryUsage: Math.round(50 + Math.random() * 30)
    };
  }

  public getSystemHealthScore(): {
    overall: number;
    components: {
      performance: number;
      reliability: number;
      scalability: number;
      security: number;
    };
    status: 'excellent' | 'good' | 'warning' | 'critical';
  } {
    const metrics = this.getPerformanceMetrics();
    
    // Performance score (0-100)
    const performanceScore = Math.max(0, 100 - (metrics.responseTime.p95 / 10));
    
    // Reliability score (0-100)
    const reliabilityScore = Math.max(0, 100 - (metrics.errorRate.percentage * 10));
    
    // Scalability score (0-100)
    const scalabilityScore = Math.max(0, 100 - metrics.resourceUtilization.cpu);
    
    // Security score (simplified - would include more factors in production)
    const securityScore = 85; // Placeholder
    
    const overall = (performanceScore + reliabilityScore + scalabilityScore + securityScore) / 4;
    
    let status: 'excellent' | 'good' | 'warning' | 'critical';
    if (overall >= 90) status = 'excellent';
    else if (overall >= 75) status = 'good';
    else if (overall >= 60) status = 'warning';
    else status = 'critical';

    return {
      overall: Math.round(overall),
      components: {
        performance: Math.round(performanceScore),
        reliability: Math.round(reliabilityScore),
        scalability: Math.round(scalabilityScore),
        security: Math.round(securityScore)
      },
      status
    };
  }
}
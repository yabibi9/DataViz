import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Activity,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  LineChart,
  Zap,
  Globe,
  Clock,
  Filter,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Play,
  Pause,
  Settings,
  Download,
  Eye,
  Bell
} from "lucide-react";

interface MarketDataPoint {
  symbol: string;
  name: string;
  sector: string;
  country: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  lastUpdate: string;
  status: 'active' | 'halted' | 'delayed';
}

interface MarketIndex {
  name: string;
  code: string;
  value: number;
  change: number;
  changePercent: number;
  components: number;
  lastUpdate: string;
  ytdPerformance: number;
}

interface RealTimeAlert {
  id: string;
  type: 'price' | 'volume' | 'volatility' | 'news';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  symbol?: string;
  acknowledged: boolean;
}

interface LiveOrderBook {
  symbol: string;
  bids: Array<{ price: number; quantity: number; }>;
  asks: Array<{ price: number; quantity: number; }>;
  lastTrade: { price: number; quantity: number; timestamp: string; };
  spread: number;
  depth: number;
}

function MarketDataGrid({ data }: { data: MarketDataPoint[] }) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-9 gap-4 text-xs font-medium text-muted-foreground border-b pb-2">
        <div>Symbol</div>
        <div>Name</div>
        <div>Sector</div>
        <div>Price</div>
        <div>Change</div>
        <div>Change %</div>
        <div>Volume</div>
        <div>Market Cap</div>
        <div>Status</div>
      </div>
      
      {data.map((item, index) => (
        <div key={index} className="grid grid-cols-9 gap-4 items-center py-2 border-b border-border/50 hover:bg-muted/50">
          <div className="font-bold text-sm">{item.symbol}</div>
          <div className="text-sm truncate">{item.name}</div>
          <div className="text-xs text-muted-foreground">{item.sector}</div>
          <div className="font-medium">${item.price.toFixed(2)}</div>
          <div className={`font-medium ${item.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}
          </div>
          <div className={`font-medium ${item.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
          </div>
          <div className="text-sm">{(item.volume / 1000000).toFixed(1)}M</div>
          <div className="text-sm">${(item.marketCap / 1000000000).toFixed(1)}B</div>
          <div>
            <Badge variant={
              item.status === 'active' ? 'default' :
              item.status === 'halted' ? 'destructive' : 'secondary'
            }>
              {item.status}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
}

function MarketIndicesWidget({ indices }: { indices: MarketIndex[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {indices.map((index, i) => (
        <Card key={i} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="font-bold text-lg">{index.name}</div>
                <div className="text-xs text-muted-foreground">{index.code}</div>
              </div>
              <div className={`p-2 rounded ${
                index.change >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {index.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-2xl font-bold">{index.value.toLocaleString()}</div>
              <div className="flex items-center space-x-2">
                <span className={`font-medium ${index.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {index.change >= 0 ? '+' : ''}{index.change.toFixed(2)} ({index.changePercent >= 0 ? '+' : ''}{index.changePercent.toFixed(2)}%)
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                YTD: {index.ytdPerformance >= 0 ? '+' : ''}{index.ytdPerformance.toFixed(1)}% • {index.components} components
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function RealTimeAlertsPanel({ alerts }: { alerts: RealTimeAlert[] }) {
  const [filter, setFilter] = useState<'all' | 'unacknowledged'>('unacknowledged');
  
  const filteredAlerts = alerts.filter(alert => 
    filter === 'all' || !alert.acknowledged
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'high': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20';
      default: return 'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Real-Time Alerts</h4>
        <div className="flex items-center space-x-2">
          <Button
            variant={filter === 'unacknowledged' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('unacknowledged')}
          >
            Unread ({alerts.filter(a => !a.acknowledged).length})
          </Button>
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All ({alerts.length})
          </Button>
        </div>
      </div>
      
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredAlerts.map((alert) => (
          <Card key={alert.id} className={`border-l-4 ${getSeverityColor(alert.severity)}`}>
            <CardContent className="p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <Badge variant={
                      alert.severity === 'critical' ? 'destructive' :
                      alert.severity === 'high' ? 'destructive' :
                      alert.severity === 'medium' ? 'secondary' : 'outline'
                    }>
                      {alert.severity}
                    </Badge>
                    <span className="text-xs text-muted-foreground capitalize">{alert.type}</span>
                    {alert.symbol && (
                      <Badge variant="outline">{alert.symbol}</Badge>
                    )}
                  </div>
                  <div className="font-medium text-sm">{alert.title}</div>
                  <div className="text-xs text-muted-foreground">{alert.message}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 p-0"
                    onClick={() => console.log("View alert clicked")}
                  >
                    <Eye className="h-3 w-3" />
                  </Button>
                  {!alert.acknowledged && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 w-6 p-0"
                      onClick={() => handleAlertToggle(alert.id, true)}
                    >
                      <CheckCircle className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function OrderBookWidget({ orderBook }: { orderBook: LiveOrderBook }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5" />
          <span>Order Book - {orderBook.symbol}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-medium text-green-600 mb-2">Bids</div>
            <div className="space-y-1">
              {orderBook.bids.slice(0, 5).map((bid, index) => (
                <div key={index} className="flex justify-between text-xs">
                  <span className="text-green-600">${bid.price.toFixed(2)}</span>
                  <span>{bid.quantity.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <div className="text-sm font-medium text-red-600 mb-2">Asks</div>
            <div className="space-y-1">
              {orderBook.asks.slice(0, 5).map((ask, index) => (
                <div key={index} className="flex justify-between text-xs">
                  <span className="text-red-600">${ask.price.toFixed(2)}</span>
                  <span>{ask.quantity.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xs text-muted-foreground">Spread</div>
              <div className="font-medium">${orderBook.spread.toFixed(3)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Last Trade</div>
              <div className="font-medium">${orderBook.lastTrade.price.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Depth</div>
              <div className="font-medium">{orderBook.depth}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function MarketDataPlatform() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [isPaused, setIsPaused] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const queryClient = useQueryClient();
  
  const { data: marketData, isLoading } = useQuery({
    queryKey: ["/api/market-data/comprehensive"],
    refetchInterval: isPaused ? false : 5000,
    refetchIntervalInBackground: true,
  });

  const { mutate: updateAlert } = useMutation({
    mutationFn: async (alertData: any) => {
      const response = await fetch("/api/market-data/update-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(alertData),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/market-data/comprehensive"] });
    },
  });

  const handleAlertToggle = (symbol: string, enabled: boolean) => {
    updateAlert({
      symbol,
      threshold: 250.0,
      type: "price_above",
      enabled
    });
  };

  // Update timestamp when data changes
  useEffect(() => {
    if (marketData) {
      setLastUpdate(new Date());
    }
  }, [marketData]);

  const mockMarketData: MarketDataPoint[] = [
    {
      symbol: "NGAS",
      name: "Nigerian Gas Company",
      sector: "Energy",
      country: "Nigeria",
      price: 245.67,
      change: 12.34,
      changePercent: 5.3,
      volume: 2840000,
      marketCap: 24500000000,
      lastUpdate: new Date().toISOString(),
      status: 'active'
    },
    {
      symbol: "KREN",
      name: "Kenya Renewable Energy",
      sector: "Renewable Energy",
      country: "Kenya",
      price: 89.45,
      change: -2.15,
      changePercent: -2.3,
      volume: 1560000,
      marketCap: 8900000000,
      lastUpdate: new Date().toISOString(),
      status: 'active'
    },
    {
      symbol: "SAFN",
      name: "South Africa FinTech",
      sector: "Financial Services",
      country: "South Africa",
      price: 156.78,
      change: 8.92,
      changePercent: 6.0,
      volume: 3210000,
      marketCap: 15600000000,
      lastUpdate: new Date().toISOString(),
      status: 'active'
    }
  ];

  const mockIndices: MarketIndex[] = [
    {
      name: "Africa Composite Index",
      code: "ACI",
      value: 2847.36,
      change: 34.52,
      changePercent: 1.23,
      components: 150,
      lastUpdate: new Date().toISOString(),
      ytdPerformance: 18.7
    },
    {
      name: "East Africa Index",
      code: "EAI",
      value: 1543.78,
      change: -12.45,
      changePercent: -0.8,
      components: 75,
      lastUpdate: new Date().toISOString(),
      ytdPerformance: 12.4
    },
    {
      name: "West Africa Index",
      code: "WAI",
      value: 1876.23,
      change: 28.67,
      changePercent: 1.55,
      components: 68,
      lastUpdate: new Date().toISOString(),
      ytdPerformance: 22.1
    }
  ];

  const mockAlerts: RealTimeAlert[] = [
    {
      id: "alert-1",
      type: 'price',
      severity: 'high',
      title: "Price Spike Alert",
      message: "NGAS up 5.3% in last 10 minutes, volume surge detected",
      timestamp: new Date().toISOString(),
      symbol: "NGAS",
      acknowledged: false
    },
    {
      id: "alert-2",
      type: 'volatility',
      severity: 'medium',
      title: "Increased Volatility",
      message: "Kenya Renewable Energy showing 15% intraday volatility",
      timestamp: new Date(Date.now() - 300000).toISOString(),
      symbol: "KREN",
      acknowledged: false
    },
    {
      id: "alert-3",
      type: 'news',
      severity: 'low',
      title: "Market News",
      message: "New government renewable energy policy announced",
      timestamp: new Date(Date.now() - 600000).toISOString(),
      acknowledged: true
    }
  ];

  const mockOrderBook: LiveOrderBook = {
    symbol: "NGAS",
    bids: [
      { price: 245.65, quantity: 1500 },
      { price: 245.60, quantity: 2200 },
      { price: 245.55, quantity: 1800 },
      { price: 245.50, quantity: 3100 },
      { price: 245.45, quantity: 2700 }
    ],
    asks: [
      { price: 245.70, quantity: 1200 },
      { price: 245.75, quantity: 1900 },
      { price: 245.80, quantity: 2400 },
      { price: 245.85, quantity: 1600 },
      { price: 245.90, quantity: 2100 }
    ],
    lastTrade: { price: 245.67, quantity: 500, timestamp: new Date().toISOString() },
    spread: 0.05,
    depth: 5
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Real-Time Market Data Platform</h3>
          <p className="text-sm text-muted-foreground">
            Live market data, advanced analytics, and real-time monitoring for institutional trading
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            <Activity className="h-3 w-3 mr-1" />
            Live Feed
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPaused(!isPaused)}
          >
            {isPaused ? (
              <><Play className="h-4 w-4 mr-2" />Resume</>
            ) : (
              <><Pause className="h-4 w-4 mr-2" />Pause</>
            )}
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-green-600">
              {mockMarketData.length}
            </div>
            <div className="text-sm text-muted-foreground">Active Securities</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">
              {mockIndices.length}
            </div>
            <div className="text-sm text-muted-foreground">Market Indices</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-orange-600">
              {mockAlerts.filter(a => !a.acknowledged).length}
            </div>
            <div className="text-sm text-muted-foreground">Active Alerts</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center space-x-1">
              <Activity className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">
                {new Date().toLocaleTimeString()}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">Last Update</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Market Overview</TabsTrigger>
          <TabsTrigger value="securities">Securities</TabsTrigger>
          <TabsTrigger value="indices">Indices</TabsTrigger>
          <TabsTrigger value="orderbook">Order Book</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <MarketIndicesWidget indices={mockIndices} />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Market Heat Map</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-muted rounded flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                      <p>Real-time market heat map visualization</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div>
              <RealTimeAlertsPanel alerts={mockAlerts} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="securities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <LineChart className="h-5 w-5" />
                <span>Live Securities Data</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MarketDataGrid data={mockMarketData} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="indices" className="space-y-6">
          <MarketIndicesWidget indices={mockIndices} />
          
          <Card>
            <CardHeader>
              <CardTitle>Index Performance Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 bg-muted rounded flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <LineChart className="h-12 w-12 mx-auto mb-2" />
                  <p>Interactive index performance chart</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orderbook" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OrderBookWidget orderBook={mockOrderBook} />
            
            <Card>
              <CardHeader>
                <CardTitle>Trade Flow Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted rounded flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Activity className="h-8 w-8 mx-auto mb-2" />
                    <p>Real-time trade flow visualization</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Alert Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { type: "Price Movement", threshold: "±5%", enabled: true },
                    { type: "Volume Spike", threshold: "200%", enabled: true },
                    { type: "Volatility", threshold: "15%", enabled: false },
                    { type: "News Impact", threshold: "High", enabled: true }
                  ].map((config, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium">{config.type}</div>
                        <div className="text-xs text-muted-foreground">
                          Threshold: {config.threshold}
                        </div>
                      </div>
                      <Button
                        variant={config.enabled ? "default" : "outline"}
                        size="sm"
                      >
                        {config.enabled ? "Enabled" : "Disabled"}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <div>
              <RealTimeAlertsPanel alerts={mockAlerts} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
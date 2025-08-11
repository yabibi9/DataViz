import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Download, 
  Filter,
  Maximize2,
  MoreHorizontal
} from "lucide-react";

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  fullscreen?: boolean;
}

function ChartContainer({ title, subtitle, children, actions, fullscreen }: ChartContainerProps) {
  return (
    <Card className={`${fullscreen ? "col-span-full" : ""} hover:shadow-lg transition-shadow`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <span>{title}</span>
              {subtitle && <Badge variant="outline">{subtitle}</Badge>}
            </CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            {actions}
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0"
              onClick={() => console.log("Download chart clicked")}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0"
              onClick={() => console.log("Maximize clicked")}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0"
              onClick={() => console.log("More options clicked")}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

// Risk Correlation Heatmap Component
function RiskCorrelationHeatmap() {
  const correlationData = [
    ["Political", "Economic", "Currency", "Regulatory", "Market"],
    [1.00, 0.67, 0.54, 0.32, 0.41],
    [0.67, 1.00, 0.72, 0.45, 0.58],
    [0.54, 0.72, 1.00, 0.38, 0.62],
    [0.32, 0.45, 0.38, 1.00, 0.29],
    [0.41, 0.58, 0.62, 0.29, 1.00]
  ];

  const getCorrelationColor = (value: number) => {
    if (value > 0.7) return "bg-red-500";
    if (value > 0.5) return "bg-orange-500";
    if (value > 0.3) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-6 gap-1 text-xs">
        {correlationData.map((row, rowIndex) => (
          rowIndex === 0 ? (
            row.map((header, colIndex) => (
              <div key={`header-${colIndex}`} className="p-2 font-semibold text-center text-muted-foreground">
                {colIndex > 0 && header}
              </div>
            ))
          ) : (
            row.map((cell, colIndex) => (
              colIndex === 0 ? (
                <div key={`label-${rowIndex}`} className="p-2 font-semibold text-right text-muted-foreground">
                  {cell}
                </div>
              ) : (
                <div key={`cell-${rowIndex}-${colIndex}`} className="relative">
                  <div 
                    className={`w-full h-8 rounded flex items-center justify-center text-white text-xs font-medium ${
                      getCorrelationColor(cell as number)
                    }`}
                    style={{ opacity: rowIndex === colIndex ? 1 : (cell as number) }}
                  >
                    {(cell as number).toFixed(2)}
                  </div>
                </div>
              )
            ))
          )
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Low Correlation</span>
        <div className="flex items-center space-x-1">
          <div className="w-4 h-2 bg-green-500 rounded"></div>
          <div className="w-4 h-2 bg-yellow-500 rounded"></div>
          <div className="w-4 h-2 bg-orange-500 rounded"></div>
          <div className="w-4 h-2 bg-red-500 rounded"></div>
        </div>
        <span>High Correlation</span>
      </div>
    </div>
  );
}

// Sector Performance Radar Chart
function SectorPerformanceRadar() {
  const sectors = [
    { name: "Renewable Energy", score: 89, benchmark: 75 },
    { name: "FinTech", score: 84, benchmark: 78 },
    { name: "Agriculture", score: 71, benchmark: 65 },
    { name: "Infrastructure", score: 68, benchmark: 72 },
    { name: "Mining", score: 54, benchmark: 58 },
    { name: "Manufacturing", score: 62, benchmark: 60 }
  ];

  return (
    <div className="space-y-4">
      <div className="relative w-64 h-64 mx-auto">
        {/* Radar Chart Background */}
        <svg className="w-full h-full" viewBox="0 0 200 200">
          {/* Grid circles */}
          {[20, 40, 60, 80].map(radius => (
            <circle
              key={radius}
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-muted-foreground"
            />
          ))}
          
          {/* Radar axes */}
          {sectors.map((_, index) => {
            const angle = (index * 60) - 90; // Start from top
            const x2 = 100 + 80 * Math.cos(angle * Math.PI / 180);
            const y2 = 100 + 80 * Math.sin(angle * Math.PI / 180);
            return (
              <line
                key={index}
                x1="100"
                y1="100"
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-muted-foreground"
              />
            );
          })}
          
          {/* Performance polygon */}
          <polygon
            points={sectors.map((sector, index) => {
              const angle = (index * 60) - 90;
              const radius = (sector.score / 100) * 80;
              const x = 100 + radius * Math.cos(angle * Math.PI / 180);
              const y = 100 + radius * Math.sin(angle * Math.PI / 180);
              return `${x},${y}`;
            }).join(' ')}
            fill="rgba(59, 130, 246, 0.2)"
            stroke="rgb(59, 130, 246)"
            strokeWidth="2"
          />
          
          {/* Benchmark polygon */}
          <polygon
            points={sectors.map((sector, index) => {
              const angle = (index * 60) - 90;
              const radius = (sector.benchmark / 100) * 80;
              const x = 100 + radius * Math.cos(angle * Math.PI / 180);
              const y = 100 + radius * Math.sin(angle * Math.PI / 180);
              return `${x},${y}`;
            }).join(' ')}
            fill="none"
            stroke="rgb(156, 163, 175)"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
        </svg>
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-center space-x-4 text-xs">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-blue-600 rounded"></div>
          <span>Performance</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-1 border-t-2 border-dashed border-gray-400"></div>
          <span>Benchmark</span>
        </div>
      </div>
    </div>
  );
}

// Investment Flow Sankey Diagram
function InvestmentFlowSankey() {
  const flows = [
    { from: "Foreign Direct Investment", to: "Renewable Energy", value: 340, color: "bg-green-500" },
    { from: "Foreign Direct Investment", to: "Infrastructure", value: 280, color: "bg-blue-500" },
    { from: "Portfolio Investment", to: "FinTech", value: 180, color: "bg-purple-500" },
    { from: "Portfolio Investment", to: "Agriculture", value: 160, color: "bg-yellow-500" },
    { from: "Blended Finance", to: "Social Impact", value: 120, color: "bg-pink-500" },
    { from: "Development Finance", to: "Infrastructure", value: 200, color: "bg-indigo-500" }
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {flows.map((flow, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-24 text-xs text-right text-muted-foreground truncate">
              {flow.from}
            </div>
            <div className="flex-1 relative">
              <div className="h-6 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full ${flow.color} opacity-70`}
                  style={{ width: `${(flow.value / 340) * 100}%` }}
                />
              </div>
              <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                ${flow.value}M
              </div>
            </div>
            <div className="w-24 text-xs text-left text-muted-foreground truncate">
              {flow.to}
            </div>
          </div>
        ))}
      </div>
      
      <div className="text-xs text-muted-foreground text-center">
        Investment flows by source and destination (USD millions)
      </div>
    </div>
  );
}

export function AdvancedVisualization() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Advanced Analytics Dashboard</h3>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => console.log("Filters clicked")}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => console.log("Export clicked")}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer
          title="Risk Correlation Matrix"
          subtitle="Live Analysis"
          actions={
            <Button variant="ghost" size="sm">
              <TrendingUp className="h-4 w-4" />
            </Button>
          }
        >
          <RiskCorrelationHeatmap />
        </ChartContainer>

        <ChartContainer
          title="Sector Performance"
          subtitle="vs Benchmark"
          actions={
            <Button variant="ghost" size="sm">
              <PieChart className="h-4 w-4" />
            </Button>
          }
        >
          <SectorPerformanceRadar />
        </ChartContainer>

        <ChartContainer
          title="Investment Flow Analysis"
          subtitle="Source to Destination"
          fullscreen
          actions={
            <Button variant="ghost" size="sm">
              <BarChart3 className="h-4 w-4" />
            </Button>
          }
        >
          <InvestmentFlowSankey />
        </ChartContainer>
      </div>
    </div>
  );
}
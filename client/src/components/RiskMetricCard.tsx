import { type RiskMetric } from "@shared/schema";

interface RiskMetricCardProps {
  metric: RiskMetric;
}

export default function RiskMetricCard({ metric }: RiskMetricCardProps) {
  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "improving":
        return "bg-green-100 text-green-800";
      case "stable":
        return "bg-blue-100 text-blue-800";
      case "declining":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getChangeColor = (change: string) => {
    if (change.startsWith("+")) {
      return "text-green-600";
    }
    return "text-red-600";
  };

  const score = parseFloat(metric.score);

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-semibold capitalize text-gray-700">{metric.category} Risk</h4>
        <span className={`text-xs px-2 py-1 rounded-full ${getTrendColor(metric.trend)}`}>
          {metric.trend}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold text-gray-800">{metric.score}/10</div>
        <div className={`text-sm font-medium ${getChangeColor(metric.change)}`}>
          {metric.change}
        </div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
        <div 
          className="bg-blue-600 h-2 rounded-full" 
          style={{ width: `${score * 10}%` }}
        ></div>
      </div>
    </div>
  );
}

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface RiskTileProps {
  category: string;
  score: number;
  trend: 'improving' | 'stable' | 'declining';
  change: string;
  maxScore?: number;
  onClick?: () => void;
}

export const RiskTile: React.FC<RiskTileProps> = ({
  category,
  score,
  trend,
  change,
  maxScore = 10,
  onClick
}) => {
  const getTrendIcon = () => {
    switch (trend) {
      case 'improving':
        return <TrendingUp size={16} className="text-green-600" />;
      case 'declining':
        return <TrendingDown size={16} className="text-red-600" />;
      default:
        return <Minus size={16} className="text-blue-600" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'improving':
        return 'bg-green-100 text-green-800';
      case 'declining':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div 
      className={`border border-gray-200 rounded-lg p-4 transition-shadow ${
        onClick ? 'cursor-pointer hover:shadow-md' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-semibold capitalize text-gray-700">{category} Risk</h4>
        <span className={`text-xs px-2 py-1 rounded-full ${getTrendColor()}`}>
          {trend}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold text-gray-800">{score}/{maxScore}</div>
        <div className="flex items-center space-x-1 text-sm text-gray-600">
          {getTrendIcon()}
          <span>{change}</span>
        </div>
      </div>
      <div className="mt-3">
        <div className="bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              score >= 8 ? 'bg-green-500' :
              score >= 6 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${(score / maxScore) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
  isLive?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className = '',
  isLive = false
}) => {
  return (
    <div className={`bg-gradient-to-br rounded-xl p-6 text-white ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <Icon size={32} />
        <div className="flex items-center space-x-2">
          {isLive && (
            <span className="text-xs font-medium bg-white bg-opacity-20 px-2 py-1 rounded-full">
              LIVE
            </span>
          )}
          {subtitle && (
            <span className="text-xs opacity-80">{subtitle}</span>
          )}
        </div>
      </div>
      <div className="text-3xl font-bold mb-2">{value}</div>
      <div className="flex items-center justify-between">
        <div className="opacity-80">{title}</div>
        {trend && (
          <div className={`text-sm font-medium ${
            trend.isPositive ? 'text-green-200' : 'text-red-200'
          }`}>
            {trend.value}
          </div>
        )}
      </div>
    </div>
  );
};
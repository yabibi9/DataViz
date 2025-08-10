import React, { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    period: string;
    trend: 'up' | 'down' | 'neutral';
  };
  icon?: LucideIcon;
  description?: string;
  className?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

export function StatCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  description,
  className,
  variant = 'default'
}: StatCardProps) {
  const variantClasses = {
    default: 'bg-card text-card-foreground',
    primary: 'bg-primary text-primary-foreground',
    success: 'bg-green-500 text-white',
    warning: 'bg-yellow-500 text-white',
    error: 'bg-red-500 text-white'
  };

  const getTrendColor = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-muted-foreground';
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up': return TrendingUp;
      case 'down': return TrendingDown;
      default: return null;
    }
  };

  return (
    <Card className={cn(variantClasses[variant], className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between space-y-0 pb-2">
          <p className={cn(
            "text-sm font-medium",
            variant === 'default' ? 'text-muted-foreground' : 'text-current opacity-90'
          )}>
            {title}
          </p>
          {Icon && (
            <Icon className={cn(
              "h-4 w-4",
              variant === 'default' ? 'text-muted-foreground' : 'text-current opacity-90'
            )} />
          )}
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-bold">{value}</div>
          {change && (
            <div className="flex items-center space-x-2">
              {getTrendIcon(change.trend) && (
                <div className={cn("flex items-center", getTrendColor(change.trend))}>
                  {getTrendIcon(change.trend) && 
                    React.createElement(getTrendIcon(change.trend)!, { className: "h-3 w-3" })
                  }
                  <span className="text-xs font-medium">
                    {change.value > 0 ? '+' : ''}{change.value}%
                  </span>
                </div>
              )}
              <p className={cn(
                "text-xs",
                variant === 'default' ? 'text-muted-foreground' : 'text-current opacity-75'
              )}>
                {change.period}
              </p>
            </div>
          )}
          {description && (
            <p className={cn(
              "text-xs",
              variant === 'default' ? 'text-muted-foreground' : 'text-current opacity-75'
            )}>
              {description}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface StatsGridProps {
  stats: StatCardProps[];
  columns?: 1 | 2 | 3 | 4;
  className?: string;
}

export function StatsGrid({ stats, columns = 4, className }: StatsGridProps) {
  const gridClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  };

  return (
    <div className={cn(`grid gap-4 ${gridClasses[columns]}`, className)}>
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}
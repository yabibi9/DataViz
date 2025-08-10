/**
 * Production-Grade Card Component
 * Implements Apple-inspired design language with sophisticated interactions
 */

import React, { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/* 
 * Card System Architecture
 * Follows hierarchical design patterns with intentional visual depth
 */
const cardVariants = {
  variant: {
    // Default: Clean, professional containers
    default: "bg-card text-card-foreground border shadow-sm",
    
    // Elevated: Prominent sections with enhanced depth
    elevated: "bg-card text-card-foreground border shadow-md hover:shadow-lg",
    
    // Interactive: Responsive elements with micro-interactions  
    interactive: "bg-card text-card-foreground border shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer active:scale-[0.98] transition-all duration-300 ease-out",
    
    // Outlined: Minimal, border-focused design
    outlined: "bg-background text-foreground border-2 border-border/50 hover:border-border",
    
    // Ghost: Subtle, background-minimal presentation
    ghost: "bg-transparent text-foreground hover:bg-accent/5"
  },
  padding: {
    none: "",
    sm: "p-4",
    md: "p-6", 
    lg: "p-8",
    xl: "p-12"
  },
  radius: {
    none: "rounded-none",
    sm: "rounded-md",
    md: "rounded-lg", 
    lg: "rounded-xl",
    xl: "rounded-2xl"
  }
} as const;

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof cardVariants.variant;
  padding?: keyof typeof cardVariants.padding;
  radius?: keyof typeof cardVariants.radius;
  asChild?: boolean;
}

/**
 * Base Card Component
 * Foundation for all card-based layouts
 */
const ProductionCard = forwardRef<HTMLDivElement, CardProps>(
  ({ 
    className,
    variant = "default",
    padding = "md",
    radius = "lg",
    ...props 
  }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          // Base card styling
          "relative",
          
          // Apply variant styles
          cardVariants.variant[variant],
          
          // Apply padding
          cardVariants.padding[padding],
          
          // Apply border radius
          cardVariants.radius[radius],
          
          // Custom overrides
          className
        )}
        {...props}
      />
    );
  }
);

ProductionCard.displayName = 'ProductionCard';

/**
 * Card Header Component
 * Standardized header layout with proper spacing
 */
interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, title, subtitle, action, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex items-start justify-between space-y-1.5 pb-4",
          className
        )}
        {...props}
      >
        <div className="space-y-1.5">
          {title && (
            <h3 className="typography-h4 text-foreground">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="typography-body-sm text-muted-foreground">
              {subtitle}
            </p>
          )}
          {children}
        </div>
        {action && (
          <div className="flex-shrink-0">
            {action}
          </div>
        )}
      </div>
    );
  }
);

CardHeader.displayName = 'CardHeader';

/**
 * Card Content Component  
 * Main content area with consistent spacing
 */
const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("space-y-4", className)}
        {...props}
      />
    );
  }
);

CardContent.displayName = 'CardContent';

/**
 * Card Footer Component
 * Actions and secondary information placement
 */
const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center justify-between pt-4 border-t border-border/50",
          className
        )}
        {...props}
      />
    );
  }
);

CardFooter.displayName = 'CardFooter';

/**
 * Metric Card Component
 * Specialized card for displaying key performance indicators
 */
interface MetricCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    period: string;
    direction: 'up' | 'down' | 'neutral';
  };
  icon?: React.ReactNode;
  trend?: number[]; // Data points for mini trend line
  className?: string;
  loading?: boolean;
}

const MetricCard = ({ 
  title, 
  value, 
  change, 
  icon, 
  trend, 
  className,
  loading = false 
}: MetricCardProps) => {
  const formatValue = (val: string | number): string => {
    if (typeof val === 'number') {
      if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
      if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
      return val.toLocaleString();
    }
    return val;
  };

  const getChangeColor = (direction: 'up' | 'down' | 'neutral') => {
    switch (direction) {
      case 'up': return 'text-accent-600';
      case 'down': return 'text-red-600';
      default: return 'text-neutral-600';
    }
  };

  const getChangeIcon = (direction: 'up' | 'down' | 'neutral') => {
    switch (direction) {
      case 'up': return '↗';
      case 'down': return '↘';
      default: return '→';
    }
  };

  if (loading) {
    return (
      <ProductionCard variant="elevated" className={cn("animate-pulse", className)}>
        <CardContent>
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded w-2/3"></div>
            <div className="h-8 bg-muted rounded w-1/2"></div>
            <div className="h-3 bg-muted rounded w-1/3"></div>
          </div>
        </CardContent>
      </ProductionCard>
    );
  }

  return (
    <ProductionCard 
      variant="elevated" 
      className={cn("group hover:shadow-xl transition-all duration-300", className)}
    >
      <CardContent>
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="typography-caption text-muted-foreground">
              {title}
            </p>
            <p className="typography-h2 font-bold text-foreground">
              {formatValue(value)}
            </p>
            {change && (
              <div className={cn(
                "flex items-center gap-1 typography-body-sm font-medium",
                getChangeColor(change.direction)
              )}>
                <span className="text-lg">
                  {getChangeIcon(change.direction)}
                </span>
                <span>{Math.abs(change.value)}%</span>
                <span className="text-muted-foreground">
                  {change.period}
                </span>
              </div>
            )}
          </div>
          
          {icon && (
            <div className="flex-shrink-0 p-2 bg-primary/10 rounded-lg text-primary group-hover:scale-110 transition-transform duration-200">
              {icon}
            </div>
          )}
        </div>
        
        {trend && trend.length > 0 && (
          <div className="mt-4 h-8 flex items-end space-x-1">
            {trend.map((point, index) => (
              <div
                key={index}
                className="flex-1 bg-primary/20 rounded-t-sm transition-all duration-500 hover:bg-primary/40"
                style={{ 
                  height: `${Math.max(2, (point / Math.max(...trend)) * 100)}%`,
                  animationDelay: `${index * 50}ms`
                }}
              />
            ))}
          </div>
        )}
      </CardContent>
    </ProductionCard>
  );
};

/**
 * Status Card Component
 * For displaying system status and health indicators
 */
interface StatusCardProps {
  title: string;
  status: 'online' | 'offline' | 'warning' | 'maintenance';
  message: string;
  lastUpdated?: string;
  actions?: React.ReactNode;
  className?: string;
}

const StatusCard = ({ 
  title, 
  status, 
  message, 
  lastUpdated, 
  actions,
  className 
}: StatusCardProps) => {
  const getStatusConfig = (status: StatusCardProps['status']) => {
    switch (status) {
      case 'online':
        return {
          color: 'bg-accent-100 text-accent-800 border-accent-200',
          indicator: 'bg-accent-500',
          icon: '✓'
        };
      case 'warning':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          indicator: 'bg-yellow-500',
          icon: '⚠'
        };
      case 'offline':
        return {
          color: 'bg-red-100 text-red-800 border-red-200',
          indicator: 'bg-red-500',
          icon: '✕'
        };
      case 'maintenance':
        return {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          indicator: 'bg-blue-500',
          icon: '🔧'
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <ProductionCard variant="outlined" className={className}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={cn("w-3 h-3 rounded-full", config.indicator)} />
            <div className={cn(
              "absolute inset-0 w-3 h-3 rounded-full animate-ping opacity-25",
              config.indicator
            )} />
          </div>
          <div>
            <h3 className="typography-h4">{title}</h3>
            <div className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border",
              config.color
            )}>
              <span>{config.icon}</span>
              <span className="capitalize">{status}</span>
            </div>
          </div>
        </div>
        {actions}
      </CardHeader>
      
      <CardContent>
        <p className="typography-body text-muted-foreground">
          {message}
        </p>
        {lastUpdated && (
          <p className="typography-caption text-muted-foreground mt-2">
            Last updated: {lastUpdated}
          </p>
        )}
      </CardContent>
    </ProductionCard>
  );
};

export { 
  ProductionCard, 
  CardHeader, 
  CardContent, 
  CardFooter,
  MetricCard,
  StatusCard,
  type CardProps,
  type MetricCardProps,
  type StatusCardProps
};
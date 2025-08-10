import { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface PageSectionProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'card' | 'outlined';
  size?: 'sm' | 'default' | 'lg';
}

export function PageSection({ 
  title, 
  description, 
  icon: Icon, 
  children, 
  className = '',
  variant = 'default',
  size = 'default'
}: PageSectionProps) {
  const sizeClasses = {
    sm: 'space-y-3',
    default: 'space-y-4',
    lg: 'space-y-6'
  };

  const content = (
    <div className={`${sizeClasses[size]} ${className}`}>
      {(title || description || Icon) && (
        <div className="space-y-1">
          {title && (
            <div className="flex items-center space-x-2">
              {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                {title}
              </h2>
            </div>
          )}
          {description && (
            <p className="text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      )}
      <div>{children}</div>
    </div>
  );

  if (variant === 'card') {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          {title && (
            <div className="flex items-center space-x-2">
              {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
              <CardTitle className="text-lg">{title}</CardTitle>
            </div>
          )}
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="pt-0">
          {children}
        </CardContent>
      </Card>
    );
  }

  if (variant === 'outlined') {
    return (
      <div className={`border border-border rounded-lg p-6 ${className}`}>
        {content}
      </div>
    );
  }

  return content;
}
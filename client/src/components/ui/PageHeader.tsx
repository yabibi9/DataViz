import { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: {
    text: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  };
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'secondary';
    icon?: LucideIcon;
  };
  children?: ReactNode;
}

export function PageHeader({ 
  title, 
  description, 
  icon: Icon, 
  badge, 
  action,
  children 
}: PageHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            {Icon && (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  {title}
                </h1>
                {badge && (
                  <Badge variant={badge.variant || 'default'}>
                    {badge.text}
                  </Badge>
                )}
              </div>
              {description && (
                <p className="text-sm text-muted-foreground max-w-2xl">
                  {description}
                </p>
              )}
            </div>
          </div>
        </div>
        
        {action && (
          <Button 
            onClick={action.onClick}
            variant={action.variant || 'default'}
            className="flex items-center space-x-2"
          >
            {action.icon && <action.icon className="h-4 w-4" />}
            <span>{action.label}</span>
          </Button>
        )}
      </div>
      
      {children}
    </div>
  );
}
import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon, Search, Database, AlertCircle, Plus } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'secondary';
    icon?: LucideIcon;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'secondary';
  };
  children?: ReactNode;
  variant?: 'default' | 'card';
}

export function EmptyState({
  icon: Icon = Database,
  title,
  description,
  action,
  secondaryAction,
  children,
  variant = 'default'
}: EmptyStateProps) {
  const content = (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="mb-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6">
        {description}
      </p>
      
      {(action || secondaryAction) && (
        <div className="flex items-center space-x-3">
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
          {secondaryAction && (
            <Button 
              onClick={secondaryAction.onClick}
              variant={secondaryAction.variant || 'outline'}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
      
      {children}
    </div>
  );

  if (variant === 'card') {
    return (
      <Card>
        <CardContent className="p-0">
          {content}
        </CardContent>
      </Card>
    );
  }

  return content;
}

// Predefined empty states for common scenarios
export function NoResults({ onClearFilters }: { onClearFilters?: () => void }) {
  return (
    <EmptyState
      icon={Search}
      title="No results found"
      description="We couldn't find any items matching your search criteria. Try adjusting your filters or search terms."
      action={onClearFilters ? {
        label: "Clear Filters",
        onClick: onClearFilters,
        variant: "outline"
      } : undefined}
    />
  );
}

export function NoData({ onRefresh }: { onRefresh?: () => void }) {
  return (
    <EmptyState
      icon={Database}
      title="No data available"
      description="There's no data to display at the moment. This could be because the data is still loading or hasn't been created yet."
      action={onRefresh ? {
        label: "Refresh",
        onClick: onRefresh,
        variant: "outline"
      } : undefined}
    />
  );
}

export function ErrorState({ onRetry, message }: { 
  onRetry?: () => void;
  message?: string;
}) {
  return (
    <EmptyState
      icon={AlertCircle}
      title="Something went wrong"
      description={message || "We encountered an error while loading the data. Please try again."}
      action={onRetry ? {
        label: "Try Again",
        onClick: onRetry,
        variant: "outline"
      } : undefined}
    />
  );
}

export function CreateFirst({ 
  itemName, 
  onCreate 
}: { 
  itemName: string;
  onCreate: () => void;
}) {
  return (
    <EmptyState
      icon={Plus}
      title={`Create your first ${itemName}`}
      description={`Get started by creating a new ${itemName}. You can always add more later.`}
      action={{
        label: `Create ${itemName}`,
        onClick: onCreate,
        icon: Plus
      }}
    />
  );
}
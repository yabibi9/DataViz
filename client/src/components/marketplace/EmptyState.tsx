import { Search, Filter, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  type: 'no-results' | 'no-projects' | 'error';
  title: string;
  description: string;
  onClearFilters?: () => void;
  onRefresh?: () => void;
}

export function EmptyState({ 
  type, 
  title, 
  description, 
  onClearFilters, 
  onRefresh 
}: EmptyStateProps) {
  const getIcon = () => {
    switch (type) {
      case 'no-results':
        return <Search className="h-12 w-12 text-gray-400" />;
      case 'error':
        return <RotateCcw className="h-12 w-12 text-gray-400" />;
      default:
        return <Filter className="h-12 w-12 text-gray-400" />;
    }
  };

  const getActions = () => {
    switch (type) {
      case 'no-results':
        return onClearFilters ? (
          <Button onClick={onClearFilters} variant="outline" className="mt-4">
            <Filter className="h-4 w-4 mr-2" />
            Clear Filters
          </Button>
        ) : null;
      case 'error':
        return onRefresh ? (
          <Button onClick={onRefresh} variant="outline" className="mt-4">
            <RotateCcw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="mb-4">
        {getIcon()}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {title}
      </h3>
      <p className="text-gray-600 max-w-md mb-4">
        {description}
      </p>
      {getActions()}
    </div>
  );
}
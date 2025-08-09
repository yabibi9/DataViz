import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`}></div>
);

export const ProjectCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
    <div className="flex items-start justify-between">
      <div className="space-y-2 flex-1">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <Skeleton className="h-6 w-20" />
    </div>
    
    <div className="flex space-x-4">
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-24" />
    </div>
    
    <div className="grid grid-cols-3 gap-4">
      <div className="space-y-1">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>
      <div className="space-y-1">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>
      <div className="space-y-1">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    </div>
    
    <div className="space-y-2">
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-2 w-full" />
    </div>
    
    <div className="flex gap-3">
      <Skeleton className="h-10 flex-1" />
      <Skeleton className="h-10 w-10" />
    </div>
  </div>
);

export const StatTileSkeleton: React.FC = () => (
  <div className="bg-gradient-to-r from-gray-100 to-gray-200 p-4 rounded-lg">
    <div className="flex items-center justify-between mb-2">
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="w-6 h-6" />
    </div>
  </div>
);

export const ChartSkeleton: React.FC = () => (
  <div className="bg-white rounded-xl shadow-lg p-6">
    <div className="flex items-center justify-between mb-4">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-8 w-32" />
    </div>
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center space-x-4">
          <Skeleton className="h-4 w-20" />
          <div className="flex-1">
            <Skeleton className="h-3 w-full" />
          </div>
          <Skeleton className="h-4 w-8" />
          <Skeleton className="h-3 w-12" />
        </div>
      ))}
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ 
  rows = 5, 
  cols = 4 
}) => (
  <div className="bg-white rounded-xl shadow-lg overflow-hidden">
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-8 w-24" />
      </div>
      
      {/* Table header */}
      <div className="grid grid-cols-4 gap-4 mb-4 pb-2 border-b">
        {[...Array(cols)].map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>
      
      {/* Table rows */}
      <div className="space-y-3">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="grid grid-cols-4 gap-4">
            {[...Array(cols)].map((_, j) => (
              <Skeleton key={j} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default {
  Skeleton,
  ProjectCardSkeleton,
  StatTileSkeleton,
  ChartSkeleton,
  TableSkeleton
};
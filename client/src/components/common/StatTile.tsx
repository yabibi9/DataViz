import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatTileProps {
  icon: React.ReactElement<LucideIcon>;
  title: string;
  value: string | number;
  subtitle?: string;
  onClick?: () => void;
  className?: string;
  gradient?: string;
  lastUpdated?: string;
}

export const StatTile: React.FC<StatTileProps> = ({
  icon,
  title,
  value,
  subtitle,
  onClick,
  className = '',
  gradient = 'from-blue-50 to-blue-100',
  lastUpdated
}) => {
  const isClickable = !!onClick;

  return (
    <div
      className={`
        bg-gradient-to-r ${gradient} p-4 rounded-lg transition-all duration-200
        ${isClickable ? 'cursor-pointer hover:shadow-md hover:scale-105 transform' : ''}
        ${className}
      `}
      onClick={onClick}
      role={isClickable ? 'button' : 'div'}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex-1">
          <p className="text-sm font-medium mb-1 opacity-75">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
          {subtitle && (
            <p className="text-xs opacity-70 mt-1">{subtitle}</p>
          )}
        </div>
        <div className="flex flex-col items-end space-y-2">
          <div className="opacity-75">
            {React.cloneElement(icon, { size: 24 })}
          </div>
          {lastUpdated && (
            <div className="text-xs opacity-60 text-right">
              Updated<br />{lastUpdated}
            </div>
          )}
        </div>
      </div>
      
      {isClickable && (
        <div className="mt-2 pt-2 border-t border-black border-opacity-10">
          <p className="text-xs opacity-60">Click for details</p>
        </div>
      )}
    </div>
  );
};

export default StatTile;
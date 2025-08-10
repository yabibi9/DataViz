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
        card-premium p-6 group relative overflow-hidden transition-all duration-500
        ${isClickable ? 'cursor-pointer hover:shadow-2xl hover:scale-[1.02] transform' : ''}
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
      {/* Background gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-30 group-hover:opacity-50 transition-opacity duration-300`} />
      
      {/* Premium glow effect */}
      {isClickable && (
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      )}
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wider">
              {title}
            </p>
            <p className="text-3xl font-black text-gray-900 leading-none mb-2">
              {value}
            </p>
            {subtitle && (
              <p className="text-sm text-gray-600 font-medium flex items-center gap-2">
                {subtitle}
                <span className="inline-flex items-center justify-center w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              </p>
            )}
          </div>
          
          <div className="flex flex-col items-end space-y-3">
            <div className="p-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300">
              {React.cloneElement(icon, { 
                size: 28,
                className: "transition-transform duration-300 group-hover:scale-110" 
              })}
            </div>
            {lastUpdated && (
              <div className="text-xs text-gray-500 text-right bg-white/60 px-2 py-1 rounded-md">
                <span className="block font-medium">Live</span>
                <span className="text-xs">{lastUpdated}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Interactive indicator */}
        {isClickable && (
          <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <p className="text-xs text-gray-600 font-medium">Interactive</p>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        )}
      </div>
      
      {/* Premium shine effect */}
      <div className="absolute -top-1 -left-1 -right-1 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </div>
  );
};

export default StatTile;
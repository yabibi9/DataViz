// Live data indicator component
import React from 'react';
import { Wifi, WifiOff, AlertCircle } from 'lucide-react';

interface LiveDataIndicatorProps {
  isConnected: boolean;
  isSimulated?: boolean;
  lastUpdate?: Date;
  className?: string;
}

export const LiveDataIndicator: React.FC<LiveDataIndicatorProps> = ({
  isConnected,
  isSimulated = false,
  lastUpdate,
  className = ''
}) => {
  const getStatusConfig = () => {
    if (!isConnected) {
      return {
        icon: WifiOff,
        text: 'OFFLINE',
        color: 'text-red-500 bg-red-100',
        pulse: false
      };
    }
    
    if (isSimulated) {
      return {
        icon: AlertCircle,
        text: 'SIMULATED',
        color: 'text-orange-500 bg-orange-100',
        pulse: true
      };
    }
    
    return {
      icon: Wifi,
      text: 'LIVE',
      color: 'text-green-500 bg-green-100',
      pulse: true
    };
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  const formatLastUpdate = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        <Icon 
          size={12} 
          className={config.pulse ? 'animate-pulse' : ''} 
        />
        <span>{config.text}</span>
      </div>
      
      {lastUpdate && (
        <span className="text-xs text-gray-500">
          {formatLastUpdate(lastUpdate)}
        </span>
      )}
    </div>
  );
};

export default LiveDataIndicator;
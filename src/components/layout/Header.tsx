// Main application header with live data status
import React from 'react';
import { Menu, Bell, Settings, User, Sun, Moon } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { LiveDataIndicator } from '../ui/LiveDataIndicator';
import useWebSocket from '../../hooks/useWebSocket';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { 
    user, 
    notifications, 
    unreadCount, 
    isDarkMode, 
    toggleDarkMode, 
    lastDataUpdate 
  } = useAppStore();
  
  const { isConnected, connectionStatus } = useWebSocket();

  return (
    <header className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-6 py-4`}>
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center space-x-4">
          <button 
            onClick={onMenuClick}
            className={`md:hidden p-2 rounded-lg hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} transition-colors`}
          >
            <Menu size={20} className={isDarkMode ? 'text-gray-300' : 'text-gray-600'} />
          </button>
          
          <div>
            <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              AfroRisk Solutions
            </h1>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              African Investment Analytics Platform
            </p>
          </div>
        </div>

        {/* Center - Live Data Status */}
        <div className="hidden md:flex items-center space-x-4">
          <LiveDataIndicator
            isConnected={isConnected}
            isSimulated={true} // Will be dynamic based on API keys
            lastUpdate={lastDataUpdate || undefined}
          />
          
          <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {connectionStatus === 'connecting' && 'Connecting...'}
            {connectionStatus === 'connected' && 'Real-time updates active'}
            {connectionStatus === 'disconnected' && 'Connection lost'}
            {connectionStatus === 'error' && 'Connection error'}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className={`p-2 rounded-lg hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} transition-colors`}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? (
              <Sun size={18} className="text-yellow-500" />
            ) : (
              <Moon size={18} className="text-gray-600" />
            )}
          </button>

          {/* Notifications */}
          <button className={`relative p-2 rounded-lg hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} transition-colors`}>
            <Bell size={18} className={isDarkMode ? 'text-gray-300' : 'text-gray-600'} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Settings */}
          <button className={`p-2 rounded-lg hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} transition-colors`}>
            <Settings size={18} className={isDarkMode ? 'text-gray-300' : 'text-gray-600'} />
          </button>

          {/* User Profile */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User size={14} className="text-white" />
            </div>
            {user && (
              <div className="hidden md:block">
                <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  {user.name}
                </p>
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} capitalize`}>
                  {user.role}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Live Data Status */}
      <div className="md:hidden mt-3 flex items-center justify-between">
        <LiveDataIndicator
          isConnected={isConnected}
          isSimulated={true}
          lastUpdate={lastDataUpdate || undefined}
          className="text-sm"
        />
        
        <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          {connectionStatus}
        </span>
      </div>
    </header>
  );
};

export default Header;
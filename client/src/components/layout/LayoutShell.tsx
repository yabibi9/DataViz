import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Shield, 
  Search, 
  TrendingUp, 
  FileText, 
  Settings,
  Globe,
  Users,
  Database,
  Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface LayoutShellProps {
  children: ReactNode;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: BarChart3 },
  { name: 'Project Marketplace', href: '/marketplace', icon: Search },
  { name: 'Enhanced Marketplace', href: '/marketplace/enhanced', icon: Shield },
  { name: 'Portfolio', href: '/portfolio', icon: TrendingUp },
  { name: 'Analytics', href: '/analytics', icon: Database },
  { name: 'Advanced Analytics', href: '/analytics/advanced', icon: Activity },
  { name: 'Market Data', href: '/market-data', icon: Globe },
  { name: 'Reports', href: '/reports', icon: FileText },
  { name: 'Network', href: '/network', icon: Users },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function LayoutShell({ children }: LayoutShellProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-[1000] bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">AfroRisk Solutions</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              Production System
            </div>
            <div className="h-6 w-px bg-gray-300" />
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">A</span>
              </div>
              <span className="text-sm font-medium text-gray-900">Analyst</span>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <nav className="fixed top-16 left-0 w-64 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 overflow-y-auto z-[900]">
        <div className="p-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href || 
              (item.href !== '/' && location.pathname.startsWith(item.href));
            
            return (
              <Link 
                key={item.name} 
                to={item.href}
                className={cn(
                  'flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="ml-64 p-6">
        {children}
      </main>
    </div>
  );
}
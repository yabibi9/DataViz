import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StatTile } from './components/common/StatTile';
import DownloadButtons from './components/common/DownloadButtons';
import AfroRiskRatingCard from './components/ui/AfroRiskRatingCard';
import { useToast } from './hooks/useToast';
import {
  TrendingUp,
  Shield,
  Globe,
  BarChart3,
  Target,
  PieChart,
  Database,
  DollarSign,
  Users,
  FileText,
  Menu,
  X,
  Download,
  AlertTriangle,
  Filter
} from 'lucide-react';

const AfroRiskApp = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  
  // Initialize active view from URL or default to dashboard
  const [activeView, setActiveView] = useState(() => {
    const path = window.location.pathname;
    if (path.includes('analytics')) return 'analytics';
    if (path.includes('projects')) return 'projects';
    return 'dashboard';
  });
  
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Initialize WebSocket connection
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    try {
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setLastUpdated(new Date().toLocaleTimeString());
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Live data update:', data.type);
          setLastUpdated(new Date().toLocaleTimeString());
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      };
      
      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
      };
      
      return () => {
        ws.close();
      };
    } catch (error) {
      console.error('WebSocket connection failed:', error);
    }
  }, []);

  // Navigation handlers
  const handleStatTileClick = (type: string, value?: string) => {
    switch (type) {
      case 'projects':
        navigate('/projects?status=active');
        break;
      case 'countries':
        navigate('/projects');
        break;
      case 'sector':
        navigate(`/projects?sector=${value}`);
        break;
      case 'risk':
        navigate('/analytics');
        setActiveView('analytics');
        break;
      default:
        break;
    }
  };

  const views = [
    { id: 'dashboard', name: 'Dashboard', icon: BarChart3 },
    { id: 'projects', name: 'Project Marketplace', icon: Target },
    { id: 'portfolio', name: 'Portfolio', icon: PieChart },
    { id: 'analytics', name: 'Data & Analytics', icon: Database },
    { id: 'blended', name: 'Blended Finance', icon: DollarSign },
    { id: 'network', name: 'Investor Network', icon: Users },
    { id: 'reports', name: 'Reports', icon: FileText }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Premium Header */}
      <div className="relative bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        
        {/* Animated background elements */}
        <div className="absolute top-0 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
        
        <div className="relative z-10 px-8 py-6">
          {/* Top Row: Logo and Status */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <Shield className="h-8 w-8 text-blue-400" />
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">AfroRisk Solutions</h1>
                  <p className="text-sm text-blue-200 opacity-90">African Investment Intelligence Platform</p>
                </div>
              </div>
            </div>
            
            {/* Connection Status */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-black/20 rounded-full px-3 py-1">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
                <span className="text-xs text-white/80">
                  {isConnected ? 'LIVE DATA' : 'DISCONNECTED'}
                </span>
              </div>
              {lastUpdated && (
                <div className="text-xs text-blue-200">
                  Updated: {lastUpdated}
                </div>
              )}
            </div>
          </div>
          
          {/* Bottom Row: Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <Menu size={24} />
              </button>
              
              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center space-x-1">
                {views.map((view) => {
                  const Icon = view.icon;
                  const isActive = activeView === view.id;
                  
                  return (
                    <button
                      key={view.id}
                      onClick={() => {
                        setActiveView(view.id);
                        if (view.id === 'analytics') {
                          navigate('/analytics');
                        } else if (view.id === 'projects') {
                          navigate('/projects');
                        } else {
                          navigate('/dashboard');
                        }
                      }}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm'
                          : 'text-blue-100 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon size={18} />
                      <span>{view.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center space-x-3">
              <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <Download size={20} />
              </button>
              <button className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Export Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full card-premium">
          <div className="p-6">
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100"
            >
              <X size={20} />
            </button>
            
            <nav className="space-y-2 mt-8 md:mt-0">
              {views.map((view) => {
                const Icon = view.icon;
                return (
                  <button
                    key={view.id}
                    onClick={() => {
                      if (view.id === 'projects') {
                        navigate('/projects');
                      } else if (view.id === 'analytics') {
                        navigate('/analytics');
                        setActiveView('analytics');
                      } else {
                        setActiveView(view.id);
                      }
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-300 ${
                      activeView === view.id
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{view.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-64'}`}>
        <div className="p-8">
          {activeView === 'dashboard' && (
            <div className="space-y-8">
              {/* Welcome Section */}
              <div className="card-premium p-8 animate-slide-up">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">
                      Welcome to AfroRisk Solutions
                    </h2>
                    <p className="text-lg text-gray-600">
                      Your gateway to premium African investment opportunities
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Last updated: {lastUpdated || 'Now'}</span>
                  </div>
                </div>
              </div>

              {/* Key Metrics Grid - Interactive StatTiles */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatTile
                  icon={<Target className="text-blue-600" />}
                  title="Active Projects"
                  value="247"
                  subtitle="+12% vs last month"
                  onClick={() => handleStatTileClick('projects')}
                  gradient="from-blue-50 to-blue-100"
                  lastUpdated={lastUpdated}
                />
                
                <StatTile
                  icon={<TrendingUp className="text-green-600" />}
                  title="Total Investment"
                  value="$12.4B"
                  subtitle="+8.5% growth"
                  gradient="from-green-50 to-green-100"
                  lastUpdated={lastUpdated}
                />
                
                <StatTile
                  icon={<Shield className="text-orange-600" />}
                  title="Risk Index"
                  value="6.8"
                  subtitle="Moderate risk level"
                  onClick={() => handleStatTileClick('risk')}
                  gradient="from-orange-50 to-orange-100"
                  lastUpdated={lastUpdated}
                />
                
                <StatTile
                  icon={<Globe className="text-purple-600" />}
                  title="Countries"
                  value="24"
                  subtitle="Across Africa"
                  onClick={() => handleStatTileClick('countries')}
                  gradient="from-purple-50 to-purple-100"
                  lastUpdated={lastUpdated}
                />
              </div>

              {/* AfroRisk Rating Showcase */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AfroRiskRatingCard
                  country="Nigeria"
                  sector="Solar Energy"
                  rating={{
                    compositeScore: 7.8,
                    grade: "A-",
                    confidenceIndex: 85,
                    pillars: {
                      countryRisk: 7.2,
                      policyRegulatory: 8.1,
                      marketDemand: 8.7,
                      technicalSector: 8.3,
                      counterparty: 7.9,
                      financialStrength: 6.8,
                      fxLiquidity: 6.9,
                      esgSocialLicense: 9.1
                    },
                    riskFactors: [
                      "Currency volatility in Naira (NGN)",
                      "Grid infrastructure limitations",
                      "Regulatory framework still evolving"
                    ],
                    mitigationStrategies: [
                      "USD-denominated contracts with DFC backing",
                      "Off-grid distribution model reduces grid dependency",
                      "Strong government renewable energy policies"
                    ]
                  }}
                  onCalculate={() => {
                    toast({
                      type: 'success',
                      title: 'Rating Updated',
                      description: 'AfroRisk rating recalculated with latest data'
                    });
                  }}
                />

                {/* Sector Performance */}
                <div className="card-premium p-6 animate-slide-up">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-800">Sector Performance</h3>
                    <DownloadButtons
                      csvFilename="sector-performance.csv"
                      getCsvData={() => [
                        { Sector: 'Renewable Energy', Performance: 87, Change: '+12%' },
                        { Sector: 'Agriculture Tech', Performance: 72, Change: '+8%' },
                        { Sector: 'Infrastructure', Performance: 68, Change: '+5%' },
                        { Sector: 'Healthcare', Performance: 64, Change: '+15%' },
                        { Sector: 'Financial Services', Performance: 59, Change: '+3%' }
                      ]}
                      onDownload={(format) => toast({
                        type: 'success',
                        title: 'Export Started',
                        description: `Downloading sector performance ${format.toUpperCase()}...`
                      })}
                    />
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      { sector: 'Renewable Energy', value: 87, change: '+12%', color: 'bg-green-500' },
                      { sector: 'Agriculture Tech', value: 72, change: '+8%', color: 'bg-blue-500' },
                      { sector: 'Infrastructure', value: 68, change: '+5%', color: 'bg-yellow-500' },
                      { sector: 'Healthcare', value: 64, change: '+15%', color: 'bg-red-500' },
                      { sector: 'Financial Services', value: 59, change: '+3%', color: 'bg-purple-500' }
                    ].map((item, index) => (
                      <button
                        key={index}
                        onClick={() => handleStatTileClick('sector', item.sector)}
                        className="flex items-center space-x-4 p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer w-full"
                      >
                        <div className="w-32 text-sm font-medium text-gray-600 truncate text-left">
                          {item.sector}
                        </div>
                        <div className="flex-1">
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div 
                              className={`h-3 rounded-full ${item.color} transition-all duration-300`}
                              style={{ width: `${item.value}%` }}
                            ></div>
                          </div>
                        </div>
                        <div className="text-sm font-medium text-gray-800 w-8">
                          {item.value}
                        </div>
                        <div className="text-xs text-green-600 w-12">
                          {item.change}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'analytics' && (
            <div className="space-y-8">
              {/* Analytics Header */}
              <div className="card-premium p-8 animate-slide-up">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">
                      Data & Analytics Dashboard
                    </h2>
                    <p className="text-lg text-gray-600">
                      Comprehensive market intelligence and risk analytics
                    </p>
                  </div>
                  <div className={`flex items-center space-x-2 px-4 py-2 glass-effect rounded-full ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                    <span className="text-sm font-medium">
                      {isConnected ? 'LIVE DATA' : 'OFFLINE'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Analytics Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card-premium p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Market Overview</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Market Cap</span>
                      <span className="font-bold text-2xl text-green-600">$45.2B</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Active Investments</span>
                      <span className="font-bold text-xl text-blue-600">1,247</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Average ROI</span>
                      <span className="font-bold text-xl text-purple-600">18.5%</span>
                    </div>
                  </div>
                </div>

                <div className="card-premium p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Risk Assessment</h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Political Risk', level: 7.2, color: 'bg-yellow-500' },
                      { name: 'Currency Risk', level: 6.8, color: 'bg-orange-500' },
                      { name: 'Regulatory Risk', level: 5.9, color: 'bg-green-500' },
                      { name: 'Operational Risk', level: 6.4, color: 'bg-blue-500' }
                    ].map((risk, index) => (
                      <div key={index} className="flex items-center space-x-4">
                        <span className="w-24 text-sm text-gray-600">{risk.name}</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${risk.color}`}
                            style={{ width: `${risk.level * 10}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-bold">{risk.level}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AfroRiskApp;
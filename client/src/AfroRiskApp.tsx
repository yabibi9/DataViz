import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StatTile } from './components/common/StatTile';
import DownloadButtons from './components/common/DownloadButtons';
import { useAnalyticsQuery } from './hooks/useProjects';
import { useToast } from './hooks/useToast';
import {
  TrendingUp,
  Shield,
  Globe,
  BarChart3,
  Users,
  FileText,
  DollarSign,
  MapPin,
  Calendar,
  Search,
  Filter,
  Star,
  ArrowUpRight,
  CheckCircle,
  AlertTriangle,
  Info,
  Download,
  Upload,
  Settings,
  Bell,
  Menu,
  X,
  ChevronRight,
  Target,
  Zap,
  Database,
  PieChart,
  LineChart,
  Building,
  Leaf,
  Factory,
  Truck,
  Sun,
  Coins,
  CreditCard,
  Lock,
  Eye,
  Plus
} from 'lucide-react';

const projects = [
  {
    id: 1,
    title: "Ghana Solar Farm Development",
    sector: "Renewable Energy",
    country: "Ghana",
    fundingRequired: "$45M",
    stage: "Investment Ready",
    riskRating: "A-",
    expectedReturn: "12-15%",
    timeline: "24 months",
    blendedFinance: true,
    impact: {
      jobs: "850",
      powerGenerated: "100MW",
      co2Reduction: "75,000 tons/year"
    },
    progress: 85,
    icon: "☀️",
    status: "Verified",
    description: "A large-scale solar farm project aimed at providing clean energy to a growing community in Ghana. The project has undergone extensive due diligence and is ready for institutional investment."
  },
  {
    id: 2,
    title: "Kenya Agricultural Supply Chain",
    sector: "Agriculture",
    country: "Kenya",
    fundingRequired: "$28M",
    stage: "Due Diligence",
    riskRating: "B+",
    expectedReturn: "14-18%",
    timeline: "18 months",
    blendedFinance: true,
    impact: {
      farmers: "15,000",
      productivity: "+35%",
      foodSecurity: "200,000 people"
    },
    progress: 65,
    icon: "🌾",
    status: "Under Review",
    description: "Modernizing the agricultural supply chain in Kenya to improve efficiency and reduce post-harvest losses. This project focuses on empowering smallholder farmers and enhancing food security."
  },
  {
    id: 3,
    title: "Nigeria Logistics Hub",
    sector: "Infrastructure",
    country: "Nigeria",
    fundingRequired: "$120M",
    stage: "Structuring",
    riskRating: "B",
    expectedReturn: "16-20%",
    timeline: "36 months",
    blendedFinance: true,
    impact: {
      capacity: "500,000 tons/year",
      efficiency: "+40%",
      jobs: "2,500"
    },
    progress: 45,
    icon: "🚛",
    status: "In Progress",
    description: "Development of a state-of-the-art logistics and distribution hub in Nigeria to streamline trade and reduce transportation costs. This is a critical infrastructure project with high economic impact."
  },
  {
    id: 4,
    title: "Rwanda Digital Infrastructure",
    sector: "Technology",
    country: "Rwanda",
    fundingRequired: "$35M",
    stage: "Investment Ready",
    riskRating: "A",
    expectedReturn: "13-16%",
    timeline: "20 months",
    blendedFinance: false,
    impact: {
      connectivity: "1M people",
      digitalGrowth: "+50%",
      startups: "200"
    },
    progress: 90,
    icon: "📡",
    status: "Verified",
    description: "Expanding high-speed internet access and digital services across Rwanda to accelerate economic growth and foster a thriving tech ecosystem. This project is a cornerstone of the country's digital transformation agenda."
  }
];

const marketData = {
  totalProjects: 247,
  totalFunding: "$8.4B",
  avgRiskReduction: "35%",
  successfulMatches: 89,
  countriesActive: 25,
  investorNetwork: 1450
};

const riskMetrics = {
  political: { score: 7.2, trend: "stable", change: "+0.3" },
  currency: { score: 6.8, trend: "improving", change: "+0.8" },
  regulatory: { score: 8.1, trend: "improving", change: "+1.2" },
  operational: { score: 7.5, trend: "stable", change: "+0.1" }
};

interface Project {
  id: number;
  title: string;
  sector: string;
  country: string;
  fundingRequired: string;
  stage: string;
  riskRating: string;
  expectedReturn: string;
  timeline: string;
  blendedFinance: boolean;
  impact: Record<string, string>;
  progress: number;
  icon: string;
  status: string;
  description: string;
}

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
  
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [userType] = useState('investor');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [timeRange, setTimeRange] = useState('1Y');
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['Nigeria', 'Kenya', 'Ghana']);
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  // Load analytics data
  const { data: analyticsData, isLoading: analyticsLoading } = useAnalyticsQuery();

  // Mock functions for placeholder functionality
  const createAlert = () => {
    toast({
      type: 'success',
      title: 'Alert Created',
      description: 'Price alert has been set successfully'
    });
  };

  const exportAnalytics = () => {
    toast({
      type: 'success', 
      title: 'Export Started',
      description: 'Analytics data is being prepared for download'
    });
  };
  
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 text-gray-400 hover:text-gray-600"
              >
                <Menu size={24} />
              </button>
              <div className="flex items-center">
                <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg mr-3">
                  <Shield className="text-white" size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">AfroRisk Solutions</h1>
                  <p className="text-xs text-gray-600">African Investment Risk Management</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Live Data Indicator */}
              <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-full bg-gray-100">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs font-medium text-gray-600">
                  {isConnected ? 'LIVE DATA' : 'OFFLINE'}
                </span>
              </div>
              
              <button className="relative text-gray-400 hover:text-gray-500 p-2">
                <Bell size={20} />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">3</span>
              </button>
              <div className="hidden md:flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-700">Sarah Okafor</div>
                  <div className="text-xs text-gray-500 capitalize">{userType} • Analyst</div>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">SO</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transform transition-transform duration-200 ease-in-out fixed md:static inset-y-0 left-0 z-50 w-64 bg-white shadow-lg`}>
          <div className="flex flex-col h-full">
            <div className="flex-1 py-6">
              <nav className="px-4 space-y-2">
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
                      className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                        activeView === view.id
                          ? 'bg-blue-50 text-blue-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon size={20} className="mr-3" />
                      {view.name}
                    </button>
                  );
                })}
              </nav>
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white text-center">
                <h3 className="font-semibold mb-2">Upgrade to Pro</h3>
                <p className="text-xs text-blue-100 mb-3">Access advanced analytics and premium features</p>
                <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium w-full hover:bg-gray-100 transition-colors">
                  Upgrade Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <div className="flex-1 md:ml-0">
          {activeView === 'dashboard' && (
            <div className="space-y-8 p-6">
              {/* Hero Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <Target size={32} />
                    <span className="text-blue-200 text-sm">Active Projects</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">{marketData.totalProjects}</div>
                  <div className="text-blue-200">Investment opportunities</div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <DollarSign size={32} />
                    <span className="text-green-200 text-sm">Total Capital</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">{marketData.totalFunding}</div>
                  <div className="text-green-200">Funding facilitated</div>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <Shield size={32} />
                    <span className="text-purple-200 text-sm">Risk Reduction</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">{marketData.avgRiskReduction}</div>
                  <div className="text-purple-200">Average improvement</div>
                </div>
              </div>

              {/* Risk Analysis Dashboard */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                  <BarChart3 className="mr-3 text-blue-600" size={24} />
                  Real-time Risk Analysis
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {Object.entries(riskMetrics).map(([category, data]) => (
                    <div key={category} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-semibold capitalize text-gray-700">{category} Risk</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          data.trend === 'improving' ? 'bg-green-100 text-green-800' :
                          data.trend === 'stable' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {data.trend}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-gray-800">{data.score}/10</div>
                        <div className={`text-sm font-medium ${
                          data.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {data.change}
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${data.score * 10}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Featured Projects */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Investment-Ready Projects</h3>
                  <button 
                    onClick={() => setActiveView('projects')}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View All →
                  </button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {projects.filter(p => p.stage === 'Investment Ready').map((project) => (
                    <div key={project.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center">
                          <span className="text-3xl mr-3">{project.icon}</span>
                          <div>
                            <h4 className="font-bold text-gray-800">{project.title}</h4>
                            <p className="text-sm text-gray-600">{project.country} • {project.sector}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          project.riskRating.startsWith('A') ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {project.riskRating}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500">Funding Required</p>
                          <p className="font-bold text-blue-600">{project.fundingRequired}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Expected Return</p>
                          <p className="font-bold text-green-600">{project.expectedReturn}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-600">
                          Ready: {project.progress}%
                        </div>
                        <button
                          onClick={() => setSelectedProject(project)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeView === 'projects' && (
            <div className="space-y-6 p-6">
              {/* Search and Filters */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col lg:flex-row gap-4 mb-6">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search projects by name, sector, or country..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex gap-3">
                    <select
                      value={selectedCountry}
                      onChange={(e) => setSelectedCountry(e.target.value)}
                      className="px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Countries</option>
                      <option value="ghana">Ghana</option>
                      <option value="kenya">Kenya</option>
                      <option value="nigeria">Nigeria</option>
                      <option value="rwanda">Rwanda</option>
                    </select>
                    <select
                      value={selectedSector}
                      onChange={(e) => setSelectedSector(e.target.value)}
                      className="px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Sectors</option>
                      <option value="renewable energy">Renewable Energy</option>
                      <option value="agriculture">Agriculture</option>
                      <option value="infrastructure">Infrastructure</option>
                      <option value="technology">Technology</option>
                    </select>
                  </div>
                </div>

                {/* Quick Filter Tags */}
                <div className="flex flex-wrap gap-2">
                  {['Investment Ready', 'Blended Finance', 'High Impact', 'Low Risk', 'Quick Deploy'].map((tag) => (
                    <button
                      key={tag}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-blue-100 hover:text-blue-700 transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Projects Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {projects
                  .filter(project => {
                    const countryMatch = selectedCountry === 'all' || project.country.toLowerCase() === selectedCountry;
                    const sectorMatch = selectedSector === 'all' || project.sector.toLowerCase().includes(selectedSector);
                    return countryMatch && sectorMatch;
                  })
                  .map((project) => (
                    <div key={project.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center">
                            <span className="text-4xl mr-3">{project.icon}</span>
                            <div>
                              <h3 className="font-bold text-gray-800 mb-1">{project.title}</h3>
                              <div className="flex items-center text-sm text-gray-600">
                                <MapPin size={14} className="mr-1" />
                                {project.country}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              project.status === 'Verified' ? 'bg-green-100 text-green-800' :
                              project.status === 'Under Review' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {project.status}
                            </span>
                          </div>
                        </div>

                        <div className="mb-4">
                          <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                            {project.sector}
                          </span>
                          {project.blendedFinance && (
                            <span className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm ml-2">
                              Blended Finance
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Funding Required</p>
                            <p className="font-bold text-blue-600">{project.fundingRequired}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Risk Rating</p>
                            <p className={`font-bold ${
                              project.riskRating.startsWith('A') ? 'text-green-600' : 'text-yellow-600'
                            }`}>
                              {project.riskRating}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Expected Return</p>
                            <p className="font-bold text-green-600">{project.expectedReturn}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Timeline</p>
                            <p className="font-bold text-gray-700">{project.timeline}</p>
                          </div>
                        </div>

                        <div className="mb-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Project Readiness</span>
                            <span className="text-sm font-medium">{project.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${project.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                          <h4 className="font-semibold text-gray-800 mb-2">Impact Metrics</h4>
                          <div className="grid grid-cols-1 gap-2">
                            {Object.entries(project.impact).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-sm">
                                <span className="text-gray-600 capitalize">{key}:</span>
                                <span className="font-medium">{value}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                          <button
                            onClick={() => setSelectedProject(project)}
                            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                          >
                            View Details
                          </button>
                          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                            <Download size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeView === 'analytics' && (
            <div className="space-y-6 p-6">
              {/* Analytics Header */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Data & Analytics Dashboard</h2>
                    <p className="text-gray-600">Comprehensive market intelligence and risk analytics for African investments</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`flex items-center space-x-2 px-3 py-2 rounded-full ${isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                      <span className="text-sm font-medium">
                        {isConnected ? 'LIVE DATA' : 'OFFLINE'}
                      </span>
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
              </div>

              {/* Interactive Analytics Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sector Performance Chart */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Sector Performance Index</h3>
                    <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                      <option>Last 6 Months</option>
                      <option>Last Year</option>
                      <option>Last 2 Years</option>
                    </select>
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
                        className="flex items-center space-x-4 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <div className="w-24 text-sm font-medium text-gray-600 truncate text-left">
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

                {/* Risk Analysis */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Risk Assessment Matrix</h3>
                    <DownloadButtons
                      csvFilename="risk-assessment.csv"
                      getCsvData={() => [
                        { Category: 'Political Risk', Score: 7.2, Trend: 'stable', Impact: 'Medium' },
                        { Category: 'Currency Risk', Score: 6.8, Trend: 'improving', Impact: 'Medium' },
                        { Category: 'Regulatory Risk', Score: 5.9, Trend: 'improving', Impact: 'Low' },
                        { Category: 'Operational Risk', Score: 6.4, Trend: 'declining', Impact: 'Medium' }
                      ]}
                      onDownload={(format) => toast({
                        type: 'success',
                        title: 'Export Started',
                        description: `Downloading risk assessment ${format.toUpperCase()}...`
                      })}
                    />
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      { category: 'Political Risk', score: 7.2, trend: 'stable', color: 'text-yellow-600' },
                      { category: 'Currency Risk', score: 6.8, trend: 'improving', color: 'text-green-600' },
                      { category: 'Regulatory Risk', score: 5.9, trend: 'improving', color: 'text-green-600' },
                      { category: 'Operational Risk', score: 6.4, trend: 'declining', color: 'text-red-600' }
                    ].map((risk, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-800">{risk.category}</span>
                          <span className="text-lg font-bold text-gray-800">{risk.score}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="w-full bg-gray-200 rounded-full h-2 mr-3">
                            <div 
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${(risk.score / 10) * 100}%` }}
                            ></div>
                          </div>
                          <span className={`text-xs font-medium capitalize ${risk.color}`}>
                            {risk.trend}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Market Overview */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-800">Regional Market Overview</h3>
                  <div className="flex space-x-2">
                    <button className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm font-medium">
                      West Africa
                    </button>
                    <button className="px-4 py-2 hover:bg-gray-100 text-gray-600 rounded-lg text-sm">
                      East Africa
                    </button>
                    <button className="px-4 py-2 hover:bg-gray-100 text-gray-600 rounded-lg text-sm">
                      Southern Africa
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">Top Performing Countries</h4>
                    <div className="space-y-2">
                      {[
                        { country: 'Nigeria', growth: '+15.2%', projects: 47 },
                        { country: 'Ghana', growth: '+12.8%', projects: 29 },
                        { country: 'Senegal', growth: '+9.4%', projects: 18 }
                      ].map((country, index) => (
                        <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                          <span className="font-medium">{country.country}</span>
                          <div className="text-right">
                            <div className="text-sm text-green-600">{country.growth}</div>
                            <div className="text-xs text-gray-500">{country.projects} projects</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">Investment Flow (30 days)</h4>
                    <div className="space-y-2">
                      {[
                        { type: 'Foreign Direct Investment', amount: '$2.3B' },
                        { type: 'Blended Finance', amount: '$890M' },
                        { type: 'Impact Investment', amount: '$456M' }
                      ].map((flow, index) => (
                        <div key={index} className="flex justify-between p-2">
                          <span className="text-sm text-gray-600">{flow.type}</span>
                          <span className="font-medium">{flow.amount}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">Alert Summary</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 p-2 bg-red-50 rounded">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="text-sm">3 High risk alerts</span>
                      </div>
                      <div className="flex items-center space-x-2 p-2 bg-yellow-50 rounded">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <span className="text-sm">12 Medium risk alerts</span>
                      </div>
                      <div className="flex items-center space-x-2 p-2 bg-green-50 rounded">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm">45 Low risk updates</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeView === 'analytics-old' && (
            <div className="space-y-6 p-6">
              {/* Data Overview */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                  <Database className="mr-3 text-blue-600" size={24} />
                  Africa-Specific Data Dashboard
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <BarChart3 className="text-indigo-600" size={24} />
                      <span className="text-xs text-indigo-600 font-medium">REAL-TIME</span>
                    </div>
                    <div className="text-2xl font-bold text-indigo-800">25</div>
                    <div className="text-sm text-indigo-700">Active Markets</div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <TrendingUp className="text-green-600" size={24} />
                      <span className="text-xs text-green-600 font-medium">UPDATED</span>
                    </div>
                    <div className="text-2xl font-bold text-green-800">15K+</div>
                    <div className="text-sm text-green-700">Data Points</div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <Globe className="text-purple-600" size={24} />
                      <span className="text-xs text-purple-600 font-medium">DAILY</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-800">450</div>
                    <div className="text-sm text-purple-700">Policy Updates</div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <Coins className="text-orange-600" size={24} />
                      <span className="text-xs text-orange-600 font-medium">LIVE</span>
                    </div>
                    <div className="text-2xl font-bold text-orange-800">54</div>
                    <div className="text-sm text-orange-700">Currency Pairs</div>
                  </div>
                </div>
              </div>

              {/* Comprehensive Sector-Specific Data */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                  <Factory className="mr-2 text-blue-600" size={20} />
                  Sector-Specific Intelligence Dashboard
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Energy Sector Deep Dive */}
                  <div className="space-y-6">
                    <div className="border-l-4 border-yellow-500 pl-4">
                      <h5 className="font-bold text-gray-800 mb-3 flex items-center">
                        <Sun className="mr-2 text-yellow-600" size={18} />
                        Energy Sector Analytics
                      </h5>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                          <span className="text-sm font-medium">Solar Capacity Growth</span>
                          <span className="text-yellow-700 font-bold">+45% YoY</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                          <span className="text-sm font-medium">Grid Connection Rate</span>
                          <span className="text-yellow-700 font-bold">68% (Up 8%)</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                          <span className="text-sm font-medium">Avg. PPAs Duration</span>
                          <span className="text-yellow-700 font-bold">15 years</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                          <span className="text-sm font-medium">Feed-in Tariff Rate</span>
                          <span className="text-yellow-700 font-bold">$0.08/kWh</span>
                        </div>
                      </div>
                    </div>

                    {/* Agriculture Sector Deep Dive */}
                    <div className="border-l-4 border-green-500 pl-4">
                      <h5 className="font-bold text-gray-800 mb-3 flex items-center">
                        <Leaf className="mr-2 text-green-600" size={18} />
                        Agriculture Sector Analytics
                      </h5>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                          <span className="text-sm font-medium">Crop Yield Improvement</span>
                          <span className="text-green-700 font-bold">+23% (Tech-enabled)</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                          <span className="text-sm font-medium">Post-Harvest Loss</span>
                          <span className="text-green-700 font-bold">18% (Down 7%)</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                          <span className="text-sm font-medium">Smallholder Access</span>
                          <span className="text-green-700 font-bold">72% have credit</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                          <span className="text-sm font-medium">Export Value Growth</span>
                          <span className="text-green-700 font-bold">+31% (Processed goods)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Logistics Sector Deep Dive */}
                    <div className="border-l-4 border-purple-500 pl-4">
                      <h5 className="font-bold text-gray-800 mb-3 flex items-center">
                        <Truck className="mr-2 text-purple-600" size={18} />
                        Logistics & Infrastructure Analytics
                      </h5>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                          <span className="text-sm font-medium">Cargo Volume Growth</span>
                          <span className="text-purple-700 font-bold">+18% YoY</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                          <span className="text-sm font-medium">Port Efficiency Index</span>
                          <span className="text-purple-700 font-bold">7.2/10 (Up 0.8)</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                          <span className="text-sm font-medium">Road Network Quality</span>
                          <span className="text-purple-700 font-bold">65% paved</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                          <span className="text-sm font-medium">Last-Mile Delivery</span>
                          <span className="text-purple-700 font-bold">2.3 days avg</span>
                        </div>
                      </div>
                    </div>

                    {/* Technology Sector Deep Dive */}
                    <div className="border-l-4 border-blue-500 pl-4">
                      <h5 className="font-bold text-gray-800 mb-3 flex items-center">
                        <Building className="mr-2 text-blue-600" size={18} />
                        Technology Sector Analytics
                      </h5>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                          <span className="text-sm font-medium">Mobile Money Users</span>
                          <span className="text-blue-700 font-bold">78% population</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                          <span className="text-sm font-medium">Internet Penetration</span>
                          <span className="text-blue-700 font-bold">52% (Up 12%)</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                          <span className="text-sm font-medium">Fintech Investment</span>
                          <span className="text-blue-700 font-bold">$2.4B (Up 67%)</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                          <span className="text-sm font-medium">5G Coverage</span>
                          <span className="text-blue-700 font-bold">23% major cities</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Policy and Regulatory Tracker */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                  <FileText className="mr-2 text-red-600" size={20} />
                  Policy & Regulatory Intelligence Tracker
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <h5 className="font-semibold text-gray-800 border-b pb-2">Recent Policy Changes</h5>
                    {[
                      { country: 'Nigeria', policy: 'New FX Unification Policy', impact: 'High', date: 'Dec 2024', sector: 'Financial' },
                      { country: 'Kenya', policy: 'Affordable Housing Act 2024', impact: 'High', date: 'Nov 2024', sector: 'Real Estate' },
                      { country: 'Ghana', policy: 'Domestic Debt Exchange Program', impact: 'Medium', date: 'Oct 2024', sector: 'Financial' },
                      { country: 'Rwanda', policy: 'Digital Economy Strategy 2024-2030', impact: 'High', date: 'Sep 2024', sector: 'Technology' }
                    ].map((item, index) => (
                      <div key={index} className="border-l-4 border-red-500 pl-3 py-2">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium text-sm text-gray-800">{item.country}</span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            item.impact === 'High' ? 'bg-red-100 text-red-800' :
                            item.impact === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {item.impact} Impact
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mb-1">{item.policy}</p>
                        <div className="text-xs text-gray-500">{item.date} • {item.sector}</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <h5 className="font-semibold text-gray-800 border-b pb-2">Regulatory Reforms</h5>
                    {[
                      { country: 'South Africa', reform: 'Electricity Regulation Amendment Act', status: 'Implemented', impact: 'Positive' },
                      { country: 'Egypt', reform: 'New Investment Law 2024', status: 'Under Review', impact: 'Positive' },
                      { country: 'Morocco', reform: 'Green Finance Framework', status: 'Implemented', impact: 'Positive' },
                      { country: 'Tanzania', reform: 'Mining Sector Reforms', status: 'Pending', impact: 'Neutral' }
                    ].map((item, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-sm text-gray-800">{item.country}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === 'Implemented' ? 'bg-green-100 text-green-800' :
                            item.status === 'Under Review' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mb-1">{item.reform}</p>
                        <div className="text-xs text-gray-600">{item.impact} for investors</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <h5 className="font-semibold text-gray-800 border-b pb-2">Political Developments</h5>
                    {[
                      { country: 'Nigeria', event: 'Presidential Economic Advisory Council', stability: 'Stable', trend: 'Improving' },
                      { country: 'Kenya', event: 'Coalition Government Formation', stability: 'Stable', trend: 'Stable' },
                      { country: 'Ghana', event: 'IMF Program Implementation', stability: 'Monitoring', trend: 'Improving' },
                      { country: 'Ethiopia', event: 'Peace Agreement Progress', stability: 'Improving', trend: 'Positive' }
                    ].map((item, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-sm text-gray-800">{item.country}</span>
                          <div className="flex space-x-1">
                            <span className={`w-3 h-3 rounded-full ${
                              item.stability === 'Stable' ? 'bg-green-400' :
                              item.stability === 'Improving' ? 'bg-blue-400' :
                              'bg-yellow-400'
                            }`}></span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mb-1">{item.event}</p>
                        <div className="text-xs text-gray-600">Trend: {item.trend}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interactive Data Visualization */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                  <LineChart className="mr-2 text-blue-600" size={20} />
                  Interactive Market Trends Visualization
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h5 className="font-semibold text-gray-800">Sector Performance Trends</h5>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => setSelectedMetric('gdp')}
                          className={`px-3 py-1 rounded text-xs font-medium ${
                            selectedMetric === 'gdp' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          GDP Growth
                        </button>
                        <button 
                          onClick={() => setSelectedMetric('fdi')}
                          className={`px-3 py-1 rounded text-xs font-medium ${
                            selectedMetric === 'fdi' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          FDI Flow
                        </button>
                        <button 
                          onClick={() => setSelectedMetric('risk')}
                          className={`px-3 py-1 rounded text-xs font-medium ${
                            selectedMetric === 'risk' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          Risk Index
                        </button>
                      </div>
                    </div>
                    
                    {/* Simulated Chart Area */}
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <LineChart size={48} className="text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600 font-medium">
                          {selectedMetric.toUpperCase()} Trend Chart ({timeRange})
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Showing {selectedCountries.length} selected countries
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h5 className="font-semibold text-gray-800">Real-time Market Alerts</h5>
                    <div className="space-y-3">
                      {[
                        { type: 'currency', message: 'USD/NGN volatility increased by 15%', severity: 'high', time: '2 min ago' },
                        { type: 'policy', message: 'Ghana announces new investment incentives', severity: 'medium', time: '15 min ago' },
                        { type: 'risk', message: 'Kenya political risk score improved', severity: 'low', time: '1 hour ago' }
                      ].map((alert, index) => (
                        <div key={index} className={`p-3 rounded-lg border-l-4 ${
                          alert.severity === 'high' ? 'bg-red-50 border-red-500' :
                          alert.severity === 'medium' ? 'bg-yellow-50 border-yellow-500' :
                          'bg-green-50 border-green-500'
                        }`}>
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-800 capitalize">
                                {alert.type} Alert
                              </p>
                              <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                            </div>
                            <span className="text-xs text-gray-500">{alert.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Alert Creation */}
                    <div className="border-t pt-4">
                      <h6 className="font-medium text-gray-800 mb-3">Create Custom Alert</h6>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <select className="px-3 py-2 border border-gray-300 rounded text-sm">
                            <option>GDP Growth Rate</option>
                            <option>Currency Exchange Rate</option>
                            <option>Political Risk Score</option>
                            <option>FDI Inflow</option>
                          </select>
                          <select className="px-3 py-2 border border-gray-300 rounded text-sm">
                            <option>Above</option>
                            <option>Below</option>
                            <option>Changes by</option>
                          </select>
                        </div>
                        <div className="flex space-x-2">
                          <input 
                            type="number" 
                            placeholder="Threshold value"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                          />
                          <button 
                            onClick={() => createAlert('gdp', 5, 'above')}
                            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                          >
                            Create Alert
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced Filtering and Search */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                  <Filter className="mr-2 text-green-600" size={20} />
                  Advanced Data Filtering & Search
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <h5 className="font-semibold text-gray-800">Geographic Filters</h5>
                    <div className="space-y-2">
                      {['East Africa', 'West Africa', 'North Africa', 'Southern Africa', 'Central Africa'].map((region) => (
                        <label key={region} className="flex items-center">
                          <input type="checkbox" className="mr-2" defaultChecked />
                          <span className="text-sm text-gray-700">{region}</span>
                        </label>
                      ))}
                    </div>
                    
                    <div className="border-t pt-4">
                      <h6 className="font-medium text-gray-700 mb-2">Economic Indicators</h6>
                      <div className="space-y-2">
                        <div>
                          <label className="text-xs text-gray-600">GDP Growth Range</label>
                          <input type="range" min="0" max="10" className="w-full" />
                        </div>
                        <div>
                          <label className="text-xs text-gray-600">Inflation Rate</label>
                          <input type="range" min="0" max="50" className="w-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h5 className="font-semibold text-gray-800">Sector Analysis</h5>
                    <div className="space-y-3">
                      {[
                        { sector: 'Energy', value: 8.4, change: '+0.7' },
                        { sector: 'Agriculture', value: 7.8, change: '+0.3' },
                        { sector: 'Infrastructure', value: 7.2, change: '+0.5' },
                        { sector: 'Technology', value: 8.9, change: '+1.2' }
                      ].map((item) => (
                        <div key={item.sector} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer">
                          <div className="flex items-center">
                            <input type="checkbox" className="mr-3" />
                            <span className="text-sm font-medium text-gray-800">{item.sector}</span>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-gray-800">{item.value}</div>
                            <div className="text-xs text-green-600">{item.change}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors">
                      Apply Sector Filters
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <h5 className="font-semibold text-gray-800">Data Export Options</h5>
                    <div className="space-y-3">
                      <div className="border border-gray-200 rounded-lg p-3">
                        <h6 className="font-medium text-gray-800 mb-2">Custom Dataset Export</h6>
                        <div className="space-y-2">
                          <label className="flex items-center text-sm">
                            <input type="checkbox" className="mr-2" />
                            Include Historical Data (5 years)
                          </label>
                          <label className="flex items-center text-sm">
                            <input type="checkbox" className="mr-2" />
                            Add Comparative Analysis
                          </label>
                          <label className="flex items-center text-sm">
                            <input type="checkbox" className="mr-2" />
                            Include Risk Metrics
                          </label>
                        </div>
                        <button 
                          onClick={() => exportAnalytics('excel')}
                          className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm mt-3 hover:bg-blue-700"
                        >
                          Export Custom Dataset
                        </button>
                      </div>
                      
                      <div className="border border-gray-200 rounded-lg p-3">
                        <h6 className="font-medium text-gray-800 mb-2">Scheduled Reports</h6>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded text-sm mb-2">
                          <option>Daily Summary</option>
                          <option>Weekly Analysis</option>
                          <option>Monthly Deep Dive</option>
                        </select>
                        <button className="w-full bg-purple-600 text-white py-2 rounded-lg text-sm hover:bg-purple-700">
                          Schedule Report
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Currency Hedging Marketplace */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-gray-800 flex items-center">
                    <CreditCard className="mr-2 text-purple-600" size={20} />
                    Interactive Currency Hedging Marketplace
                  </h4>
                  <div className="flex items-center space-x-3">
                    <label className="flex items-center text-sm">
                      <input 
                        type="checkbox" 
                        checked={alertsEnabled}
                        onChange={(e) => setAlertsEnabled(e.target.checked)}
                        className="mr-2" 
                      />
                      Real-time Alerts
                    </label>
                    <button className="bg-purple-100 text-purple-700 px-3 py-1 rounded text-sm hover:bg-purple-200">
                      View All Rates
                    </button>
                  </div>
                </div>
                <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-purple-800">54</div>
                    <div className="text-sm text-purple-600">Currency Pairs</div>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-800">12</div>
                    <div className="text-sm text-blue-600">Partner Banks</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-800">$2.1B</div>
                    <div className="text-sm text-green-600">Hedged Volume</div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-orange-800">1.2%</div>
                    <div className="text-sm text-orange-600">Avg. Cost</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { pair: 'USD/NGN', rate: '₦1,650', hedgeCost: '2.1%', provider: 'Standard Bank', volatility: 'High', volume: '$450M', maturity: '6M', change: '+2.3%', trend: 'up' },
                    { pair: 'EUR/GHS', rate: '₵17.8', hedgeCost: '1.8%', provider: 'Ecobank', volatility: 'Medium', volume: '$230M', maturity: '12M', change: '-0.8%', trend: 'down' },
                    { pair: 'USD/KES', rate: 'KSh 155', hedgeCost: '1.5%', provider: 'Equity Bank', volatility: 'Medium', volume: '$380M', maturity: '9M', change: '+0.5%', trend: 'up' },
                    { pair: 'USD/ZAR', rate: 'R18.9', hedgeCost: '1.2%', provider: 'FirstRand', volatility: 'Low', volume: '$520M', maturity: '18M', change: '-1.2%', trend: 'down' },
                    { pair: 'EUR/EGP', rate: '£E54.2', hedgeCost: '2.8%', provider: 'NBE', volatility: 'High', volume: '$180M', maturity: '3M', change: '+4.1%', trend: 'up' },
                    { pair: 'USD/RWF', rate: 'RF1,320', hedgeCost: '0.8%', provider: 'BNR', volatility: 'Low', volume: '$95M', maturity: '24M', change: '+0.1%', trend: 'stable' }
                  ].map((hedge) => (
                    <div key={hedge.pair} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative">
                      <div className="flex justify-between items-center mb-3">
                        <div className="font-bold text-gray-800">{hedge.pair}</div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            hedge.volatility === 'High' ? 'bg-red-100 text-red-800' :
                            hedge.volatility === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {hedge.volatility}
                          </span>
                          {alertsEnabled && (
                            <button className="text-gray-400 hover:text-blue-600">
                              <Bell size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-xl font-bold text-blue-600">{hedge.rate}</div>
                        <div className={`text-sm font-medium ${
                          hedge.trend === 'up' ? 'text-green-600' : 
                          hedge.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          {hedge.change}
                        </div>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600 mb-3">
                        <div className="flex justify-between">
                          <span>Hedge Cost:</span>
                          <span className="font-medium">{hedge.hedgeCost}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Volume:</span>
                          <span className="font-medium">{hedge.volume}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Maturity:</span>
                          <span className="font-medium">{hedge.maturity}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Provider:</span>
                          <span className="font-medium">{hedge.provider}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button className="flex-1 bg-purple-600 text-white py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors">
                          Get Quote
                        </button>
                        <button className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                          Watch
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Advanced Hedging Tools */}
                <div className="mt-6 border-t pt-6">
                  <h5 className="font-semibold text-gray-800 mb-4">Advanced Hedging Calculator</h5>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Investment Amount</label>
                        <input 
                          type="text" 
                          placeholder="$1,000,000"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Currency Pair</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                          <option value="USD/NGN">USD/NGN</option>
                          <option value="EUR/GHS">EUR/GHS</option>
                          <option value="USD/KES">USD/KES</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hedge Duration</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
                          <option value="3M">3 Months</option>
                          <option value="6M">6 Months</option>
                          <option value="12M">12 Months</option>
                          <option value="24M">24 Months</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h6 className="font-medium text-gray-800 mb-2">Hedging Cost Estimate</h6>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Base Cost:</span>
                            <span className="font-medium">$21,000</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Bank Spread:</span>
                            <span className="font-medium">$5,500</span>
                          </div>
                          <div className="flex justify-between border-t pt-2 font-bold">
                            <span>Total Cost:</span>
                            <span>$26,500</span>
                          </div>
                        </div>
                      </div>
                      
                      <button className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700">
                        Calculate Hedge
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="bg-purple-50 rounded-lg p-4">
                        <h6 className="font-medium text-gray-800 mb-2">Risk Protection</h6>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Unhedged Risk:</span>
                            <span className="text-red-600 font-medium">High</span>
                          </div>
                          <div className="flex justify-between">
                            <span>With Hedge:</span>
                            <span className="text-green-600 font-medium">Protected</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Max Loss Reduction:</span>
                            <span className="font-medium">85%</span>
                          </div>
                        </div>
                      </div>
                      
                      <button className="w-full bg-green-600 text-white py-2 rounded-lg text-sm hover:bg-green-700">
                        Execute Hedge
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sector Performance Index */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                    <PieChart className="mr-2 text-blue-600" size={20} />
                    Sector Performance Index
                  </h4>
                  <div className="space-y-4">
                    {[
                      { sector: 'Renewable Energy', score: 8.4, trend: '+0.7', icon: '⚡', projects: 45, funding: '$1.2B' },
                      { sector: 'Agriculture', score: 7.8, trend: '+0.3', icon: '🌾', projects: 67, funding: '$890M' },
                      { sector: 'Infrastructure', score: 7.2, trend: '+0.5', icon: '🏗️', projects: 23, funding: '$2.1B' },
                      { sector: 'Technology', score: 8.9, trend: '+1.2', icon: '💻', projects: 89, funding: '$650M' },
                      { sector: 'Healthcare', score: 6.8, trend: '+0.2', icon: '🏥', projects: 34, funding: '$420M' }
                    ].map((item) => (
                      <div key={item.sector} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <span className="text-xl mr-3">{item.icon}</span>
                          <div>
                            <div className="font-medium text-gray-800">{item.sector}</div>
                            <div className="text-sm text-gray-600">{item.projects} projects • {item.funding}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg text-gray-800">{item.score}</div>
                          <div className="text-sm text-green-600">{item.trend}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                    <Globe className="mr-2 text-green-600" size={20} />
                    Country Risk Assessment
                  </h4>
                  <div className="space-y-4">
                    {[
                      { country: 'Rwanda', flag: '🇷🇼', score: 'A-', risk: 'Low', change: '+2' },
                      { country: 'Ghana', flag: '🇬🇭', score: 'B+', risk: 'Medium', change: '+1' },
                      { country: 'Kenya', flag: '🇰🇪', score: 'B+', risk: 'Medium', change: '0' },
                      { country: 'Nigeria', flag: '🇳🇬', score: 'B', risk: 'Medium', change: '+3' },
                      { country: 'South Africa', flag: '🇿🇦', score: 'B-', risk: 'Medium-High', change: '-1' }
                    ].map((item) => (
                      <div key={item.country} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center">
                          <span className="text-xl mr-3">{item.flag}</span>
                          <div>
                            <div className="font-medium text-gray-800">{item.country}</div>
                            <div className="text-sm text-gray-600">{item.risk} Risk</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg text-gray-800">{item.score}</div>
                          <div className={`text-sm ${
                            item.change.startsWith('+') ? 'text-green-600' :
                            item.change.startsWith('-') ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            {item.change !== '0' ? item.change : 'Stable'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'portfolio' && (
            <div className="space-y-6 p-6">
              {/* Portfolio Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <PieChart size={32} />
                    <span className="text-green-200 text-sm">Total Portfolio</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">$2.8M</div>
                  <div className="text-green-200">Invested capital</div>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <TrendingUp size={32} />
                    <span className="text-blue-200 text-sm">Total Returns</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">+18.4%</div>
                  <div className="text-blue-200">Average return</div>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <Target size={32} />
                    <span className="text-purple-200 text-sm">Active Projects</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">7</div>
                  <div className="text-purple-200">Current investments</div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <Shield size={32} />
                    <span className="text-orange-200 text-sm">Risk Score</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">B+</div>
                  <div className="text-orange-200">Portfolio average</div>
                </div>
              </div>

              {/* Portfolio Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Portfolio Allocation</h3>
                  <div className="space-y-4">
                    {[
                      { sector: 'Renewable Energy', amount: '$1.2M', percentage: 43, color: 'bg-green-500' },
                      { sector: 'Agriculture', amount: '$680K', percentage: 24, color: 'bg-blue-500' },
                      { sector: 'Infrastructure', amount: '$540K', percentage: 19, color: 'bg-purple-500' },
                      { sector: 'Technology', amount: '$380K', percentage: 14, color: 'bg-orange-500' }
                    ].map((item) => (
                      <div key={item.sector} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-gray-800">{item.sector}</span>
                          <div className="text-right">
                            <span className="font-bold text-gray-800">{item.amount}</span>
                            <span className="text-sm text-gray-600 ml-2">({item.percentage}%)</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className={`${item.color} h-3 rounded-full transition-all duration-300`}
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Geographic Distribution</h3>
                  <div className="space-y-4">
                    {[
                      { country: 'Ghana', flag: '🇬🇭', amount: '$890K', projects: 2 },
                      { country: 'Kenya', flag: '🇰🇪', amount: '$750K', projects: 2 },
                      { country: 'Nigeria', flag: '🇳🇬', amount: '$640K', projects: 2 },
                      { country: 'Rwanda', flag: '🇷🇼', amount: '$520K', projects: 1 }
                    ].map((item) => (
                      <div key={item.country} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <span className="text-2xl mr-3">{item.flag}</span>
                          <div>
                            <div className="font-medium text-gray-800">{item.country}</div>
                            <div className="text-sm text-gray-600">{item.projects} projects</div>
                          </div>
                        </div>
                        <div className="font-bold text-gray-800">{item.amount}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Investments */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Active Investments</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Project</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Investment</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Current Value</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Return</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: 'Ghana Solar Farm', investment: '$450K', value: '$534K', return: '+18.7%', status: 'Active' },
                        { name: 'Kenya AgriTech', investment: '$320K', value: '$371K', return: '+15.9%', status: 'Active' },
                        { name: 'Nigeria Logistics', investment: '$280K', value: '$315K', return: '+12.5%', status: 'Active' },
                        { name: 'Rwanda Digital Hub', investment: '$250K', value: '$298K', return: '+19.2%', status: 'Active' },
                        { name: 'Ghana Water Project', investment: '$190K', value: '$203K', return: '+6.8%', status: 'Monitoring' },
                        { name: 'Kenya Coffee Supply', investment: '$160K', value: '$184K', return: '+15.0%', status: 'Active' },
                        { name: 'Nigeria Fintech', investment: '$130K', value: '$165K', return: '+26.9%', status: 'Performing' }
                      ].map((investment, index) => (
                        <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4 font-medium text-gray-800">{investment.name}</td>
                          <td className="py-4 px-4 text-gray-600">{investment.investment}</td>
                          <td className="py-4 px-4 font-medium text-gray-800">{investment.value}</td>
                          <td className="py-4 px-4">
                            <span className={`font-medium ${
                              investment.return.startsWith('+') ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {investment.return}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              investment.status === 'Active' ? 'bg-green-100 text-green-800' :
                              investment.status === 'Performing' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {investment.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeView === 'reports' && (
            <div className="space-y-6 p-6">
              {/* Report Generation */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Investment Reports</h3>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                    <Plus size={16} className="mr-2" />
                    Generate Report
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
                    <div className="flex items-center mb-3">
                      <FileText className="text-blue-600 mr-3" size={24} />
                      <h4 className="font-semibold text-gray-800">Portfolio Summary</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">Comprehensive overview of all investments and performance metrics</p>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Generate →</button>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
                    <div className="flex items-center mb-3">
                      <BarChart3 className="text-green-600 mr-3" size={24} />
                      <h4 className="font-semibold text-gray-800">Risk Analysis</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">Detailed risk assessment across portfolio and individual projects</p>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Generate →</button>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
                    <div className="flex items-center mb-3">
                      <Globe className="text-purple-600 mr-3" size={24} />
                      <h4 className="font-semibold text-gray-800">Impact Report</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">Social and environmental impact metrics of African investments</p>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Generate →</button>
                  </div>
                </div>
              </div>

              {/* Recent Reports */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Recent Reports</h3>
                <div className="space-y-4">
                  {[
                    {
                      title: 'Q4 2024 Portfolio Performance Report',
                      type: 'Portfolio Summary',
                      date: 'Dec 31, 2024',
                      size: '2.4 MB',
                      status: 'Ready'
                    },
                    {
                      title: 'African Market Risk Analysis - December 2024',
                      type: 'Risk Analysis',
                      date: 'Dec 28, 2024',
                      size: '1.8 MB',
                      status: 'Ready'
                    },
                    {
                      title: 'Ghana Solar Farm Impact Assessment',
                      type: 'Impact Report',
                      date: 'Dec 25, 2024',
                      size: '3.2 MB',
                      status: 'Ready'
                    },
                    {
                      title: 'East Africa Investment Opportunities',
                      type: 'Market Analysis',
                      date: 'Dec 20, 2024',
                      size: '4.1 MB',
                      status: 'Processing'
                    },
                    {
                      title: 'Regulatory Changes Impact - Nigeria',
                      type: 'Regulatory Report',
                      date: 'Dec 18, 2024',
                      size: '1.2 MB',
                      status: 'Ready'
                    }
                  ].map((report, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center">
                        <FileText className="text-gray-400 mr-4" size={20} />
                        <div>
                          <h4 className="font-medium text-gray-800">{report.title}</h4>
                          <div className="flex items-center text-sm text-gray-600">
                            <span>{report.type}</span>
                            <span className="mx-2">•</span>
                            <span>{report.date}</span>
                            <span className="mx-2">•</span>
                            <span>{report.size}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          report.status === 'Ready' ? 'bg-green-100 text-green-800' :
                          report.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {report.status}
                        </span>
                        {report.status === 'Ready' && (
                          <button className="text-blue-600 hover:text-blue-800 p-2">
                            <Download size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Report Builder */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Custom Report Builder</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
                      <select className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Select report type</option>
                        <option value="portfolio">Portfolio Performance</option>
                        <option value="risk">Risk Analysis</option>
                        <option value="impact">Impact Assessment</option>
                        <option value="market">Market Analysis</option>
                        <option value="regulatory">Regulatory Update</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Time Period</label>
                      <select className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="q4-2024">Q4 2024</option>
                        <option value="2024">Full Year 2024</option>
                        <option value="ytd">Year to Date</option>
                        <option value="custom">Custom Range</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Include Projects</label>
                      <div className="space-y-2">
                        {['Ghana Solar Farm', 'Kenya AgriTech', 'Nigeria Logistics', 'Rwanda Digital Hub'].map((project) => (
                          <label key={project} className="flex items-center">
                            <input type="checkbox" className="mr-2" defaultChecked />
                            <span className="text-sm text-gray-700">{project}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Output Format</label>
                      <div className="space-y-2">
                        {['PDF Report', 'Excel Spreadsheet', 'PowerPoint Presentation'].map((format) => (
                          <label key={format} className="flex items-center">
                            <input type="radio" name="format" className="mr-2" defaultChecked={format === 'PDF Report'} />
                            <span className="text-sm text-gray-700">{format}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Additional Metrics</label>
                      <div className="space-y-2">
                        {['ESG Impact Scores', 'Currency Hedging Analysis', 'Political Risk Assessment', 'Comparative Benchmarks'].map((metric) => (
                          <label key={metric} className="flex items-center">
                            <input type="checkbox" className="mr-2" />
                            <span className="text-sm text-gray-700">{metric}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <button className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                      Generate Custom Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'blended' && (
            <div className="space-y-6 p-6">
              {/* Blended Finance Overview */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
                <h2 className="text-2xl font-bold mb-4">Blended Finance Structuring Engine</h2>
                <p className="text-indigo-100 mb-6">
                  Optimize capital structure by combining concessional and commercial funding to reduce risk and cost of capital
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white bg-opacity-20 rounded-lg p-4">
                    <div className="text-2xl font-bold">$2.8B</div>
                    <div className="text-indigo-200">Blended Capital Facilitated</div>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-lg p-4">
                    <div className="text-2xl font-bold">156</div>
                    <div className="text-indigo-200">Structured Deals</div>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-lg p-4">
                    <div className="text-2xl font-bold">4.2%</div>
                    <div className="text-indigo-200">Avg. Cost Reduction</div>
                  </div>
                </div>
              </div>

              {/* Deal Structuring Tool */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Deal Structuring Simulator</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Total Project Value</label>
                      <input
                        type="text"
                        placeholder="$50,000,000"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Concessional Capital (%)</label>
                      <input
                        type="range"
                        min="0"
                        max="50"
                        defaultValue="25"
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-gray-600 mt-1">
                        <span>0%</span>
                        <span>25%</span>
                        <span>50%</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Sector</label>
                      <select className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Select a sector</option>
                        <option value="renewable-energy">Renewable Energy</option>
                        <option value="agriculture">Agriculture</option>
                        <option value="infrastructure">Infrastructure</option>
                        <option value="technology">Technology</option>
                        <option value="healthcare">Healthcare</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                      <select className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Select a country</option>
                        <option value="ghana">Ghana</option>
                        <option value="kenya">Kenya</option>
                        <option value="nigeria">Nigeria</option>
                        <option value="rwanda">Rwanda</option>
                        <option value="south-africa">South Africa</option>
                      </select>
                    </div>

                    <button className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition-colors">
                      Run Simulation
                    </button>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-bold text-gray-800 mb-4">Simulation Results</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Commercial Capital:</span>
                        <span className="font-medium">$37.5M (75%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Concessional Capital:</span>
                        <span className="font-medium">$12.5M (25%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Blended Cost of Capital:</span>
                        <span className="font-medium text-green-600">8.4%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Risk Reduction:</span>
                        <span className="font-medium text-green-600">-2.1%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Expected IRR:</span>
                        <span className="font-medium text-green-600">14.2%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'network' && (
            <div className="space-y-6 p-6">
              {/* Network Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <Users size={32} />
                    <span className="text-blue-200 text-sm">Total Network</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">1,450</div>
                  <div className="text-blue-200">Active investors</div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <Target size={32} />
                    <span className="text-green-200 text-sm">Connections</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">247</div>
                  <div className="text-green-200">Your network</div>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <DollarSign size={32} />
                    <span className="text-purple-200 text-sm">Co-investments</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">23</div>
                  <div className="text-purple-200">Joint ventures</div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <Globe size={32} />
                    <span className="text-orange-200 text-sm">Countries</span>
                  </div>
                  <div className="text-3xl font-bold mb-2">25</div>
                  <div className="text-orange-200">Active markets</div>
                </div>
              </div>

              {/* Top Investors */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Leading African Investment Partners</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { name: 'AfricInvest', type: 'Private Equity', focus: 'Pan-African', aum: '$1.2B', projects: 45 },
                    { name: 'Development Bank of Southern Africa', type: 'DFI', focus: 'Infrastructure', aum: '$8.5B', projects: 120 },
                    { name: 'Helios Investment Partners', type: 'Private Equity', focus: 'Growth Capital', aum: '$3.8B', projects: 67 },
                    { name: 'CDC Group', type: 'DFI', focus: 'Impact', aum: '$7.2B', projects: 89 },
                    { name: 'Actis', type: 'Private Equity', focus: 'Infrastructure & Energy', aum: '$13B', projects: 156 },
                    { name: 'TLG Capital', type: 'Private Equity', focus: 'Consumer & Tech', aum: '$800M', projects: 34 }
                  ].map((investor, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-bold text-gray-800">{investor.name}</h4>
                          <p className="text-sm text-gray-600">{investor.type} • {investor.focus}</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          Connect
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">AUM:</span>
                          <span className="font-medium ml-1">{investor.aum}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Projects:</span>
                          <span className="font-medium ml-1">{investor.projects}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <Users size={48} className="mx-auto" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Investor Network</h3>
                <p className="text-gray-600">Connect with leading investors across Africa for co-investment opportunities.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Project Modal */}
      {selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{selectedProject.title}</h2>
                <p className="text-gray-600">{selectedProject.country} • {selectedProject.sector}</p>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="text-gray-400 hover:text-gray-600 p-2"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-sm text-blue-600 font-medium mb-2">Funding Required</div>
                  <div className="text-2xl font-bold text-blue-800">{selectedProject.fundingRequired}</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="text-sm text-green-600 font-medium mb-2">Expected Return</div>
                  <div className="text-2xl font-bold text-green-800">{selectedProject.expectedReturn}</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="text-sm text-purple-600 font-medium mb-2">Risk Rating</div>
                  <div className="text-2xl font-bold text-purple-800">{selectedProject.riskRating}</div>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4">
                  <div className="text-sm text-yellow-600 font-medium mb-2">Timeline</div>
                  <div className="text-2xl font-bold text-yellow-800">{selectedProject.timeline}</div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">Project Overview</h3>
                <p className="text-gray-600 leading-relaxed">{selectedProject.description}</p>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 mb-4">Expected Impact</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(selectedProject.impact).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1 capitalize">{key}</div>
                      <div className="text-xl font-bold text-gray-800">{value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Express Interest
                </button>
                <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                  Download Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AfroRiskApp;
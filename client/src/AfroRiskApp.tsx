import React, { useState, useEffect } from 'react';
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

const AfroRiskApp = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all');
  const [userType] = useState('investor'); // Can be 'investor', 'developer', 'analyst'
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
              <button className="relative text-gray-400 hover:text-gray-500 p-2">
                <Bell size={20} />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">3</span>
              </button>
              <div className="hidden md:flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-700">John Investor</div>
                  <div className="text-xs text-gray-500">Premium Member</div>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">JI</span>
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
                        setActiveView(view.id);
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

              {/* Sector and Country Analysis */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                    <PieChart className="mr-2 text-blue-600" size={20} />
                    Sector Performance Index
                  </h4>
                  <div className="space-y-4">
                    {[
                      { sector: 'Renewable Energy', score: 8.4, trend: '+0.7', icon: '⚡' },
                      { sector: 'Agriculture', score: 7.8, trend: '+0.3', icon: '🌾' },
                      { sector: 'Infrastructure', score: 7.2, trend: '+0.5', icon: '🏗️' },
                      { sector: 'Technology', score: 8.9, trend: '+1.2', icon: '💻' },
                      { sector: 'Healthcare', score: 6.8, trend: '+0.2', icon: '🏥' }
                    ].map((item) => (
                      <div key={item.sector} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <span className="text-xl mr-3">{item.icon}</span>
                          <div>
                            <div className="font-medium text-gray-800">{item.sector}</div>
                            <div className="text-sm text-gray-600">Investment Climate Score</div>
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

          {/* Other views content would go here... */}
          {activeView !== 'dashboard' && activeView !== 'projects' && activeView !== 'analytics' && (
            <div className="p-6">
              <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <FileText size={48} className="mx-auto" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {views.find(v => v.id === activeView)?.name || 'Page'}
                </h3>
                <p className="text-gray-600">This section is under development.</p>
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
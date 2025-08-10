import React, { useState, useEffect } from 'react';
import { ProductionCard, CardHeader, CardContent, MetricCard, StatusCard } from '@/components/ui/ProductionCard';
import { ProductionButton } from '@/components/ui/ProductionButton';
import { useQuery } from '@tanstack/react-query';
import { 
  Database, 
  BarChart3, 
  TrendingUp, 
  Globe, 
  Brain,
  Zap,
  RefreshCw,
  Download,
  Filter,
  Search,
  Eye,
  Settings,
  ChevronRight,
  ExternalLink,
  Play,
  Pause,
  Target,
  Activity,
  AlertTriangle,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Shield,
  PieChart,
  FileText
} from 'lucide-react';

import AfroRiskRating from './AfroRiskRating';

interface DataSource {
  name: string;
  status: 'LIVE' | 'SIMULATED' | 'ERROR';
  lastUpdated: string;
  confidence: number;
}

export default function AdvancedAnalytics() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000);
  const [filters, setFilters] = useState({
    stage: '',
    ticketSize: '',
    expectedIRR: '',
    currency: '',
    tenor: ''
  });
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [savedScreens, setSavedScreens] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  // Advanced research data queries
  const { data: imfData, isLoading: isLoadingIMF, refetch: refetchIMF } = useQuery({
    queryKey: ["/api/research/imf-data"],
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  const { data: worldBankData, isLoading: isLoadingWB, refetch: refetchWB } = useQuery({
    queryKey: ["/api/research/worldbank-data"],
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  const { data: afdbData, isLoading: isLoadingAfDB, refetch: refetchAfDB } = useQuery({
    queryKey: ["/api/research/afdb-data"],
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  const { data: unData, isLoading: isLoadingUN, refetch: refetchUN } = useQuery({
    queryKey: ["/api/research/un-data"],
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  const { data: marketIntelligence, isLoading: isLoadingIntelligence, refetch: refetchIntelligence } = useQuery({
    queryKey: ["/api/research/market-intelligence"],
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  const { data: countryAnalysis, refetch: refetchCountryAnalysis } = useQuery({
    queryKey: ["/api/research/country-analysis", selectedCountry],
    enabled: !!selectedCountry,
  });

  const { data: sectorAnalysis, refetch: refetchSectorAnalysis } = useQuery({
    queryKey: ["/api/research/sector-deep-dive", selectedSector],
    enabled: !!selectedSector,
  });

  const { data: esgAnalysis, isLoading: isLoadingESG, refetch: refetchESG } = useQuery({
    queryKey: ["/api/research/esg-analysis"],
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  // AfroRisk Rating query
  const { data: afroRiskRating, isLoading: isLoadingRating, refetch: refetchRating } = useQuery({
    queryKey: ["/api/research/afrorisk-rating", selectedCountry || 'nigeria', selectedSector || 'energy'],
    enabled: !!(selectedCountry && selectedSector),
    refetchInterval: autoRefresh ? refreshInterval * 2 : false, // Less frequent updates for ratings
  });

  const isLoading = isLoadingIMF || isLoadingWB || isLoadingAfDB || isLoadingUN || isLoadingIntelligence || isLoadingESG;

  const refreshAllData = async () => {
    await Promise.all([
      refetchIMF(),
      refetchWB(),
      refetchAfDB(),
      refetchUN(),
      refetchIntelligence(),
      refetchESG()
    ]);
  };

  const dataSources: DataSource[] = [
    {
      name: 'IMF World Economic Outlook',
      status: (imfData as any)?.dataStatus === 'LIVE' ? 'LIVE' : 'SIMULATED',
      lastUpdated: (imfData as any)?.lastUpdated || new Date().toISOString(),
      confidence: 94.2
    },
    {
      name: 'World Bank Open Data',
      status: (worldBankData as any)?.dataStatus === 'LIVE' ? 'LIVE' : 'SIMULATED',
      lastUpdated: (worldBankData as any)?.lastUpdated || new Date().toISOString(),
      confidence: 91.8
    },
    {
      name: 'African Development Bank',
      status: (afdbData as any)?.dataStatus === 'LIVE' ? 'LIVE' : 'SIMULATED',
      lastUpdated: (afdbData as any)?.lastUpdated || new Date().toISOString(),
      confidence: 87.6
    },
    {
      name: 'UN Statistics Division',
      status: (unData as any)?.dataStatus === 'LIVE' ? 'LIVE' : 'SIMULATED',
      lastUpdated: (unData as any)?.lastUpdated || new Date().toISOString(),
      confidence: 89.3
    }
  ];

  const tabs = [
    { id: 'overview', label: 'Country/Sector Snapshot', icon: Globe },
    { id: 'afrorisk-rating', label: 'AfroRisk Rating', icon: Shield },
    { id: 'screener', label: 'Project Screener', icon: Search },
    { id: 'risk-readiness', label: 'Risk & Readiness', icon: Shield },
    { id: 'policy-tracker', label: 'Policy Tracker', icon: AlertTriangle },
    { id: 'fx-hedging', label: 'FX & Hedging', icon: TrendingUp },
    { id: 'benchmarks', label: 'Benchmarks & Indices', icon: BarChart3 },
    { id: 'impact-esg', label: 'Impact & ESG', icon: Target },
    { id: 'data-room', label: 'Data Room Lite', icon: FileText },
    { id: 'analytics-studio', label: 'Analytics Studio', icon: Brain }
  ];

  const renderDataSourceStatus = () => (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Database className="w-5 h-5" />
          Live Data Sources
        </h2>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
              autoRefresh 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {autoRefresh ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {autoRefresh ? 'Auto-Refresh ON' : 'Auto-Refresh OFF'}
          </button>
          <button
            onClick={refreshAllData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh All
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {dataSources.map((source, index) => (
          <div key={index} className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-sm text-gray-700">{source.name}</h3>
              <span className={`px-2 py-1 text-xs rounded-full ${
                source.status === 'LIVE' 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-yellow-100 text-yellow-700'
              }`}>
                {source.status}
              </span>
            </div>
            <div className="text-xs text-gray-500 mb-2">
              Updated: {new Date(source.lastUpdated).toLocaleTimeString()}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${source.confidence}%` }}
                />
              </div>
              <span className="text-xs text-gray-600">{source.confidence}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCountrySectorSnapshot = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Key Insights Panel */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            Country × Sector Risk Matrix
          </h3>
          
          {/* Heatmap Matrix */}
          <div className="mb-6">
            <div className="grid grid-cols-6 gap-2 text-xs">
              <div></div>
              {['Infrastructure', 'Energy', 'Agriculture', 'FinTech', 'Healthcare'].map(sector => (
                <div key={sector} className="p-2 text-center font-medium text-gray-600">{sector}</div>
              ))}
              {['Nigeria', 'Kenya', 'Ghana', 'Rwanda', 'Ethiopia'].map(country => (
                <React.Fragment key={country}>
                  <div className="p-2 text-right font-medium text-gray-600">{country}</div>
                  {['A', 'B+', 'B', 'A-', 'B+'].map((grade, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedCountry(country.toLowerCase().slice(0, 3));
                        setSelectedSector(['infrastructure', 'energy', 'agriculture', 'fintech', 'healthcare'][idx]);
                        setSelectedTab('screener');
                      }}
                      className={`p-3 rounded-lg border-2 text-center font-bold transition-colors ${
                        grade.startsWith('A') ? 'bg-green-100 border-green-300 text-green-800 hover:bg-green-200' :
                        grade.startsWith('B+') ? 'bg-blue-100 border-blue-300 text-blue-800 hover:bg-blue-200' :
                        'bg-yellow-100 border-yellow-300 text-yellow-800 hover:bg-yellow-200'
                      }`}
                    >
                      <div className="text-lg">{grade}</div>
                      <div className="text-xs mt-1">{12 + idx * 2}%-{16 + idx * 2}%</div>
                      <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
                        <div className="bg-blue-500 h-1 rounded-full" style={{ width: `${70 + idx * 5}%` }} />
                      </div>
                    </button>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
          
          {(marketIntelligence as any)?.analysis && (
            <div className="space-y-4">
              <button 
                onClick={() => setSelectedTab('macroeconomic')}
                className="w-full p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-left"
              >
                <h4 className="font-semibold text-blue-800 mb-2 flex items-center justify-between">
                  Macroeconomic Outlook
                  <ChevronRight className="w-4 h-4" />
                </h4>
                <p className="text-sm text-blue-700">
                  Growth outlook: {(marketIntelligence as any).analysis.macroeconomic?.growthOutlook} | 
                  Inflation trend: {(marketIntelligence as any).analysis.macroeconomic?.inflationTrend}
                </p>
              </button>
              
              <button 
                onClick={() => setSelectedTab('sector')}
                className="w-full p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-left"
              >
                <h4 className="font-semibold text-green-800 mb-2 flex items-center justify-between">
                  Investment Climate
                  <ChevronRight className="w-4 h-4" />
                </h4>
                <p className="text-sm text-green-700">
                  Opportunity Score: {(marketIntelligence as any).analysis.investment?.opportunityScore}/100 | 
                  Risk-Adjusted Return: {(marketIntelligence as any).analysis.investment?.riskAdjustedReturn}%
                </p>
              </button>
              
              <button 
                onClick={() => setSelectedTab('esg')}
                className="w-full p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-left"
              >
                <h4 className="font-semibold text-purple-800 mb-2 flex items-center justify-between">
                  ESG Assessment
                  <ChevronRight className="w-4 h-4" />
                </h4>
                <p className="text-sm text-purple-700">
                  ESG Score: {(marketIntelligence as any).analysis.sustainability?.esgScore}/100 | 
                  Impact Potential: {(marketIntelligence as any).analysis.sustainability?.impactPotential}
                </p>
              </button>
            </div>
          )}
        </div>

        {/* Real-time Metrics */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-600" />
            Live Metrics
            <button
              onClick={refreshAllData}
              className="ml-auto p-1 rounded hover:bg-gray-100 transition-colors"
              title="Refresh metrics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </h3>
          
          <div className="space-y-4">
            {(imfData as any)?.regional?.subSaharanAfrica && (
              <>
                <button 
                  onClick={() => setSelectedTab('forecast')}
                  className="w-full flex items-center justify-between p-2 rounded hover:bg-gray-50 transition-colors"
                >
                  <span className="text-sm text-gray-600">GDP Growth</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-green-600">
                      {(imfData as any).regional.subSaharanAfrica.gdpGrowth?.value}%
                    </span>
                    <TrendingUp className="w-3 h-3 text-green-500" />
                  </div>
                </button>
                <button 
                  onClick={() => setSelectedTab('forecast')}
                  className="w-full flex items-center justify-between p-2 rounded hover:bg-gray-50 transition-colors"
                >
                  <span className="text-sm text-gray-600">Inflation</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-orange-600">
                      {(imfData as any).regional.subSaharanAfrica.inflation?.value}%
                    </span>
                    <TrendingUp className="w-3 h-3 text-orange-500" />
                  </div>
                </button>
                <button 
                  onClick={() => setSelectedTab('forecast')}
                  className="w-full flex items-center justify-between p-2 rounded hover:bg-gray-50 transition-colors"
                >
                  <span className="text-sm text-gray-600">Oil Price</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-blue-600">
                      ${(imfData as any).regional.subSaharanAfrica.commodityPrices?.oil?.value}
                    </span>
                    <BarChart3 className="w-3 h-3 text-blue-500" />
                  </div>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Investment Recommendations */}
      {(marketIntelligence as any)?.recommendations && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-600" />
            AI Investment Recommendations
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(marketIntelligence as any).recommendations.map((rec: any, index: number) => (
              <button
                key={index}
                onClick={() => {
                  setSelectedSector(rec.sector.toLowerCase().replace(/\s+/g, '-'));
                  setSelectedTab('sector');
                }}
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-800">{rec.sector}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    rec.recommendation === 'OVERWEIGHT' 
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {rec.recommendation}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  Confidence: {rec.confidence}%
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  Horizon: {rec.timeHorizon}
                </div>
                <p className="text-xs text-gray-500">{rec.rationale}</p>
                <div className="mt-2 flex items-center justify-end">
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderProjectScreener = () => (
    <div className="space-y-6">
      {/* Filters Panel */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-blue-600" />
          Project Screener & Filters
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-4">
          <select 
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Countries</option>
            <option value="nga">Nigeria</option>
            <option value="ken">Kenya</option>
            <option value="gha">Ghana</option>
            <option value="rwa">Rwanda</option>
          </select>
          
          <select 
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Sectors</option>
            <option value="infrastructure">Infrastructure</option>
            <option value="energy">Renewable Energy</option>
            <option value="agriculture">Agriculture</option>
            <option value="fintech">FinTech</option>
          </select>
          
          <select 
            value={filters.stage}
            onChange={(e) => setFilters({...filters, stage: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Stages</option>
            <option value="development">Development</option>
            <option value="ready">Investment Ready</option>
            <option value="operational">Operational</option>
          </select>
          
          <select 
            value={filters.ticketSize}
            onChange={(e) => setFilters({...filters, ticketSize: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Ticket Size</option>
            <option value="small">$1-5M</option>
            <option value="medium">$5-25M</option>
            <option value="large">$25M+</option>
          </select>
          
          <select 
            value={filters.expectedIRR}
            onChange={(e) => setFilters({...filters, expectedIRR: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Expected IRR</option>
            <option value="conservative">8-12%</option>
            <option value="moderate">12-18%</option>
            <option value="aggressive">18%+</option>
          </select>
          
          <button
            onClick={() => {
              setFilters({ stage: '', ticketSize: '', expectedIRR: '', currency: '', tenor: '' });
              setSelectedCountry('');
              setSelectedSector('');
            }}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Clear All
          </button>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>Quick Flags:</span>
          <div className="flex gap-2">
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">✓ Data-Vetted</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">✓ Blended-Finance Fit</span>
            <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full">✓ Currency Hedge Available</span>
            <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full">✓ Permits In-Hand</span>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {[
          {
            id: '1', name: 'Lagos Solar Farm', sponsor: 'GreenTech Nigeria', country: 'Nigeria', 
            sector: 'Renewable Energy', stage: 'Investment Ready', size: '$15M', irr: '16.2%',
            flags: ['Data-Vetted', 'Permits In-Hand'], rating: 'A-', confidence: 87
          },
          {
            id: '2', name: 'Nairobi Cold Chain', sponsor: 'Kenya Logistics Co', country: 'Kenya', 
            sector: 'Infrastructure', stage: 'Development', size: '$8M', irr: '14.8%',
            flags: ['Blended-Finance Fit'], rating: 'B+', confidence: 72
          },
          {
            id: '3', name: 'Accra FinTech Hub', sponsor: 'Ghana Digital', country: 'Ghana', 
            sector: 'Technology', stage: 'Operational', size: '$3M', irr: '22.1%',
            flags: ['Data-Vetted', 'Currency Hedge Available'], rating: 'A', confidence: 94
          }
        ].map((project) => (
          <div key={project.id} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:border-blue-300 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-bold text-lg text-gray-800">{project.name}</h4>
                <p className="text-sm text-gray-600">{project.sponsor}</p>
              </div>
              <div className="text-right">
                <div className={`text-lg font-bold px-2 py-1 rounded ${
                  project.rating.startsWith('A') ? 'bg-green-100 text-green-700' :
                  project.rating.startsWith('B') ? 'bg-blue-100 text-blue-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {project.rating}
                </div>
                <div className="text-xs text-gray-500 mt-1">{project.confidence}% conf.</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs text-gray-500">Country</div>
                <div className="font-medium">{project.country}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Sector</div>
                <div className="font-medium">{project.sector}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Size</div>
                <div className="font-medium">{project.size}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Expected IRR</div>
                <div className="font-medium text-green-600">{project.irr}</div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-1 mb-4">
              {project.flags.map((flag, idx) => (
                <span key={idx} className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                  ✓ {flag}
                </span>
              ))}
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (selectedProjects.includes(project.id)) {
                    setSelectedProjects(selectedProjects.filter(id => id !== project.id));
                  } else {
                    setSelectedProjects([...selectedProjects, project.id]);
                  }
                }}
                className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                  selectedProjects.includes(project.id)
                    ? 'bg-blue-600 text-white'
                    : 'border border-blue-600 text-blue-600 hover:bg-blue-50'
                }`}
              >
                {selectedProjects.includes(project.id) ? 'Selected' : 'Select'}
              </button>
              <button
                onClick={() => setSelectedTab('risk-readiness')}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Details
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Action Bar */}
      {selectedProjects.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-blue-800 font-medium">
              {selectedProjects.length} projects selected
            </span>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Compare Projects
              </button>
              <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                Export to Excel
              </button>
              <button 
                onClick={() => setSelectedTab('risk-readiness')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Due Diligence Queue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderRiskReadinessDashboard = () => (
    <div className="space-y-6">
      {/* Risk Assessment Matrix */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-red-600" />
          Comprehensive Risk Assessment
        </h3>
        
        {marketIntelligence && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800">Risk Matrix</h4>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries((marketIntelligence as any).riskAssessment || {}).map(([riskType, data]: [string, any]) => (
                  <div key={riskType} className={`p-4 rounded-lg border-l-4 ${
                    data.score > 80 ? 'border-red-500 bg-red-50' :
                    data.score > 60 ? 'border-yellow-500 bg-yellow-50' :
                    'border-green-500 bg-green-50'
                  }`}>
                    <div className="text-sm font-medium text-gray-700 capitalize mb-1">
                      {riskType.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-2xl font-bold mb-1">{data.score}</div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      data.trend === 'improving' ? 'bg-green-100 text-green-700' :
                      data.trend === 'stable' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {data.trend}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Volatility: {data.volatility}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-800">Due Diligence Checklist</h4>
              <div className="space-y-3">
                {[
                  { item: 'Regulatory Environment', status: 'complete', score: 85 },
                  { item: 'Currency Stability', status: 'warning', score: 67 },
                  { item: 'Political Risk', status: 'complete', score: 78 },
                  { item: 'Market Liquidity', status: 'review', score: 52 },
                  { item: 'Operational Infrastructure', status: 'complete', score: 71 },
                  { item: 'ESG Compliance', status: 'complete', score: 89 }
                ].map((check, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">{check.item}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-600">{check.score}%</span>
                      <span className={`w-3 h-3 rounded-full ${
                        check.status === 'complete' ? 'bg-green-500' :
                        check.status === 'warning' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Regulatory & Compliance */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          Regulatory & Compliance Framework
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-3">Investment Regulations</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Foreign Ownership Limits: Compliant
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Capital Controls: Minimal
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                Repatriation Rules: Under Review
              </li>
            </ul>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-3">Tax Efficiency</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Double Taxation Treaties: Active
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Withholding Tax: Optimized
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Investment Incentives: Available
              </li>
            </ul>
          </div>
          
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-semibold text-purple-800 mb-3">Operational Requirements</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Local Presence: Optional
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                Reporting Standards: IFRS Compatible
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Banking Infrastructure: Established
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPortfolioAnalytics = () => (
    <div className="space-y-6">
      {/* Portfolio Allocation Dashboard */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-green-600" />
          Strategic Asset Allocation
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Recommended Allocation</h4>
            <div className="space-y-3">
              {[
                { sector: 'Infrastructure', allocation: 35, expected: '12-15%', risk: 'Medium' },
                { sector: 'Financial Services', allocation: 25, expected: '15-18%', risk: 'Medium-High' },
                { sector: 'Renewable Energy', allocation: 20, expected: '18-22%', risk: 'Medium-High' },
                { sector: 'Agriculture Tech', allocation: 15, expected: '14-17%', risk: 'Medium' },
                { sector: 'Healthcare', allocation: 5, expected: '10-13%', risk: 'Low-Medium' }
              ].map((item, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{item.sector}</span>
                    <span className="text-sm text-gray-600">{item.allocation}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${item.allocation}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Expected: {item.expected}</span>
                    <span className={`px-2 py-1 rounded ${
                      item.risk === 'Low-Medium' ? 'bg-green-100 text-green-700' :
                      item.risk === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {item.risk}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Risk-Return Profile</h4>
            <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
              <div className="text-center mb-4">
                <div className="text-3xl font-bold text-blue-600">14.8%</div>
                <div className="text-sm text-gray-600">Expected Portfolio Return</div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-lg font-semibold text-green-600">0.89</div>
                  <div className="text-xs text-gray-600">Sharpe Ratio</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-orange-600">16.7%</div>
                  <div className="text-xs text-gray-600">Portfolio Volatility</div>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <h5 className="font-medium text-gray-700">Correlation Analysis</h5>
              {[
                { pair: 'Infrastructure vs Energy', correlation: 0.23, status: 'Low' },
                { pair: 'FinTech vs Agriculture', correlation: 0.15, status: 'Low' },
                { pair: 'Healthcare vs Infrastructure', correlation: 0.31, status: 'Low-Medium' }
              ].map((corr, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm">{corr.pair}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{corr.correlation}</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      corr.status === 'Low' ? 'bg-green-100 text-green-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {corr.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Attribution */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          Performance Attribution Analysis
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-3">Asset Allocation Effect</h4>
            <div className="text-2xl font-bold text-blue-600 mb-1">+2.3%</div>
            <p className="text-sm text-gray-600">
              Strategic overweight in infrastructure and renewable energy sectors
            </p>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-3">Security Selection</h4>
            <div className="text-2xl font-bold text-green-600 mb-1">+1.8%</div>
            <p className="text-sm text-gray-600">
              Superior project selection and due diligence process
            </p>
          </div>
          
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-semibold text-purple-800 mb-3">Currency Impact</h4>
            <div className="text-2xl font-bold text-purple-600 mb-1">-0.7%</div>
            <p className="text-sm text-gray-600">
              FX headwinds partially offset by hedging strategies
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPolicyTracker = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Policy & Regulatory Tracker
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Timeline */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Recent Policy Events</h4>
            <div className="space-y-3">
              {[
                {
                  date: '2025-01-08',
                  country: 'Nigeria',
                  event: 'New FiT Regulation',
                  impact: 'Tariff +8%',
                  tag: 'tariff',
                  status: 'active'
                },
                {
                  date: '2025-01-05',
                  country: 'Kenya',
                  event: 'FX Repatriation Rules',
                  impact: 'Moderate Impact',
                  tag: 'fx',
                  status: 'pending'
                },
                {
                  date: '2024-12-28',
                  country: 'Ghana',
                  event: 'Land Acquisition Reform',
                  impact: 'Process Streamlined',
                  tag: 'land',
                  status: 'active'
                }
              ].map((item, idx) => (
                <div key={idx} className="p-4 border-l-4 border-orange-400 bg-orange-50 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-medium text-gray-800">{item.event}</div>
                      <div className="text-sm text-gray-600">{item.country} • {item.date}</div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        item.tag === 'tariff' ? 'bg-green-100 text-green-700' :
                        item.tag === 'fx' ? 'bg-blue-100 text-blue-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {item.tag}
                      </span>
                      <div className="text-sm font-medium text-orange-600 mt-1">{item.impact}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Policy Stability Index */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Policy Stability Index</h4>
            {[
              { country: 'Rwanda', score: 89, trend: 'stable', outlook: 'Positive' },
              { country: 'Kenya', score: 76, trend: 'improving', outlook: 'Stable' },
              { country: 'Ghana', score: 71, trend: 'volatile', outlook: 'Watch' },
              { country: 'Nigeria', score: 68, trend: 'declining', outlook: 'Caution' }
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-800">{item.country}</span>
                  <span className="text-2xl font-bold text-blue-600">{item.score}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    item.trend === 'stable' || item.trend === 'improving' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {item.trend}
                  </span>
                  <span className="text-sm text-gray-600">{item.outlook}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Alert Subscriptions */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-3">Active Alert Subscriptions</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-white rounded border">
              <div className="text-sm font-medium">Kenya FiT Changes &gt; 5%</div>
              <div className="text-xs text-gray-600">Last triggered: Never</div>
            </div>
            <div className="p-3 bg-white rounded border">
              <div className="text-sm font-medium">Nigeria PPP Decrees</div>
              <div className="text-xs text-gray-600">Last triggered: 3 days ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFXHedgingWorkbench = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          FX & Hedging Workbench
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* FX Rates */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Live FX Rates & Volatility</h4>
            {[
              { pair: 'USD/NGN', spot: '1,547.50', change: '+2.3%', vol: '18.4%' },
              { pair: 'USD/KES', spot: '128.75', change: '-0.8%', vol: '12.1%' },
              { pair: 'USD/GHS', spot: '15.23', change: '+1.2%', vol: '15.8%' },
              { pair: 'USD/RWF', spot: '1,385.00', change: '+0.1%', vol: '8.2%' }
            ].map((fx, idx) => (
              <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-lg">{fx.pair}</span>
                  <span className="text-lg font-medium">{fx.spot}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className={`font-medium ${
                    fx.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                  }`}>
                    24h: {fx.change}
                  </span>
                  <span className="text-gray-600">Vol: {fx.vol}</span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Hedge Calculator */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Hedge Cost Calculator</h4>
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notional Amount (USD)
                  </label>
                  <input
                    type="text"
                    defaultValue="10,000,000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tenor (Years)
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>1 Year</option>
                    <option>3 Years</option>
                    <option>5 Years</option>
                    <option>7 Years</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Instrument
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>Forward Contract</option>
                    <option>NDF</option>
                    <option>Currency Option</option>
                    <option>Collar</option>
                  </select>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-white rounded border">
                <div className="text-sm text-gray-600">Estimated Hedge Cost</div>
                <div className="text-2xl font-bold text-green-600">2.8%</div>
                <div className="text-xs text-gray-500">of notional per annum</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Scenario Analysis */}
        <div className="mt-6">
          <h4 className="font-semibold text-gray-800 mb-4">Scenario Analysis</h4>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              { scenario: 'Base Case', fxMove: '0%', dscr: '1.35', irr: '15.2%' },
              { scenario: 'FX +20%', fxMove: '+20%', dscr: '1.08', irr: '11.8%' },
              { scenario: 'Hedged', fxMove: 'Protected', dscr: '1.28', irr: '13.9%' }
            ].map((item, idx) => (
              <div key={idx} className={`p-4 rounded-lg ${
                idx === 2 ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
              }`}>
                <div className="font-medium text-gray-800 mb-2">{item.scenario}</div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>FX Impact:</span>
                    <span className="font-medium">{item.fxMove}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>DSCR:</span>
                    <span className="font-medium">{item.dscr}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IRR:</span>
                    <span className="font-medium text-blue-600">{item.irr}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderBenchmarksIndices = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-purple-600" />
          Sector Benchmarks & Indices
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sector Scorecards */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Utility-Scale Solar</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-800">CapEx/MW</div>
                <div className="text-lg font-bold text-blue-600">$1.2-1.8M</div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-sm text-green-800">Capacity Factor</div>
                <div className="text-lg font-bold text-green-600">22-28%</div>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <div className="text-sm text-orange-800">Tariff Range</div>
                <div className="text-lg font-bold text-orange-600">$0.08-0.12</div>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <div className="text-sm text-purple-800">Build Time</div>
                <div className="text-lg font-bold text-purple-600">12-18 mo</div>
              </div>
            </div>
          </div>
          
          {/* Country Comparables */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Country Performance Indices</h4>
            <div className="space-y-3">
              {[
                { country: 'Rwanda', ease: 85, logistics: 78, grid: 95 },
                { country: 'Kenya', ease: 73, logistics: 82, grid: 71 },
                { country: 'Ghana', ease: 68, logistics: 75, grid: 64 },
                { country: 'Nigeria', ease: 62, logistics: 67, grid: 58 }
              ].map((item, idx) => (
                <div key={idx} className="p-3 border border-gray-200 rounded-lg">
                  <div className="font-medium text-gray-800 mb-2">{item.country}</div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="text-gray-600">Ease of Business</div>
                      <div className="font-bold text-blue-600">{item.ease}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-600">Logistics Perf.</div>
                      <div className="font-bold text-green-600">{item.logistics}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-600">Grid Reliability</div>
                      <div className="font-bold text-purple-600">{item.grid}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderImpactESG = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-green-600" />
          Impact & ESG Metrics
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SDG Alignment */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">SDG Impact Forecast</h4>
            <div className="space-y-3">
              {[
                { sdg: 'SDG 7: Clean Energy', target: '50 MW', actual: '42 MW', progress: 84 },
                { sdg: 'SDG 8: Jobs Created', target: '1,200 FTE', actual: '950 FTE', progress: 79 },
                { sdg: 'SDG 13: GHG Avoided', target: '85k tCO2', actual: '71k tCO2', progress: 84 },
                { sdg: 'SDG 6: Water Efficiency', target: '30% reduction', actual: '28% reduction', progress: 93 }
              ].map((item, idx) => (
                <div key={idx} className="p-4 bg-green-50 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-medium text-gray-800">{item.sdg}</div>
                      <div className="text-sm text-gray-600">Target: {item.target}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">{item.progress}%</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-600 mt-1">Actual: {item.actual}</div>
                </div>
              ))}
            </div>
          </div>
          
          {/* ESG Assurance Levels */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">ESG Assurance & Compliance</h4>
            <div className="space-y-3">
              {[
                { metric: 'Environmental Assessment', level: 'Audited', score: 92 },
                { metric: 'Community Consultation', level: 'Reviewed', score: 87 },
                { metric: 'Labor Standards', level: 'Self-Reported', score: 78 },
                { metric: 'Biodiversity Screen', level: 'Audited', score: 95 }
              ].map((item, idx) => (
                <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-800">{item.metric}</span>
                    <span className="text-lg font-bold text-blue-600">{item.score}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    item.level === 'Audited' ? 'bg-green-100 text-green-700' :
                    item.level === 'Reviewed' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {item.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDataRoom = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          Data Room Lite & Readiness Checklist
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Readiness Checklist */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Investment Readiness Checklist</h4>
            <div className="space-y-2">
              {[
                { item: 'Financial Model', status: 'complete', updated: '2025-01-08' },
                { item: 'Environmental Permits', status: 'complete', updated: '2024-12-20' },
                { item: 'Land Title/Lease', status: 'complete', updated: '2024-11-15' },
                { item: 'Offtake Agreement', status: 'in-progress', updated: '2024-12-10' },
                { item: 'Grid Interconnection', status: 'pending', updated: '2024-10-22' },
                { item: 'E&S Assessment', status: 'complete', updated: '2024-11-30' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      item.status === 'complete' ? 'bg-green-500' :
                      item.status === 'in-progress' ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`} />
                    <span className="font-medium text-gray-800">{item.item}</span>
                  </div>
                  <div className="text-sm text-gray-600">{item.updated}</div>
                </div>
              ))}
            </div>
            
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-800 mb-1">Overall Readiness Score</div>
              <div className="text-2xl font-bold text-blue-600">83%</div>
              <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '83%' }} />
              </div>
            </div>
          </div>
          
          {/* Data Gaps */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Outstanding Data Gaps</h4>
            <div className="space-y-3">
              {[
                { 
                  gap: 'Updated Construction Timeline', 
                  priority: 'High', 
                  assigned: 'Lagos Engineering', 
                  due: '2025-01-15',
                  sla: 'Overdue'
                },
                { 
                  gap: 'Final PPA Terms', 
                  priority: 'Critical', 
                  assigned: 'Energy Law Firm', 
                  due: '2025-01-20',
                  sla: 'On Track'
                },
                { 
                  gap: 'Insurance Quotes', 
                  priority: 'Medium', 
                  assigned: 'Risk Advisors', 
                  due: '2025-01-25',
                  sla: 'On Track'
                }
              ].map((item, idx) => (
                <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-medium text-gray-800">{item.gap}</div>
                      <div className="text-sm text-gray-600">{item.assigned}</div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        item.priority === 'Critical' ? 'bg-red-100 text-red-700' :
                        item.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {item.priority}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Due: {item.due}</span>
                    <span className={`font-medium ${
                      item.sla === 'Overdue' ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {item.sla}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              Upload Documents
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnalyticsStudio = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          Analytics Studio (Power Users)
        </h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Query Builder */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Custom Query Builder</h4>
            <div className="p-4 bg-gray-50 rounded-lg">
              <textarea
                className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                placeholder="SELECT projects WHERE country = 'kenya' AND sector = 'renewable-energy' AND dscr > 1.2 AND fx_hedged = false"
                defaultValue="SELECT projects WHERE country = 'kenya' AND sector = 'renewable-energy' AND dscr > 1.2"
              />
              <div className="flex gap-2 mt-3">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Run Query
                </button>
                <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                  Save Query
                </button>
              </div>
            </div>
            
            {/* Saved Queries */}
            <div>
              <h5 className="font-medium text-gray-700 mb-2">Saved Queries</h5>
              <div className="space-y-2">
                {[
                  'High-DSCR Solar Projects',
                  'EAC Infrastructure Pipeline',
                  'Blended Finance Candidates'
                ].map((query, idx) => (
                  <button
                    key={idx}
                    className="w-full text-left p-2 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                  >
                    {query}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          {/* Cohort Analysis */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-800">Cohort Analysis</h4>
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-800 mb-3">Selected Projects vs Regional Medians</div>
              <div className="space-y-3">
                {[
                  { metric: 'Expected IRR', selected: '15.8%', median: '12.4%', performance: '+27%' },
                  { metric: 'DSCR', selected: '1.32', median: '1.18', performance: '+12%' },
                  { metric: 'Build Time', selected: '14 mo', median: '18 mo', performance: '-22%' },
                  { metric: 'CapEx/MW', selected: '$1.4M', median: '$1.6M', performance: '-13%' }
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">{item.metric}</span>
                    <div className="text-right">
                      <div className="text-sm">
                        <span className="font-medium text-blue-600">{item.selected}</span>
                        <span className="text-gray-500 ml-2">vs {item.median}</span>
                      </div>
                      <div className={`text-xs font-medium ${
                        item.performance.startsWith('+') ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {item.performance}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* API Access */}
            <div className="p-4 bg-purple-50 rounded-lg">
              <h5 className="font-medium text-purple-800 mb-2">API Access</h5>
              <div className="text-sm space-y-2">
                <div>
                  <span className="text-gray-600">Endpoint:</span>
                  <code className="ml-2 px-2 py-1 bg-white rounded text-xs">api.afrorisk.com/v1/</code>
                </div>
                <div>
                  <span className="text-gray-600">Rate Limit:</span>
                  <span className="ml-2 text-purple-700">1000 req/hour</span>
                </div>
                <button className="w-full mt-2 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors">
                  Generate API Key
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCountryAnalysis = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            Country Risk Assessment & Investment Grade Analysis
          </h3>
          <div className="flex items-center gap-3">
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-blue-400 transition-colors"
            >
              <option value="">Select Country</option>
              <option value="nga">Nigeria 🇳🇬</option>
              <option value="ken">Kenya 🇰🇪</option>
              <option value="gha">Ghana 🇬🇭</option>
              <option value="rwa">Rwanda 🇷🇼</option>
            </select>
            {selectedCountry && (
              <button
                onClick={() => {
                  refetchCountryAnalysis();
                }}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Refresh country data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {!selectedCountry && (
          <div className="text-center py-12">
            <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-600 mb-2">Select a Country</h4>
            <p className="text-gray-500">Choose a country from the dropdown to view detailed analysis</p>
          </div>
        )}

        {countryAnalysis && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 bg-blue-50 rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Macroeconomic Indicators
              </h4>
              {(countryAnalysis as any).macroeconomic && (
                <div className="space-y-3">
                  <button 
                    onClick={() => setSelectedTab('forecast')}
                    className="w-full flex justify-between p-3 bg-white rounded hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-gray-700">GDP Growth:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-green-600">{(countryAnalysis as any).macroeconomic.gdpGrowth?.value}%</span>
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    </div>
                  </button>
                  <button 
                    onClick={() => setSelectedTab('forecast')}
                    className="w-full flex justify-between p-3 bg-white rounded hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-gray-700">Inflation:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-orange-600">{(countryAnalysis as any).macroeconomic.inflation?.value}%</span>
                      <Activity className="w-4 h-4 text-orange-500" />
                    </div>
                  </button>
                  <button 
                    onClick={() => setSelectedTab('forecast')}
                    className="w-full flex justify-between p-3 bg-white rounded hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-gray-700">Fiscal Balance:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-red-600">{(countryAnalysis as any).macroeconomic.fiscalBalance?.value}%</span>
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    </div>
                  </button>
                </div>
              )}
            </div>

            <div className="p-6 bg-green-50 rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-green-600" />
                Investment Rating
              </h4>
              {(countryAnalysis as any).investmentRecommendation && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-white rounded">
                    <span className="text-gray-700">Rating:</span>
                    <span className="font-bold text-2xl text-blue-600">{(countryAnalysis as any).investmentRecommendation.rating}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded">
                    <span className="text-gray-700">Outlook:</span>
                    <span className={`font-semibold px-3 py-1 rounded-full text-sm ${
                      (countryAnalysis as any).investmentRecommendation.outlook === 'POSITIVE' 
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {(countryAnalysis as any).investmentRecommendation.outlook}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded">
                    <span className="text-gray-700">Confidence:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(countryAnalysis as any).investmentRecommendation.confidence}%` }}
                        />
                      </div>
                      <span className="font-medium text-sm">{(countryAnalysis as any).investmentRecommendation.confidence}%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderESGAnalysis = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-green-600" />
            ESG Research & Impact Analysis
          </h3>
          <div className="flex items-center gap-3">
            <button
              onClick={refetchESG}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              title="Refresh ESG data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                // Export ESG report functionality
                const esgReport = {
                  generated: new Date().toISOString(),
                  data: esgAnalysis
                };
                const blob = new Blob([JSON.stringify(esgReport, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'esg-analysis-report.json';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>

        {esgAnalysis && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <button 
              onClick={() => {
                // Could navigate to detailed environmental analysis
                console.log('Environmental analysis clicked');
              }}
              className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-left group"
            >
              <h4 className="font-semibold text-green-800 mb-3 flex items-center justify-between">
                Environmental
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Climate Risk:</span>
                  <span className={`font-medium px-2 py-1 rounded text-xs ${
                    (esgAnalysis as any).environmental?.climateRisk === 'HIGH' 
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {(esgAnalysis as any).environmental?.climateRisk}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Renewable Transition:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${(esgAnalysis as any).environmental?.renewableTransition}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{(esgAnalysis as any).environmental?.renewableTransition}%</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Carbon Intensity:</span>
                  <span className="font-medium">{(esgAnalysis as any).environmental?.carbonIntensity}</span>
                </div>
              </div>
            </button>

            <button 
              onClick={() => {
                // Could navigate to detailed social analysis
                console.log('Social analysis clicked');
              }}
              className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-left group"
            >
              <h4 className="font-semibold text-blue-800 mb-3 flex items-center justify-between">
                Social
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Poverty Reduction:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(esgAnalysis as any).social?.povertyReduction}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{(esgAnalysis as any).social?.povertyReduction}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Education:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(esgAnalysis as any).social?.education}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{(esgAnalysis as any).social?.education}%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Healthcare:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(esgAnalysis as any).social?.healthcare}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{(esgAnalysis as any).social?.healthcare}%</span>
                  </div>
                </div>
              </div>
            </button>

            <button 
              onClick={() => {
                // Could navigate to detailed governance analysis
                console.log('Governance analysis clicked');
              }}
              className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-left group"
            >
              <h4 className="font-semibold text-purple-800 mb-3 flex items-center justify-between">
                Governance
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Rule of Law:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(esgAnalysis as any).governance?.ruleOfLaw}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{(esgAnalysis as any).governance?.ruleOfLaw}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Transparency:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(esgAnalysis as any).governance?.transparency}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{(esgAnalysis as any).governance?.transparency}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Regulatory Quality:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(esgAnalysis as any).governance?.regulatoryQuality}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{(esgAnalysis as any).governance?.regulatoryQuality}</span>
                  </div>
                </div>
              </div>
            </button>
          </div>
        )}

        {(esgAnalysis as any)?.recommendations && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3">ESG Investment Recommendations</h4>
            <ul className="space-y-2">
              {(esgAnalysis as any).recommendations.map((rec: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );

  if (isLoading && !imfData && !worldBankData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <div className="text-gray-600">Loading advanced analytics...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <Brain className="w-8 h-8 text-blue-600" />
                AfroRisk Solutions - Decision-Grade Analytics Platform
              </h1>
              <p className="text-gray-600 mt-2">
                Turn messy signals into standardized, comparable, decision-grade views with traceable data lineage
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  // Export comprehensive report
                  const reportData = {
                    generated: new Date().toISOString(),
                    platform: 'AfroRisk Solutions - Decision-Grade Analytics',
                    reportType: 'Comprehensive Project & Market Intelligence',
                    dataQuality: 'DECISION_GRADE',
                    methodology: 'Standardized AfroRisk Rating System',
                    selectedProjects: selectedProjects.length,
                    filters: filters,
                    imfData,
                    worldBankData,
                    afdbData,
                    unData,
                    marketIntelligence,
                    esgAnalysis,
                    riskMetrics: (marketIntelligence as any)?.riskAssessment || {},
                    investmentRecommendations: (marketIntelligence as any)?.investmentRecommendations || [],
                    dataLineage: 'All data verified by local partners with confidence scoring',
                    disclaimer: 'Decision-grade analytics for institutional investors, project developers, and governments.'
                  };
                  const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `afrorisk-institutional-report-${new Date().toISOString().split('T')[0]}.json`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export Report
              </button>
              <button 
                onClick={() => {
                  setAutoRefresh(!autoRefresh);
                }}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Settings className="w-4 h-4" />
                Configure
              </button>
            </div>
          </div>
        </div>

        {/* Data Sources Status */}
        {renderDataSourceStatus()}

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-lg p-2">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    selectedTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="min-h-96">
          {selectedTab === 'overview' && renderCountrySectorSnapshot()}
        {selectedTab === 'afrorisk-rating' && <AfroRiskRating selectedCountry={selectedCountry} selectedSector={selectedSector} />}
          {selectedTab === 'screener' && renderProjectScreener()}
          {selectedTab === 'risk-readiness' && renderRiskReadinessDashboard()}
          {selectedTab === 'policy-tracker' && renderPolicyTracker()}
          {selectedTab === 'fx-hedging' && renderFXHedgingWorkbench()}
          {selectedTab === 'benchmarks' && renderBenchmarksIndices()}
          {selectedTab === 'impact-esg' && renderImpactESG()}
          {selectedTab === 'data-room' && renderDataRoom()}
          {selectedTab === 'analytics-studio' && renderAnalyticsStudio()}
          {selectedTab === 'macroeconomic' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Macroeconomic Analysis
                  </h3>
                  <button
                    onClick={refreshAllData}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                
                {imfData && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-800">Regional Overview</h4>
                      {(imfData as any)?.regional?.subSaharanAfrica && (
                        <div className="space-y-3">
                          <div className="p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">GDP Growth</span>
                              <span className="text-lg font-bold text-blue-600">
                                {(imfData as any).regional.subSaharanAfrica.gdpGrowth?.value}%
                              </span>
                            </div>
                            <div className="text-xs text-gray-600 mt-1">
                              Change: {(imfData as any).regional.subSaharanAfrica.gdpGrowth?.change > 0 ? '+' : ''}
                              {(imfData as any).regional.subSaharanAfrica.gdpGrowth?.change}%
                            </div>
                          </div>
                          <div className="p-4 bg-orange-50 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Inflation Rate</span>
                              <span className="text-lg font-bold text-orange-600">
                                {(imfData as any).regional.subSaharanAfrica.inflation?.value}%
                              </span>
                            </div>
                            <div className="text-xs text-gray-600 mt-1">
                              Change: {(imfData as any).regional.subSaharanAfrica.inflation?.change}%
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-800">Country Performance</h4>
                      {(imfData as any)?.countries?.map((country: any, index: number) => (
                        <button
                          key={index}
                          onClick={() => {
                            setSelectedCountry(country.countryCode.toLowerCase());
                            setSelectedTab('country');
                          }}
                          className="w-full p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{country.country}</span>
                            <div className="text-right">
                              <div className="text-sm font-semibold text-green-600">
                                GDP: {country.gdpGrowth?.value}%
                              </div>
                              <div className="text-xs text-gray-500">
                                Inflation: {country.inflation?.value}%
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {selectedTab === 'sector' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    Sector Analysis
                  </h3>
                  <select
                    value={selectedSector}
                    onChange={(e) => setSelectedSector(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Sectors</option>
                    <option value="renewable-energy">Renewable Energy</option>
                    <option value="agriculture">Agriculture</option>
                    <option value="infrastructure">Infrastructure</option>
                    <option value="technology">Technology</option>
                    <option value="healthcare">Healthcare</option>
                  </select>
                </div>
                
                {sectorAnalysis && selectedSector ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-800">Market Overview</h4>
                      <div className="p-4 bg-green-50 rounded-lg">
                        <div className="text-sm text-gray-600">Market Size</div>
                        <div className="text-xl font-bold text-green-600">
                          ${(sectorAnalysis as any).marketSize?.size} {(sectorAnalysis as any).marketSize?.unit}
                        </div>
                        <div className="text-sm text-gray-500">
                          Growth: {(sectorAnalysis as any).marketSize?.growth}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-800">Investment Thesis</h4>
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <div className="text-sm text-blue-800 mb-2">Expected Return</div>
                        <div className="text-lg font-bold text-blue-600">
                          {(sectorAnalysis as any).investmentThesis?.expectedReturn}
                        </div>
                        <div className="text-xs text-gray-600 mt-2">
                          Time Horizon: {(sectorAnalysis as any).investmentThesis?.timeHorizon}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-600 mb-2">Select a Sector</h4>
                    <p className="text-gray-500">Choose a sector from the dropdown to view detailed analysis</p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {selectedTab === 'forecast' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-600" />
                    Predictive Analytics & Forecasting
                  </h3>
                  <button
                    onClick={refreshAllData}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                
                {marketIntelligence && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-3">GDP Growth Forecast</h4>
                      <div className="space-y-2">
                        {Object.entries((marketIntelligence as any).forecasting?.gdpGrowth || {}).map(([year, value]: [string, any]) => 
                          year !== 'confidence' && (
                            <div key={year} className="flex justify-between">
                              <span className="text-sm">{year}:</span>
                              <span className="font-semibold text-blue-600">{value}%</span>
                            </div>
                          )
                        )}
                        <div className="text-xs text-gray-600 mt-2">
                          Confidence: {(marketIntelligence as any).forecasting?.gdpGrowth?.confidence}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <h4 className="font-semibold text-orange-800 mb-3">Inflation Forecast</h4>
                      <div className="space-y-2">
                        {Object.entries((marketIntelligence as any).forecasting?.inflation || {}).map(([year, value]: [string, any]) => 
                          year !== 'confidence' && (
                            <div key={year} className="flex justify-between">
                              <span className="text-sm">{year}:</span>
                              <span className="font-semibold text-orange-600">{value}%</span>
                            </div>
                          )
                        )}
                        <div className="text-xs text-gray-600 mt-2">
                          Confidence: {(marketIntelligence as any).forecasting?.inflation?.confidence}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-semibold text-green-800 mb-3">FDI Flows Forecast</h4>
                      <div className="space-y-2">
                        {Object.entries((marketIntelligence as any).forecasting?.fdiFlows || {}).map(([year, value]: [string, any]) => 
                          year !== 'confidence' && (
                            <div key={year} className="flex justify-between">
                              <span className="text-sm">{year}:</span>
                              <span className="font-semibold text-green-600">${value}B</span>
                            </div>
                          )
                        )}
                        <div className="text-xs text-gray-600 mt-2">
                          Confidence: {(marketIntelligence as any).forecasting?.fdiFlows?.confidence}%
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {marketIntelligence && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold mb-3">Risk Assessment Matrix</h4>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      {Object.entries((marketIntelligence as any).riskAssessment || {}).map(([riskType, data]: [string, any]) => (
                        <div key={riskType} className="text-center p-3 bg-white rounded-lg">
                          <div className="text-xs text-gray-600 capitalize mb-1">
                            {riskType.replace(/([A-Z])/g, ' $1').trim()}
                          </div>
                          <div className="text-lg font-bold text-blue-600">{data.score}</div>
                          <div className={`text-xs px-2 py-1 rounded-full mt-1 ${
                            data.trend === 'improving' ? 'bg-green-100 text-green-700' :
                            data.trend === 'stable' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {data.trend}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
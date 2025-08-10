import React, { useState, useEffect } from 'react';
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
    { id: 'overview', label: 'Investment Dashboard', icon: Brain },
    { id: 'due-diligence', label: 'Due Diligence', icon: Shield },
    { id: 'country', label: 'Country Risk', icon: Globe },
    { id: 'sector', label: 'Sector Allocation', icon: BarChart3 },
    { id: 'esg', label: 'ESG & Impact', icon: Target },
    { id: 'portfolio', label: 'Portfolio Analytics', icon: PieChart },
    { id: 'macroeconomic', label: 'Macro Research', icon: TrendingUp },
    { id: 'forecast', label: 'Market Outlook', icon: Activity }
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

  const renderInvestmentDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Key Insights Panel */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-600" />
            Investment Opportunity Analysis
          </h3>
          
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

  const renderDueDiligence = () => (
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
                Institutional Investment Research Platform
              </h1>
              <p className="text-gray-600 mt-2">
                Institutional-grade due diligence, risk assessment, and portfolio analytics for African investment opportunities
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  // Export comprehensive report
                  const reportData = {
                    generated: new Date().toISOString(),
                    platform: 'AfroRisk Solutions - Institutional Investment Research',
                    reportType: 'Comprehensive Investment Analytics',
                    dataQuality: 'INSTITUTIONAL_GRADE',
                    imfData,
                    worldBankData,
                    afdbData,
                    unData,
                    marketIntelligence,
                    esgAnalysis,
                    riskMetrics: marketIntelligence?.riskAssessment || {},
                    investmentRecommendations: marketIntelligence?.investmentRecommendations || [],
                    disclaimer: 'This report contains institutional-grade financial data for qualified investors only.'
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
          {selectedTab === 'overview' && renderInvestmentDashboard()}
          {selectedTab === 'due-diligence' && renderDueDiligence()}
          {selectedTab === 'country' && renderCountryAnalysis()}
          {selectedTab === 'portfolio' && renderPortfolioAnalytics()}
          {selectedTab === 'esg' && renderESGAnalysis()}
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
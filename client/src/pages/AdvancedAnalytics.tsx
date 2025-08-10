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
  DollarSign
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
    { id: 'overview', label: 'Market Intelligence', icon: Brain },
    { id: 'macroeconomic', label: 'Macroeconomic Analysis', icon: TrendingUp },
    { id: 'country', label: 'Country Deep Dive', icon: Globe },
    { id: 'sector', label: 'Sector Analysis', icon: BarChart3 },
    { id: 'esg', label: 'ESG Research', icon: Target },
    { id: 'forecast', label: 'Predictive Analytics', icon: Activity }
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

  const renderMarketIntelligence = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Key Insights Panel */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-600" />
            AI-Powered Market Intelligence
          </h3>
          
          {(marketIntelligence as any)?.analysis && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Macroeconomic Outlook</h4>
                <p className="text-sm text-blue-700">
                  Growth outlook: {(marketIntelligence as any).analysis.macroeconomic?.growthOutlook} | 
                  Inflation trend: {(marketIntelligence as any).analysis.macroeconomic?.inflationTrend}
                </p>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">Investment Climate</h4>
                <p className="text-sm text-green-700">
                  Opportunity Score: {(marketIntelligence as any).analysis.investment?.opportunityScore}/100 | 
                  Risk-Adjusted Return: {(marketIntelligence as any).analysis.investment?.riskAdjustedReturn}%
                </p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">ESG Assessment</h4>
                <p className="text-sm text-purple-700">
                  ESG Score: {(marketIntelligence as any).analysis.sustainability?.esgScore}/100 | 
                  Impact Potential: {(marketIntelligence as any).analysis.sustainability?.impactPotential}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Real-time Metrics */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-600" />
            Live Metrics
          </h3>
          
          <div className="space-y-4">
            {(imfData as any)?.regional?.subSaharanAfrica && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">GDP Growth</span>
                  <span className="font-semibold text-green-600">
                    {(imfData as any).regional.subSaharanAfrica.gdpGrowth?.value}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Inflation</span>
                  <span className="font-semibold text-orange-600">
                    {(imfData as any).regional.subSaharanAfrica.inflation?.value}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Oil Price</span>
                  <span className="font-semibold text-blue-600">
                    ${(imfData as any).regional.subSaharanAfrica.commodityPrices?.oil?.value}
                  </span>
                </div>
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
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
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
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderCountryAnalysis = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            Country Deep Dive Analysis
          </h3>
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Country</option>
            <option value="nga">Nigeria</option>
            <option value="ken">Kenya</option>
            <option value="gha">Ghana</option>
            <option value="rwa">Rwanda</option>
          </select>
        </div>

        {countryAnalysis && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Macroeconomic Indicators</h4>
              {(countryAnalysis as any).macroeconomic && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">GDP Growth:</span>
                    <span className="font-medium">{(countryAnalysis as any).macroeconomic.gdpGrowth?.value}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Inflation:</span>
                    <span className="font-medium">{(countryAnalysis as any).macroeconomic.inflation?.value}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fiscal Balance:</span>
                    <span className="font-medium">{(countryAnalysis as any).macroeconomic.fiscalBalance?.value}%</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <h4 className="font-semibold mb-3">Investment Rating</h4>
              {(countryAnalysis as any).investmentRecommendation && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rating:</span>
                    <span className="font-bold text-lg">{(countryAnalysis as any).investmentRecommendation.rating}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Outlook:</span>
                    <span className="font-medium">{(countryAnalysis as any).investmentRecommendation.outlook}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Confidence:</span>
                    <span className="font-medium">{(countryAnalysis as any).investmentRecommendation.confidence}%</span>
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
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-green-600" />
          ESG Research & Impact Analysis
        </h3>

        {esgAnalysis && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-3">Environmental</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Climate Risk:</span>
                  <span className="font-medium">{(esgAnalysis as any).environmental?.climateRisk}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Renewable Transition:</span>
                  <span className="font-medium">{(esgAnalysis as any).environmental?.renewableTransition}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Carbon Intensity:</span>
                  <span className="font-medium">{(esgAnalysis as any).environmental?.carbonIntensity}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-3">Social</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Poverty Reduction:</span>
                  <span className="font-medium">{(esgAnalysis as any).social?.povertyReduction}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Education:</span>
                  <span className="font-medium">{(esgAnalysis as any).social?.education}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Healthcare:</span>
                  <span className="font-medium">{(esgAnalysis as any).social?.healthcare}%</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-3">Governance</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Rule of Law:</span>
                  <span className="font-medium">{(esgAnalysis as any).governance?.ruleOfLaw}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Transparency:</span>
                  <span className="font-medium">{(esgAnalysis as any).governance?.transparency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Regulatory Quality:</span>
                  <span className="font-medium">{(esgAnalysis as any).governance?.regulatoryQuality}</span>
                </div>
              </div>
            </div>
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
                Advanced Research Analytics
              </h1>
              <p className="text-gray-600 mt-2">
                AI-powered insights from IMF, World Bank, AfDB, and UN data sources
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <Download className="w-4 h-4" />
                Export Report
              </button>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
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
          {selectedTab === 'overview' && renderMarketIntelligence()}
          {selectedTab === 'country' && renderCountryAnalysis()}
          {selectedTab === 'esg' && renderESGAnalysis()}
          {selectedTab === 'macroeconomic' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4">Macroeconomic Analysis</h3>
              <p className="text-gray-600">Detailed macroeconomic analysis will be displayed here.</p>
            </div>
          )}
          {selectedTab === 'sector' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4">Sector Analysis</h3>
              <p className="text-gray-600">Comprehensive sector analysis will be displayed here.</p>
            </div>
          )}
          {selectedTab === 'forecast' && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-bold mb-4">Predictive Analytics</h3>
              <p className="text-gray-600">AI-powered forecasting models will be displayed here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
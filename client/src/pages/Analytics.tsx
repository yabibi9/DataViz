import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Database, BarChart3, TrendingUp, Globe, Coins, PieChart, CreditCard, Download, Filter } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function Analytics() {
  const [selectedTimeframe, setSelectedTimeframe] = useState("6M");
  const [selectedRegion, setSelectedRegion] = useState("all");
  
  const { data: riskMetrics, isLoading: isLoadingRisk } = useQuery({
    queryKey: ["/api/risk-metrics"],
  });

  const { data: projects, isLoading: isLoadingProjects } = useQuery({
    queryKey: ["/api/projects"],
  });

  const isLoading = isLoadingRisk || isLoadingProjects;

  const sectorPerformance = [
    { sector: 'Renewable Energy', score: 8.4, trend: '+0.7', icon: '⚡' },
    { sector: 'Agriculture', score: 7.8, trend: '+0.3', icon: '🌾' },
    { sector: 'Infrastructure', score: 7.2, trend: '+0.5', icon: '🏗️' },
    { sector: 'Technology', score: 8.9, trend: '+1.2', icon: '💻' },
    { sector: 'Healthcare', score: 6.8, trend: '+0.2', icon: '🏥' }
  ];

  const countryRisk = [
    { country: 'Rwanda', flag: '🇷🇼', score: 'A-', risk: 'Low', change: '+2' },
    { country: 'Ghana', flag: '🇬🇭', score: 'B+', risk: 'Medium', change: '+1' },
    { country: 'Kenya', flag: '🇰🇪', score: 'B+', risk: 'Medium', change: '0' },
    { country: 'Nigeria', flag: '🇳🇬', score: 'B', risk: 'Medium', change: '+3' },
    { country: 'South Africa', flag: '🇿🇦', score: 'B-', risk: 'Medium-High', change: '-1' }
  ];

  const hedgingData = [
    { pair: 'USD/NGN', rate: '₦1,650', hedgeCost: '2.1%', provider: 'Standard Bank' },
    { pair: 'EUR/GHS', rate: '₵17.8', hedgeCost: '1.8%', provider: 'Ecobank' },
    { pair: 'USD/KES', rate: 'KSh 155', hedgeCost: '1.5%', provider: 'Equity Bank' }
  ];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <LoadingSpinner size="lg" className="mx-auto mb-4" />
            <div className="text-gray-600">Loading analytics data...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-6">
        {/* Analytics Header with Controls */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Risk Analytics Dashboard</h1>
              <p className="text-gray-600">Comprehensive analysis of African investment markets</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1M">1 Month</option>
                <option value="3M">3 Months</option>
                <option value="6M">6 Months</option>
                <option value="1Y">1 Year</option>
                <option value="2Y">2 Years</option>
              </select>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Regions</option>
                <option value="west">West Africa</option>
                <option value="east">East Africa</option>
                <option value="southern">Southern Africa</option>
                <option value="north">North Africa</option>
              </select>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                <Download size={16} className="mr-2" />
                Export Report
              </button>
            </div>
          </div>
        </div>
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

        {/* Sector Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h4 className="font-bold text-gray-800 mb-4 flex items-center">
              <PieChart className="mr-2 text-blue-600" size={20} />
              Sector Performance Index
            </h4>
            <div className="space-y-4">
              {sectorPerformance.map((item) => (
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
              {countryRisk.map((item) => (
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

        {/* Currency Hedging Marketplace */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-gray-800 flex items-center">
              <CreditCard className="mr-2 text-purple-600" size={20} />
              Currency Hedging Marketplace
            </h4>
            <button className="text-purple-600 hover:text-purple-800 text-sm font-medium">
              View All Pairs →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hedgingData.map((hedge) => (
              <div key={hedge.pair} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-center mb-3">
                  <div className="font-bold text-gray-800">{hedge.pair}</div>
                  <div className="text-sm text-gray-600">{hedge.provider}</div>
                </div>
                <div className="text-xl font-bold text-blue-600 mb-2">{hedge.rate}</div>
                <div className="text-sm text-gray-600 mb-3">Hedge Cost: {hedge.hedgeCost}</div>
                <button className="w-full bg-purple-600 text-white py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors">
                  Get Quote
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Market Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h4 className="font-bold text-gray-800 mb-4">Market Trends</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <TrendingUp className="text-green-600 mr-3" size={20} />
                  <div>
                    <div className="font-medium text-gray-800">ESG Investment Growth</div>
                    <div className="text-sm text-gray-600">Sustainable projects trending</div>
                  </div>
                </div>
                <div className="text-green-600 font-bold">+34%</div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <BarChart3 className="text-blue-600 mr-3" size={20} />
                  <div>
                    <div className="font-medium text-gray-800">Tech Sector Expansion</div>
                    <div className="text-sm text-gray-600">Digital infrastructure boom</div>
                  </div>
                </div>
                <div className="text-blue-600 font-bold">+28%</div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center">
                  <Coins className="text-yellow-600 mr-3" size={20} />
                  <div>
                    <div className="font-medium text-gray-800">Currency Stability</div>
                    <div className="text-sm text-gray-600">Reduced volatility across markets</div>
                  </div>
                </div>
                <div className="text-yellow-600 font-bold">+12%</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h4 className="font-bold text-gray-800 mb-4">Risk Alerts</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
                <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                <div>
                  <div className="font-medium text-red-800">High Risk Alert</div>
                  <div className="text-sm text-red-600">Political instability detected in Region X</div>
                  <div className="text-xs text-red-500 mt-1">2 hours ago</div>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                <div>
                  <div className="font-medium text-yellow-800">Medium Risk Alert</div>
                  <div className="text-sm text-yellow-600">Currency fluctuation in NGN/USD pair</div>
                  <div className="text-xs text-yellow-500 mt-1">6 hours ago</div>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <div className="font-medium text-green-800">Risk Mitigation Success</div>
                  <div className="text-sm text-green-600">Portfolio diversification improved by 15%</div>
                  <div className="text-xs text-green-500 mt-1">1 day ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

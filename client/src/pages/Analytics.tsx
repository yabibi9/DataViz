import { useQuery } from "@tanstack/react-query";
import { Database, BarChart3, TrendingUp, Globe, Coins, PieChart, CreditCard } from "lucide-react";

export default function Analytics() {
  const { data: riskMetrics } = useQuery({
    queryKey: ["/api/risk-metrics"],
  });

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-6">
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
          <h4 className="font-bold text-gray-800 mb-4 flex items-center">
            <CreditCard className="mr-2 text-purple-600" size={20} />
            Currency Hedging Marketplace
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hedgingData.map((hedge) => (
              <div key={hedge.pair} className="border border-gray-200 rounded-lg p-4">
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
      </div>
    </div>
  );
}

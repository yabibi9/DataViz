import React, { useState, useEffect } from 'react';
import { 
  Database, Globe, FileText, Coins, LineChart, Filter, 
  Bell, Sun, Leaf, Factory, Truck, Building, CreditCard,
  Download, TrendingUp, TrendingDown
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { StatCard } from '../../components/ui/StatCard';
import { DataTable } from '../../components/ui/DataTable';
import { useQuery } from '../../hooks/useQuery';
import api from '../../services/api';

export const AnalyticsView: React.FC = () => {
  const {
    selectedMetrics,
    selectedCountries,
    timeRange,
    comparisonMode,
    lastDataUpdate,
    isDataLoading,
    autoRefreshEnabled,
    updateAnalyticsSettings,
    setDataLoading,
    updateLastRefresh,
    addNotification
  } = useAppStore();

  const [selectedMetric, setSelectedMetric] = useState('energy');
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  // Data queries
  const { data: riskMetrics, refetch: refetchRiskMetrics } = useQuery(
    'risk-metrics',
    () => api.risk.getMetrics(),
    { 
      refetchInterval: autoRefreshEnabled ? 30000 : undefined,
      onSuccess: () => updateLastRefresh()
    }
  );

  const { data: fxRates, refetch: refetchFxRates } = useQuery(
    'fx-rates',
    () => api.fx.getRates(),
    { 
      refetchInterval: autoRefreshEnabled ? 10000 : undefined,
      onSuccess: () => updateLastRefresh()
    }
  );

  const { data: policyUpdates } = useQuery(
    'policy-updates',
    () => api.policy.getUpdates(),
    { refetchInterval: autoRefreshEnabled ? 60000 : undefined }
  );

  // Manual refresh function
  const refreshAnalytics = async () => {
    setDataLoading(true);
    try {
      await Promise.all([
        refetchRiskMetrics(),
        refetchFxRates()
      ]);
      addNotification({
        type: 'success',
        title: 'Data Updated',
        message: 'Analytics data has been refreshed successfully'
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to refresh analytics data'
      });
    } finally {
      setDataLoading(false);
    }
  };

  const toggleCountryComparison = (country: string) => {
    const newCountries = selectedCountries.includes(country)
      ? selectedCountries.filter(c => c !== country)
      : [...selectedCountries, country];
    
    updateAnalyticsSettings({ selectedCountries: newCountries });
  };

  const exportAnalytics = (format: 'excel' | 'pdf' | 'csv') => {
    addNotification({
      type: 'info',
      title: 'Export Started',
      message: `Preparing ${format.toUpperCase()} export...`
    });
    // Implementation would go here
  };

  const createAlert = (metric: string, threshold: number, operator: 'above' | 'below') => {
    addNotification({
      type: 'success',
      title: 'Alert Created',
      message: `Alert set for ${metric} ${operator} ${threshold}`
    });
  };

  return (
    <div className="space-y-6 p-6">
      {/* Interactive Analytics Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">African Market Intelligence Dashboard</h2>
            <p className="text-purple-100">
              Real-time data and insights across 25 African markets with comprehensive sector analysis
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-sm text-purple-100">Last Updated</div>
              <div className="text-white font-medium">
                {lastDataUpdate?.toLocaleTimeString() || 'Never'}
              </div>
            </div>
            <button 
              onClick={refreshAnalytics}
              disabled={isDataLoading}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg transition-colors flex items-center disabled:opacity-50"
            >
              {isDataLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
              ) : (
                <Database size={16} className="mr-2" />
              )}
              {isDataLoading ? 'Updating...' : 'Refresh Data'}
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Data Points"
            value="2.5M"
            icon={Database}
            className="from-blue-50 to-blue-100"
            isLive
          />
          <StatCard
            title="African Markets"
            value="25"
            icon={Globe}
            className="from-green-50 to-green-100"
            isLive
          />
          <StatCard
            title="Policy Updates"
            value="450"
            icon={FileText}
            className="from-purple-50 to-purple-100"
          />
          <StatCard
            title="Currency Pairs"
            value="54"
            icon={Coins}
            className="from-orange-50 to-orange-100"
            isLive
          />
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <h3 className="text-lg font-bold text-gray-800">Analytics Controls</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Sector:</label>
              <select 
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="energy">Energy</option>
                <option value="agriculture">Agriculture</option>
                <option value="logistics">Logistics</option>
                <option value="technology">Technology</option>
                <option value="healthcare">Healthcare</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Time Range:</label>
              <div className="flex bg-gray-100 rounded-lg p-1">
                {['1M', '3M', '6M', '1Y', '2Y'].map((range) => (
                  <button
                    key={range}
                    onClick={() => updateAnalyticsSettings({ timeRange: range })}
                    className={`px-3 py-1 text-sm rounded transition-colors ${
                      timeRange === range 
                        ? 'bg-blue-500 text-white' 
                        : 'text-gray-600 hover:bg-white'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
            
            <button
              onClick={() => updateAnalyticsSettings({ comparisonMode: !comparisonMode })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                comparisonMode 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Compare Countries
            </button>
            
            <div className="flex space-x-2">
              <button 
                onClick={() => exportAnalytics('excel')}
                className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors"
              >
                Export Excel
              </button>
              <button 
                onClick={() => exportAnalytics('pdf')}
                className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>
        
        {/* Country Comparison Toggle */}
        {comparisonMode && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Select Countries to Compare:</h4>
            <div className="flex flex-wrap gap-2">
              {['ghana', 'kenya', 'nigeria', 'rwanda', 'south-africa', 'egypt', 'morocco', 'ethiopia'].map((country) => (
                <button
                  key={country}
                  onClick={() => toggleCountryComparison(country)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors capitalize ${
                    selectedCountries.includes(country)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {country.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
        )}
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
                {['gdp', 'fdi', 'risk'].map((metric) => (
                  <button
                    key={metric}
                    onClick={() => setSelectedMetric(metric)}
                    className={`px-3 py-1 rounded text-xs font-medium ${
                      selectedMetric === metric ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {metric.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Chart Placeholder */}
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

      {/* FX Rates Table */}
      {fxRates && (
        <DataTable
          data={fxRates}
          columns={[
            { key: 'pair', label: 'Currency Pair', sortable: true },
            { 
              key: 'rate', 
              label: 'Rate', 
              sortable: true,
              render: (value) => <span className="font-mono">{value.toFixed(4)}</span>
            },
            { 
              key: 'changePercent', 
              label: 'Change', 
              sortable: true,
              render: (value) => (
                <span className={`flex items-center ${value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {value >= 0 ? <TrendingUp size={14} className="mr-1" /> : <TrendingDown size={14} className="mr-1" />}
                  {value >= 0 ? '+' : ''}{value.toFixed(2)}%
                </span>
              )
            },
            { key: 'provider', label: 'Provider' },
            { 
              key: 'timestamp', 
              label: 'Last Updated',
              render: (value) => new Date(value).toLocaleTimeString()
            }
          ]}
          searchable
          exportable
          className="mt-6"
        />
      )}
    </div>
  );
};
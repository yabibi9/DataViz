/**
 * Advanced Filters Drawer - Comprehensive filtering with facets and saved views
 */
import React, { useState } from 'react';
import { X, Save, RotateCcw } from 'lucide-react';

interface FilterState {
  status: string[];
  sectors: string[];
  countries: string[];
  ticketSizeMin: string;
  ticketSizeMax: string;
  irrMin: string;
  irrMax: string;
  timelineMin: string;
  timelineMax: string;
  riskLevels: string[];
  readinessScore: [number, number];
  blendedFinance: string;
  hedgeAvailable: string;
  offtakerTypes: string[];
  currencies: string[];
}

interface AdvancedFiltersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onApply: () => void;
  onClear: () => void;
  onSaveView: (name: string) => void;
}

export const AdvancedFiltersDrawer: React.FC<AdvancedFiltersDrawerProps> = ({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  onApply,
  onClear,
  onSaveView
}) => {
  const [saveViewName, setSaveViewName] = useState('');
  const [showSaveView, setShowSaveView] = useState(false);

  const statusOptions = ['Investment Ready', 'Due Diligence', 'Pipeline', 'Blended Finance'];
  const sectorOptions = ['Renewable Energy', 'Agriculture', 'Infrastructure', 'Healthcare', 'Financial Services', 'Technology'];
  const countryOptions = ['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Egypt', 'Morocco', 'Rwanda', 'Uganda'];
  const riskLevels = ['Low', 'Medium', 'High'];
  const offtakerTypes = ['Government', 'Corporate', 'Utility', 'Development Finance'];
  const currencies = ['USD', 'EUR', 'GBP', 'Local Currency'];

  const handleMultiSelect = (field: keyof FilterState, value: string) => {
    const currentValues = filters[field] as string[];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    
    onFiltersChange({
      ...filters,
      [field]: newValues
    });
  };

  const handleRangeChange = (min: number, max: number) => {
    onFiltersChange({
      ...filters,
      readinessScore: [min, max]
    });
  };

  const handleSaveView = () => {
    if (saveViewName.trim()) {
      onSaveView(saveViewName.trim());
      setSaveViewName('');
      setShowSaveView(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
      
      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Advanced Filters</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="space-y-2">
              {statusOptions.map(status => (
                <label key={status} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.status.includes(status)}
                    onChange={() => handleMultiSelect('status', status)}
                    className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">{status}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Sectors */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sectors</label>
            <div className="space-y-2">
              {sectorOptions.map(sector => (
                <label key={sector} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.sectors.includes(sector)}
                    onChange={() => handleMultiSelect('sectors', sector)}
                    className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">{sector}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Countries */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Countries</label>
            <div className="space-y-2">
              {countryOptions.map(country => (
                <label key={country} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.countries.includes(country)}
                    onChange={() => handleMultiSelect('countries', country)}
                    className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">{country}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Ticket Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ticket Size (USD)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.ticketSizeMin}
                onChange={(e) => onFiltersChange({...filters, ticketSizeMin: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.ticketSizeMax}
                onChange={(e) => onFiltersChange({...filters, ticketSizeMax: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Expected IRR */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Expected IRR (%)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min %"
                value={filters.irrMin}
                onChange={(e) => onFiltersChange({...filters, irrMin: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max %"
                value={filters.irrMax}
                onChange={(e) => onFiltersChange({...filters, irrMax: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Timeline */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Timeline (months)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.timelineMin}
                onChange={(e) => onFiltersChange({...filters, timelineMin: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.timelineMax}
                onChange={(e) => onFiltersChange({...filters, timelineMax: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Risk Levels */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Risk Level</label>
            <div className="space-y-2">
              {riskLevels.map(risk => (
                <label key={risk} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.riskLevels.includes(risk)}
                    onChange={() => handleMultiSelect('riskLevels', risk)}
                    className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">{risk}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Readiness Score */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Readiness Score: {filters.readinessScore[0]}% - {filters.readinessScore[1]}%
            </label>
            <div className="px-2">
              <input
                type="range"
                min="0"
                max="100"
                value={filters.readinessScore[0]}
                onChange={(e) => handleRangeChange(Number(e.target.value), filters.readinessScore[1])}
                className="w-full"
              />
              <input
                type="range"
                min="0"
                max="100"
                value={filters.readinessScore[1]}
                onChange={(e) => handleRangeChange(filters.readinessScore[0], Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          {/* Blended Finance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Blended Finance Fit</label>
            <select
              value={filters.blendedFinance}
              onChange={(e) => onFiltersChange({...filters, blendedFinance: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Any</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>

          {/* Hedge Available */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hedge Available</label>
            <select
              value={filters.hedgeAvailable}
              onChange={(e) => onFiltersChange({...filters, hedgeAvailable: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Any</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 space-y-3">
          {showSaveView ? (
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="View name..."
                value={saveViewName}
                onChange={(e) => setSaveViewName(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSaveView}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setShowSaveView(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={onClear}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <RotateCcw size={16} />
                <span>Clear</span>
              </button>
              <button
                onClick={() => setShowSaveView(true)}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Save size={16} />
                <span>Save View</span>
              </button>
              <button
                onClick={() => { onApply(); onClose(); }}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Apply Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdvancedFiltersDrawer;
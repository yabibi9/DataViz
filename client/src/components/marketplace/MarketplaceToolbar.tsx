/**
 * Marketplace Toolbar - Sticky filter bar with search, sorting, and export
 */
import React, { useState } from 'react';
import { Search, Filter, Download, ChevronDown } from 'lucide-react';

interface MarketplaceToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  resultsCount: number;
  onAdvancedFilters: () => void;
  onExport: (format: 'csv' | 'xlsx' | 'pdf') => void;
}

export const MarketplaceToolbar: React.FC<MarketplaceToolbarProps> = ({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  resultsCount,
  onAdvancedFilters,
  onExport
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);

  const sortOptions = [
    { value: 'latest', label: 'Latest' },
    { value: 'readiness_desc', label: 'Highest Readiness' },
    { value: 'risk_asc', label: 'Lowest Risk' },
    { value: 'ticket_desc', label: 'Largest Ticket' },
    { value: 'irr_desc', label: 'Highest IRR' }
  ];

  return (
    <section className="market-toolbar sticky top-[var(--header-h)] bg-white/95 backdrop-blur-sm z-[45] px-6 py-3 border-b border-gray-200 shadow-sm">
      <div className="flex items-center gap-4 max-w-7xl mx-auto">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="search"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Search by title, country, sector, sponsor..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Advanced Filters */}
        <button
          onClick={onAdvancedFilters}
          className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Filter size={18} />
          <span>Advanced Filters</span>
        </button>

        {/* Sort Dropdown */}
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Export Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download size={18} />
            <span>Download</span>
            <ChevronDown size={16} />
          </button>
          
          {showExportMenu && (
            <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[120px] z-50">
              <button
                onClick={() => { onExport('csv'); setShowExportMenu(false); }}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
              >
                CSV
              </button>
              <button
                onClick={() => { onExport('xlsx'); setShowExportMenu(false); }}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
              >
                Excel
              </button>
              <button
                onClick={() => { onExport('pdf'); setShowExportMenu(false); }}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
              >
                PDF
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="text-sm text-gray-600 whitespace-nowrap">
          <span className="font-medium">{resultsCount}</span> projects
        </div>
      </div>
    </section>
  );
};

export default MarketplaceToolbar;
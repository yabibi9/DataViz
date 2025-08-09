import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, X } from 'lucide-react';
import { useProjectsQuery } from '../hooks/useProjects';
import { ProjectCardSkeleton } from '../components/common/LoadingSkeleton';
import DownloadButtons from '../components/common/DownloadButtons';
import { useToast } from '../hooks/useToast';

const ProjectsList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Extract filters from URL
  const filters = {
    status: searchParams.get('status') || 'All',
    sector: searchParams.get('sector') || 'All',
    country: searchParams.get('country') || 'All',
    riskLevel: searchParams.get('riskLevel') || 'All',
    search: searchParams.get('search') || '',
  };

  const { data: projects, total, isLoading, error, refetch } = useProjectsQuery(filters);
  const [showFilters, setShowFilters] = useState(false);

  const updateFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === 'All' || !value) {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const handleViewProject = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  const handleExpressInterest = async (projectId: string) => {
    try {
      // Simulated API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        type: 'success',
        title: 'Interest Registered',
        description: 'We will connect you with the project team soon.'
      });
    } catch (error) {
      toast({
        type: 'error',
        title: 'Failed to Express Interest',
        description: 'Please try again later.'
      });
    }
  };

  const getExportData = () => {
    if (!projects) return [];
    return projects.map(project => ({
      Title: project.title,
      Country: project.country,
      Sector: project.sector,
      'Funding Required': `$${(project.fundingRequired / 1000000).toFixed(1)}M`,
      'Expected Return': project.expectedReturn,
      Status: project.status,
      'Risk Level': project.riskLevel,
      Timeline: project.timeline
    }));
  };

  if (error) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-600 mb-4">{error}</div>
        <button onClick={refetch} className="btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  const activeFiltersCount = Object.values(filters).filter(v => v && v !== 'All').length;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Project Marketplace</h1>
          <p className="text-gray-600">Discover investment opportunities across Africa</p>
        </div>
        <div className="flex items-center space-x-4">
          <DownloadButtons
            csvFilename="projects-export.csv"
            getCsvData={getExportData}
            onDownload={(format) => toast({
              type: 'success',
              title: 'Export Started',
              description: `Downloading ${format.toUpperCase()} file...`
            })}
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 relative"
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search projects by title, country, or description..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center space-x-2 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <X size={16} />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Filter Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { key: 'status', label: 'Status', options: ['Investment Ready', 'Due Diligence', 'Blended Finance'] },
            { key: 'sector', label: 'Sector', options: ['Renewable Energy', 'Agriculture Tech', 'Infrastructure', 'Healthcare', 'Financial Services'] },
            { key: 'country', label: 'Country', options: ['Nigeria', 'Ghana', 'Kenya', 'Senegal', 'South Africa'] },
            { key: 'riskLevel', label: 'Risk Level', options: ['low', 'medium', 'high'] }
          ].map(filterGroup => (
            <div key={filterGroup.key} className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-600">{filterGroup.label}:</span>
              {filterGroup.options.map(option => (
                <button
                  key={option}
                  onClick={() => updateFilter(filterGroup.key, option)}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    filters[filterGroup.key as keyof typeof filters] === option
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{isLoading ? 'Loading...' : `${total} projects found`}</span>
          <div className="flex items-center space-x-4">
            <span>Sort by:</span>
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Latest</option>
              <option>Funding Amount</option>
              <option>Expected Return</option>
              <option>Risk Level</option>
            </select>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => <ProjectCardSkeleton key={i} />)
        ) : projects && projects.length > 0 ? (
          projects.map((project) => (
            <div key={project.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                    {project.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                    {project.description}
                  </p>
                </div>
                <span className={`
                  px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap
                  ${project.status === 'Investment Ready' ? 'bg-green-100 text-green-800' : ''}
                  ${project.status === 'Due Diligence' ? 'bg-yellow-100 text-yellow-800' : ''}
                  ${project.status === 'Blended Finance' ? 'bg-blue-100 text-blue-800' : ''}
                `}>
                  {project.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  {project.country}
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                  {project.sector}
                </span>
                <span className={`
                  px-2 py-1 text-xs rounded capitalize
                  ${project.riskLevel === 'low' ? 'bg-green-100 text-green-700' : ''}
                  ${project.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' : ''}
                  ${project.riskLevel === 'high' ? 'bg-red-100 text-red-700' : ''}
                `}>
                  {project.riskLevel} risk
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Funding Needed</p>
                  <p className="font-bold text-gray-700">
                    ${(project.fundingRequired / 1000000).toFixed(1)}M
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

              <div className="flex gap-3">
                <button
                  onClick={() => handleViewProject(project.id)}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                  View Details
                </button>
                <button
                  onClick={() => handleExpressInterest(project.id)}
                  className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium"
                >
                  Express Interest
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div className="text-gray-400 mb-4">
              <Filter size={48} className="mx-auto mb-4" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No projects found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters to see more results</p>
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsList;
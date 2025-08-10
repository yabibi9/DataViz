import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, X, MapPin, Building, Heart, ArrowRight } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Premium hero header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
        
        {/* Animated background elements */}
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>
        
        <div className="relative z-10 px-8 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="space-y-4 animate-slide-up">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-xl">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-4xl font-black tracking-tight gradient-text bg-gradient-to-r from-white to-blue-200">
                      Investment Marketplace
                    </h1>
                    <p className="text-xl text-blue-100 mt-2 font-medium">
                      Discover premium African investment opportunities
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-200 font-medium">Live Data</span>
                  </div>
                  <div className="text-white/70">
                    {isLoading ? 'Loading...' : `${total} Active Projects`}
                  </div>
                  <div className="text-white/70">24 African Countries</div>
                </div>
              </div>
              <div className="flex items-center space-x-4 animate-slide-in-right">
                <DownloadButtons
                  csvFilename="projects-export.csv"
                  getCsvData={getExportData}
                  onDownload={(format) => toast({
                    type: 'success',
                    title: 'Export Started',
                    description: `Downloading ${format.toUpperCase()} file...`
                  })}
                  className="bg-white/10 backdrop-blur-sm"
                />
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center space-x-3 px-6 py-3 glass-effect rounded-xl hover:bg-white/20 transition-all duration-300 relative group"
                >
                  <SlidersHorizontal size={18} className="group-hover:scale-110 transition-transform" />
                  <span className="font-medium">Advanced Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-lg animate-pulse">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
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
            <div key={project.id} className="card-premium group hover:scale-[1.01] transition-all duration-500 relative overflow-hidden">
              {/* Premium card background with gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/90 to-blue-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* Status indicator with enhanced styling */}
              <div className="absolute top-4 right-4 z-10">
                <span className={`
                  px-3 py-1 text-xs font-bold rounded-full shadow-lg backdrop-blur-sm
                  ${project.status === 'Investment Ready' ? 'status-ready' : ''}
                  ${project.status === 'Due Diligence' ? 'status-diligence' : ''}
                  ${project.status === 'Blended Finance' ? 'status-blended' : ''}
                `}>
                  {project.status}
                </span>
              </div>
              
              <div className="relative z-10 p-6">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>
                  
                  {/* Premium location and sector badges */}
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="flex items-center space-x-2 bg-gray-100/80 px-3 py-1 rounded-full">
                      <MapPin size={14} className="text-gray-500" />
                      <span className="text-xs font-medium text-gray-700">{project.country}</span>
                    </div>
                    <div className="flex items-center space-x-2 bg-blue-100/80 px-3 py-1 rounded-full">
                      <Building size={14} className="text-blue-500" />
                      <span className="text-xs font-medium text-blue-700">{project.sector}</span>
                    </div>
                  </div>
                </div>

                {/* Premium metrics grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="space-y-3">
                    <div className="text-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                      <div className="text-2xl font-black text-green-700">
                        ${(project.fundingRequired / 1000000).toFixed(1)}M
                      </div>
                      <div className="text-xs font-medium text-green-600 uppercase tracking-wide">Funding Needed</div>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                      <div className="text-xl font-black text-blue-700">{project.expectedReturn}</div>
                      <div className="text-xs font-medium text-blue-600 uppercase tracking-wide">Expected Return</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="text-center p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                      <div className="text-lg font-black text-purple-700">{project.timeline}</div>
                      <div className="text-xs font-medium text-purple-600 uppercase tracking-wide">Timeline</div>
                    </div>
                    <div className={`text-center p-3 rounded-xl border risk-${project.riskLevel}`}>
                      <div className="text-lg font-black capitalize">{project.riskLevel}</div>
                      <div className="text-xs font-medium uppercase tracking-wide">Risk Level</div>
                    </div>
                  </div>
                </div>

                {/* Premium progress indicator */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-semibold text-gray-700">Project Readiness</span>
                    <span className="text-sm font-bold text-blue-600">{project.progress}%</span>
                  </div>
                  <div className="w-full bg-gradient-to-r from-gray-100 to-gray-200 rounded-full h-3 shadow-inner">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Premium action buttons */}
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="flex-1 btn-premium text-sm font-semibold group-hover:shadow-xl flex items-center justify-center space-x-2"
                  >
                    <span>View Details</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={() => {
                      toast({
                        type: 'success',
                        title: 'Interest Expressed',
                        description: `Thank you for your interest in ${project.title}`
                      });
                    }}
                    className="px-4 py-3 bg-white/80 backdrop-blur-sm border border-blue-200 text-blue-600 text-sm font-semibold rounded-xl hover:bg-blue-50 hover:border-blue-300 transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    Express Interest
                  </button>
                  <button className="p-3 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg group">
                    <Heart size={16} className="group-hover:scale-110 transition-transform" />
                  </button>
                </div>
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
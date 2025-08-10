/**
 * Enhanced Investment Marketplace - Decision-ready marketplace with comprehensive filtering
 */
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, TrendingUp, AlertCircle } from 'lucide-react';
import MarketplaceToolbar from '../components/marketplace/MarketplaceToolbar';
import AdvancedFiltersDrawer from '../components/marketplace/AdvancedFiltersDrawer';
import ProjectCard, { ProjectCardData } from '../components/marketplace/ProjectCard';
import ComparisonModal from '../components/marketplace/ComparisonModal';
import { useToast } from '../hooks/useToast';

// Mock data - in production this would come from API
const mockProjects: ProjectCardData[] = [
  {
    id: 'lagos-solar',
    title: 'Lagos Solar Farm Initiative',
    status: 'Investment Ready',
    country: 'Nigeria',
    sector: 'Renewable Energy',
    fundingNeeded: '$45.0M',
    timeline: '24 mo',
    expectedIRR: '12-15%',
    riskLevel: 'Medium',
    readinessScore: 85,
    afroriskRating: 78,
    flags: {
      dataVetted: true,
      hedgeAvailable: true,
      permitsInHand: true
    },
    ticketSize: 45000000
  },
  {
    id: 'ghana-agri',
    title: 'Ghana AgriTech Processing Hub',
    status: 'Due Diligence',
    country: 'Ghana',
    sector: 'Agriculture',
    fundingNeeded: '$28.5M',
    timeline: '18 mo',
    expectedIRR: '18-22%',
    riskLevel: 'Medium',
    readinessScore: 72,
    afroriskRating: 82,
    flags: {
      dataVetted: true,
      hedgeAvailable: false,
      permitsInHand: true
    },
    ticketSize: 28500000
  },
  {
    id: 'kenya-water',
    title: 'Nairobi Water Treatment Plant',
    status: 'Investment Ready',
    country: 'Kenya',
    sector: 'Infrastructure',
    fundingNeeded: '$67.2M',
    timeline: '36 mo',
    expectedIRR: '14-16%',
    riskLevel: 'Low',
    readinessScore: 91,
    afroriskRating: 86,
    flags: {
      dataVetted: true,
      hedgeAvailable: true,
      permitsInHand: false
    },
    ticketSize: 67200000
  },
  {
    id: 'rwanda-tech',
    title: 'Kigali Innovation District',
    status: 'Pipeline',
    country: 'Rwanda',
    sector: 'Technology',
    fundingNeeded: '$35.8M',
    timeline: '30 mo',
    expectedIRR: '25-30%',
    riskLevel: 'High',
    readinessScore: 63,
    afroriskRating: 74,
    flags: {
      dataVetted: false,
      hedgeAvailable: false,
      permitsInHand: false
    },
    ticketSize: 35800000
  }
];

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

const defaultFilters: FilterState = {
  status: [],
  sectors: [],
  countries: [],
  ticketSizeMin: '',
  ticketSizeMax: '',
  irrMin: '',
  irrMax: '',
  timelineMin: '',
  timelineMax: '',
  riskLevels: [],
  readinessScore: [0, 100],
  blendedFinance: '',
  hedgeAvailable: '',
  offtakerTypes: [],
  currencies: []
};

export const EnhancedMarketplace: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [loading, setLoading] = useState(false);

  // Debounced search
  useEffect(() => {
    if (!searchQuery) return;
    
    const timer = setTimeout(() => {
      // In production, this would trigger an API call
      console.log('Searching for:', searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Filter and sort projects
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = mockProjects.filter(project => {
      // Search filter
      if (searchQuery && !project.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !project.country.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !project.sector.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(project.status)) {
        return false;
      }

      // Sector filter
      if (filters.sectors.length > 0 && !filters.sectors.includes(project.sector)) {
        return false;
      }

      // Country filter
      if (filters.countries.length > 0 && !filters.countries.includes(project.country)) {
        return false;
      }

      // Risk level filter
      if (filters.riskLevels.length > 0 && !filters.riskLevels.includes(project.riskLevel)) {
        return false;
      }

      // Readiness score filter
      if (project.readinessScore < filters.readinessScore[0] || 
          project.readinessScore > filters.readinessScore[1]) {
        return false;
      }

      // Hedge available filter
      if (filters.hedgeAvailable === 'yes' && !project.flags.hedgeAvailable) {
        return false;
      }
      if (filters.hedgeAvailable === 'no' && project.flags.hedgeAvailable) {
        return false;
      }

      return true;
    });

    // Sort
    const sortedProjects = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'readiness_desc':
          return b.readinessScore - a.readinessScore;
        case 'risk_asc':
          const riskOrder = { 'Low': 1, 'Medium': 2, 'High': 3 };
          return riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
        case 'ticket_desc':
          return b.ticketSize - a.ticketSize;
        case 'irr_desc':
          const aIRR = parseInt(a.expectedIRR.split('-')[1] || '0');
          const bIRR = parseInt(b.expectedIRR.split('-')[1] || '0');
          return bIRR - aIRR;
        default:
          return 0; // latest - would use timestamp in production
      }
    });

    return sortedProjects.map(project => ({
      ...project,
      selected: selectedProjects.includes(project.id)
    }));
  }, [mockProjects, searchQuery, filters, sortBy, selectedProjects]);

  // Handlers
  const handleApplyFilters = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => setLoading(false), 500);
  };

  const handleClearFilters = () => {
    setFilters(defaultFilters);
    setSearchQuery('');
    setSortBy('latest');
  };

  const handleSaveView = (name: string) => {
    // In production, save to user preferences
    toast({
      type: 'success',
      title: 'View Saved',
      description: `Filter view "${name}" has been saved to your preferences.`
    });
  };

  const handleExport = (format: 'csv' | 'xlsx' | 'pdf') => {
    toast({
      type: 'success',
      title: 'Export Started',
      description: `Downloading ${format.toUpperCase()} file with ${filteredAndSortedProjects.length} projects...`
    });
  };

  const handleViewDetails = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  const handleExpressInterest = (projectId: string) => {
    const project = mockProjects.find(p => p.id === projectId);
    toast({
      type: 'success',
      title: 'Interest Expressed',
      description: `Thank you for your interest in ${project?.title}. We'll connect you with the project team.`
    });
  };

  const handleSelectProject = (projectId: string, selected: boolean) => {
    if (selected) {
      if (selectedProjects.length >= 5) {
        toast({
          type: 'error',
          title: 'Selection Limit',
          description: 'You can compare up to 5 projects at once.'
        });
        return;
      }
      setSelectedProjects([...selectedProjects, projectId]);
    } else {
      setSelectedProjects(selectedProjects.filter(id => id !== projectId));
    }
  };

  const handleCompare = (projectId: string) => {
    if (!selectedProjects.includes(projectId)) {
      handleSelectProject(projectId, true);
    }
  };

  const comparisonProjects = mockProjects.filter(p => selectedProjects.includes(p.id));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <Building2 className="h-8 w-8" />
                <h1 className="text-3xl font-bold">Investment Marketplace</h1>
              </div>
              <p className="text-blue-100 text-lg">
                Discover vetted African investment opportunities with institutional-grade due diligence
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{filteredAndSortedProjects.length}</div>
              <div className="text-blue-200 text-sm">Active Projects</div>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <MarketplaceToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        resultsCount={filteredAndSortedProjects.length}
        onAdvancedFilters={() => setShowFiltersDrawer(true)}
        onExport={handleExport}
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Empty State */}
        {filteredAndSortedProjects.length === 0 && !loading && (
          <div className="text-center py-16">
            <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
            <p className="text-gray-500 mb-6">
              Try adjusting your search criteria or filters to find more projects.
            </p>
            <button
              onClick={handleClearFilters}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Projects Grid */}
        {filteredAndSortedProjects.length > 0 && (
          <div className="project-grid grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAndSortedProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onViewDetails={handleViewDetails}
                onExpressInterest={handleExpressInterest}
                onCompare={handleCompare}
                onSelect={handleSelectProject}
                showCompareButton={true}
              />
            ))}
          </div>
        )}

        {/* Load More Button */}
        {filteredAndSortedProjects.length >= 12 && (
          <div className="text-center mt-12">
            <button className="px-8 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Load More Projects
            </button>
          </div>
        )}
      </div>

      {/* Floating Compare Button */}
      {selectedProjects.length > 0 && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={() => setShowComparison(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <TrendingUp size={20} />
            <span>Compare ({selectedProjects.length})</span>
          </button>
        </div>
      )}

      {/* Advanced Filters Drawer */}
      <AdvancedFiltersDrawer
        isOpen={showFiltersDrawer}
        onClose={() => setShowFiltersDrawer(false)}
        filters={filters}
        onFiltersChange={setFilters}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
        onSaveView={handleSaveView}
      />

      {/* Comparison Modal */}
      <ComparisonModal
        projects={comparisonProjects}
        isOpen={showComparison}
        onClose={() => setShowComparison(false)}
        onExport={handleExport}
      />
    </div>
  );
};

export default EnhancedMarketplace;
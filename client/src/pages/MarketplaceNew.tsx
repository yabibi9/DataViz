import { useState, useEffect, useMemo, useCallback } from 'react';
import { FilterBar } from '@/components/marketplace/FilterBar';
import { ProjectCard, Project } from '@/components/marketplace/ProjectCard';
import { CompareDrawer } from '@/components/marketplace/CompareDrawer';
import { AdvancedFiltersDrawer } from '@/components/marketplace/AdvancedFiltersDrawer';
import { SkeletonGrid } from '@/components/marketplace/SkeletonCard';
import { EmptyState } from '@/components/marketplace/EmptyState';
import { Button } from '@/components/ui/button';

// Mock data - in production, this would come from the API
const mockProjects: Project[] = [
  {
    id: '1',
    title: 'Kenya Solar Grid Integration Project',
    country: 'KEN',
    sector: 'renewable_energy',
    fundingRequired: 85000000,
    timeline: 24,
    expectedIRR: 13.5,
    risk: 'low',
    readiness: 85,
    isDataVetted: true,
    isHedgeAvailable: true,
    hasPermits: true,
  },
  {
    id: '2',
    title: 'Ghana Agricultural Processing Hub',
    country: 'GHA',
    sector: 'agriculture',
    fundingRequired: 35000000,
    timeline: 18,
    expectedIRR: 15.2,
    risk: 'medium',
    readiness: 78,
    isDataVetted: true,
    isHedgeAvailable: false,
    hasPermits: false,
  },
  {
    id: '3',
    title: 'Nigerian FinTech Infrastructure Platform',
    country: 'NGA',
    sector: 'technology',
    fundingRequired: 25000000,
    timeline: 12,
    expectedIRR: 18.7,
    risk: 'medium',
    readiness: 92,
    isDataVetted: true,
    isHedgeAvailable: true,
    hasPermits: true,
  },
  {
    id: '4',
    title: 'Ethiopia Wind Farm Development',
    country: 'ETH',
    sector: 'renewable_energy',
    fundingRequired: 120000000,
    timeline: 36,
    expectedIRR: 12.8,
    risk: 'high',
    readiness: 65,
    isDataVetted: false,
    isHedgeAvailable: false,
    hasPermits: false,
  },
  {
    id: '5',
    title: 'Morocco Water Infrastructure Project',
    country: 'MAR',
    sector: 'infrastructure',
    fundingRequired: 75000000,
    timeline: 30,
    expectedIRR: 11.5,
    risk: 'low',
    readiness: 88,
    isDataVetted: true,
    isHedgeAvailable: true,
    hasPermits: true,
  },
  {
    id: '6',
    title: 'Rwanda Digital Health Platform',
    country: 'RWA',
    sector: 'healthcare',
    fundingRequired: 12000000,
    timeline: 18,
    expectedIRR: 16.3,
    risk: 'medium',
    readiness: 73,
    isDataVetted: true,
    isHedgeAvailable: false,
    hasPermits: true,
  },
];

interface FilterState {
  sectors: string[];
  countries: string[];
  ticketMin: number;
  ticketMax: number;
  irrMin: number;
  irrMax: number;
  timelineMin: number;
  timelineMax: number;
  riskLevels: string[];
  readinessMin: number;
  statuses: string[];
  features: string[];
}

const defaultFilters: FilterState = {
  sectors: [],
  countries: [],
  ticketMin: 0,
  ticketMax: 1000000000,
  irrMin: 0,
  irrMax: 30,
  timelineMin: 0,
  timelineMax: 60,
  riskLevels: [],
  readinessMin: 0,
  statuses: [],
  features: []
};

export function Marketplace() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [compareProjects, setCompareProjects] = useState<Project[]>([]);
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  
  const PROJECTS_PER_PAGE = 12;

  // Simulate API loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setProjects(mockProjects);
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  // Debounced search
  const debouncedSearch = useMemo(() => {
    const debounce = (fn: Function, delay: number) => {
      let timeoutId: NodeJS.Timeout;
      return (...args: any[]) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(null, args), delay);
      };
    };
    return debounce((query: string) => setSearchQuery(query), 300);
  }, []);

  // Filter and sort projects
  const filteredProjects = useMemo(() => {
    let filtered = [...projects];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(project =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.sector.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply advanced filters
    if (filters.sectors.length > 0) {
      filtered = filtered.filter(p => filters.sectors.includes(p.sector));
    }
    if (filters.countries.length > 0) {
      filtered = filtered.filter(p => filters.countries.includes(p.country));
    }
    if (filters.riskLevels.length > 0) {
      filtered = filtered.filter(p => filters.riskLevels.includes(p.risk));
    }
    filtered = filtered.filter(p => 
      p.fundingRequired >= filters.ticketMin && 
      p.fundingRequired <= filters.ticketMax &&
      p.expectedIRR >= filters.irrMin && 
      p.expectedIRR <= filters.irrMax &&
      p.timeline >= filters.timelineMin && 
      p.timeline <= filters.timelineMax &&
      p.readiness >= filters.readinessMin
    );

    // Apply feature filters
    if (filters.features.includes('data_vetted')) {
      filtered = filtered.filter(p => p.isDataVetted);
    }
    if (filters.features.includes('hedge_available')) {
      filtered = filtered.filter(p => p.isHedgeAvailable);
    }
    if (filters.features.includes('permits_in_hand')) {
      filtered = filtered.filter(p => p.hasPermits);
    }

    // Apply sorting
    const riskOrder = { low: 1, medium: 2, high: 3 };
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'readiness':
          return b.readiness - a.readiness;
        case 'risk':
          return riskOrder[a.risk] - riskOrder[b.risk];
        case 'ticket':
          return b.fundingRequired - a.fundingRequired;
        case 'latest':
        default:
          return 0;
      }
    });

    return filtered;
  }, [projects, searchQuery, sortBy, filters]);

  // Paginated projects
  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * PROJECTS_PER_PAGE;
    return filteredProjects.slice(0, startIndex + PROJECTS_PER_PAGE);
  }, [filteredProjects, currentPage]);

  const handleCompare = useCallback((projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const isAlreadyComparing = compareProjects.some(p => p.id === projectId);
    
    if (isAlreadyComparing) {
      setCompareProjects(prev => prev.filter(p => p.id !== projectId));
    } else {
      setCompareProjects(prev => [...prev, project]);
    }
  }, [projects, compareProjects]);

  const handleRemoveFromCompare = useCallback((projectId: string) => {
    setCompareProjects(prev => prev.filter(p => p.id !== projectId));
  }, []);

  const handleViewDetails = useCallback((projectId: string) => {
    // In production, navigate to project detail page
    console.log('View details for project:', projectId);
  }, []);

  const handleExpressInterest = useCallback((projectId: string) => {
    // In production, open interest form or contact modal
    console.log('Express interest for project:', projectId);
  }, []);

  const handleExport = useCallback((format: string) => {
    // In production, trigger export
    console.log('Export projects as:', format);
  }, []);

  const handleExportCompare = useCallback((format: string) => {
    // In production, export compare data
    console.log('Export comparison as:', format);
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(defaultFilters);
    setSearchQuery('');
    setCurrentPage(1);
  }, []);

  const handleLoadMore = useCallback(() => {
    setCurrentPage(prev => prev + 1);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-64" />
          <div className="h-5 bg-gray-200 rounded animate-pulse w-96" />
        </div>
        <div className="h-16 bg-gray-200 rounded animate-pulse" />
        <SkeletonGrid />
      </div>
    );
  }

  const hasMoreProjects = paginatedProjects.length < filteredProjects.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Project Marketplace</h1>
        <p className="text-lg text-gray-600">
          Discover vetted African investment opportunities with institutional-grade risk analysis
        </p>
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={debouncedSearch}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onAdvancedFiltersOpen={() => setShowAdvancedFilters(true)}
        onExport={handleExport}
        resultCount={filteredProjects.length}
      />

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          type="no-results"
          title="No projects found"
          description="Try adjusting your search criteria or filters to find more opportunities."
          onClearFilters={handleClearFilters}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paginatedProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onCompare={handleCompare}
                onViewDetails={handleViewDetails}
                onExpressInterest={handleExpressInterest}
                isComparing={compareProjects.some(p => p.id === project.id)}
              />
            ))}
          </div>

          {/* Load More */}
          {hasMoreProjects && (
            <div className="text-center">
              <Button
                onClick={handleLoadMore}
                variant="outline"
                size="lg"
              >
                Load More Projects ({filteredProjects.length - paginatedProjects.length} remaining)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Compare Floating Button */}
      {compareProjects.length > 0 && (
        <Button
          onClick={() => setShowCompareDrawer(true)}
          className="fixed bottom-6 right-6 z-50 rounded-full shadow-lg"
          size="lg"
        >
          Compare ({compareProjects.length})
        </Button>
      )}

      {/* Advanced Filters Drawer */}
      <AdvancedFiltersDrawer
        isOpen={showAdvancedFilters}
        onClose={() => setShowAdvancedFilters(false)}
        filters={filters}
        onFiltersChange={setFilters}
        onApplyFilters={() => {
          setShowAdvancedFilters(false);
          setCurrentPage(1);
        }}
        onClearFilters={handleClearFilters}
        onSaveAsView={() => console.log('Save as view')}
      />

      {/* Compare Drawer */}
      <CompareDrawer
        isOpen={showCompareDrawer}
        onClose={() => setShowCompareDrawer(false)}
        projects={compareProjects}
        onRemoveProject={handleRemoveFromCompare}
        onExportCompare={handleExportCompare}
      />
    </div>
  );
}
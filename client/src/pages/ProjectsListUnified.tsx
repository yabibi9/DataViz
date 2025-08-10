import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSection } from "@/components/ui/PageSection";
import { LoadingGrid } from "@/components/ui/LoadingStates";
import { EmptyState, NoResults, ErrorState } from "@/components/ui/EmptyStates";
import { ProjectCard } from "@/components/marketplace/ProjectCard";
import { FilterBar } from "@/components/marketplace/FilterBar";
import { AdvancedFiltersDrawer } from "@/components/marketplace/AdvancedFiltersDrawer";
import { CompareDrawer } from "@/components/marketplace/CompareDrawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Building2, 
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Plus
} from "lucide-react";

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

export function ProjectsListUnified() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [compareProjects, setCompareProjects] = useState<any[]>([]);
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Get filters from URL
  const urlFilters = {
    status: searchParams.get('status') || 'all',
    sector: searchParams.get('sector') || 'all',
    country: searchParams.get('country') || 'all',
    riskLevel: searchParams.get('riskLevel') || 'all',
    search: searchParams.get('search') || '',
  };

  const { data: projects, isLoading, error, refetch } = useQuery({
    queryKey: ["/api/projects", urlFilters, filters, searchQuery, sortBy],
  });

  // Filter and sort projects
  const filteredProjects = useMemo(() => {
    if (!projects) return [];
    
    let filtered = [...projects];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter((project: any) =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.sector.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply URL filters
    if (urlFilters.status !== 'all') {
      filtered = filtered.filter((p: any) => p.status === urlFilters.status);
    }
    if (urlFilters.sector !== 'all') {
      filtered = filtered.filter((p: any) => p.sector === urlFilters.sector);
    }
    if (urlFilters.country !== 'all') {
      filtered = filtered.filter((p: any) => p.country === urlFilters.country);
    }
    if (urlFilters.riskLevel !== 'all') {
      filtered = filtered.filter((p: any) => p.risk === urlFilters.riskLevel);
    }

    // Apply advanced filters
    if (filters.sectors.length > 0) {
      filtered = filtered.filter((p: any) => filters.sectors.includes(p.sector));
    }
    if (filters.countries.length > 0) {
      filtered = filtered.filter((p: any) => filters.countries.includes(p.country));
    }
    if (filters.riskLevels.length > 0) {
      filtered = filtered.filter((p: any) => filters.riskLevels.includes(p.risk));
    }

    // Apply sorting
    const riskOrder = { low: 1, medium: 2, high: 3 };
    filtered.sort((a: any, b: any) => {
      switch (sortBy) {
        case 'readiness':
          return (b.readiness || 0) - (a.readiness || 0);
        case 'risk':
          return riskOrder[a.risk as keyof typeof riskOrder] - riskOrder[b.risk as keyof typeof riskOrder];
        case 'funding':
          return (b.fundingRequired || 0) - (a.fundingRequired || 0);
        case 'irr':
          return (b.expectedIRR || 0) - (a.expectedIRR || 0);
        case 'latest':
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });

    return filtered;
  }, [projects, searchQuery, urlFilters, filters, sortBy]);

  const updateUrlFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === 'all' || !value) {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setFilters(defaultFilters);
    setSearchQuery('');
  };

  const handleCompare = (projectId: string) => {
    const project = projects?.find((p: any) => p.id === projectId);
    if (!project) return;

    const isAlreadyComparing = compareProjects.some((p: any) => p.id === projectId);
    
    if (isAlreadyComparing) {
      setCompareProjects(prev => prev.filter((p: any) => p.id !== projectId));
    } else if (compareProjects.length < 4) { // Limit to 4 for comparison
      setCompareProjects(prev => [...prev, project]);
    }
  };

  const handleExport = (format: string) => {
    console.log(`Exporting ${filteredProjects.length} projects as ${format}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded animate-pulse w-48" />
          <div className="h-5 bg-muted rounded animate-pulse w-96" />
        </div>
        <div className="h-16 bg-muted rounded animate-pulse" />
        <LoadingGrid count={12} columns={4} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState 
        onRetry={refetch}
        message="Failed to load projects. Please check your connection and try again."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Investment Projects"
        description="Browse and discover African investment opportunities across sectors and countries"
        icon={Building2}
        badge={{ text: `${filteredProjects.length} Projects`, variant: "secondary" }}
        action={{
          label: "Submit Project",
          onClick: () => console.log("Submit project"),
          icon: Plus
        }}
      />

      {/* Quick Filters */}
      <PageSection>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Status</label>
            <Select value={urlFilters.status} onValueChange={(value) => updateUrlFilter('status', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="development">Development</SelectItem>
                <SelectItem value="construction">Construction</SelectItem>
                <SelectItem value="operational">Operational</SelectItem>
                <SelectItem value="pipeline">Pipeline</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Sector</label>
            <Select value={urlFilters.sector} onValueChange={(value) => updateUrlFilter('sector', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sectors</SelectItem>
                <SelectItem value="renewable_energy">Renewable Energy</SelectItem>
                <SelectItem value="agriculture">Agriculture</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="infrastructure">Infrastructure</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Country</label>
            <Select value={urlFilters.country} onValueChange={(value) => updateUrlFilter('country', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                <SelectItem value="KEN">Kenya</SelectItem>
                <SelectItem value="NGA">Nigeria</SelectItem>
                <SelectItem value="GHA">Ghana</SelectItem>
                <SelectItem value="ZAF">South Africa</SelectItem>
                <SelectItem value="ETH">Ethiopia</SelectItem>
                <SelectItem value="MAR">Morocco</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Risk Level</label>
            <Select value={urlFilters.riskLevel} onValueChange={(value) => updateUrlFilter('riskLevel', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="low">Low Risk</SelectItem>
                <SelectItem value="medium">Medium Risk</SelectItem>
                <SelectItem value="high">High Risk</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </PageSection>

      {/* Search and Advanced Filters */}
      <PageSection>
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 text-muted-foreground transform -translate-y-1/2" />
              <Input
                placeholder="Search projects, descriptions, keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowAdvancedFilters(true)}
              className="flex items-center space-x-2"
            >
              <Filter className="h-4 w-4" />
              <span>Advanced</span>
            </Button>
            {(Object.values(urlFilters).some(v => v !== 'all' && v !== '') || 
              Object.values(filters).some(v => Array.isArray(v) ? v.length > 0 : v !== defaultFilters[v as keyof FilterState]) ||
              searchQuery) && (
              <Button variant="outline" onClick={clearAllFilters}>
                Clear All
              </Button>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Sort by:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="latest">Latest</SelectItem>
                  <SelectItem value="readiness">Highest Readiness</SelectItem>
                  <SelectItem value="risk">Lowest Risk</SelectItem>
                  <SelectItem value="funding">Largest Funding</SelectItem>
                  <SelectItem value="irr">Highest IRR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button variant="outline" onClick={() => handleExport('csv')}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            
            <Button variant="outline" onClick={refetch}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </PageSection>

      {/* Results */}
      <PageSection>
        {filteredProjects.length === 0 ? (
          <NoResults onClearFilters={clearAllFilters} />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {filteredProjects.length} of {projects?.length || 0} projects
              </p>
              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  List
                </Button>
              </div>
            </div>

            <div className={
              viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                : "space-y-4"
            }>
              {filteredProjects.map((project: any) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onCompare={handleCompare}
                  onViewDetails={(id) => console.log('View details', id)}
                  onExpressInterest={(id) => console.log('Express interest', id)}
                  isComparing={compareProjects.some((p: any) => p.id === project.id)}
                />
              ))}
            </div>
          </div>
        )}
      </PageSection>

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
        onApplyFilters={() => setShowAdvancedFilters(false)}
        onClearFilters={() => setFilters(defaultFilters)}
        onSaveAsView={() => console.log('Save as view')}
      />

      {/* Compare Drawer */}
      <CompareDrawer
        isOpen={showCompareDrawer}
        onClose={() => setShowCompareDrawer(false)}
        projects={compareProjects}
        onRemoveProject={(id) => setCompareProjects(prev => prev.filter(p => p.id !== id))}
        onExportCompare={handleExport}
      />
    </div>
  );
}
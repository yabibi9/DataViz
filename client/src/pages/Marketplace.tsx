import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import ProjectCard from "@/components/ProjectCard";
import ProjectModal from "@/components/ProjectModal";
import SearchBar from "@/components/SearchBar";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useEnhancedToast } from "@/hooks/use-toast-enhanced";
import { apiRequest } from "@/lib/queryClient";
import { type Project } from "@shared/schema";

export default function Marketplace() {
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedSector, setSelectedSector] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const { showInvestmentSuccess, showError } = useEnhancedToast();
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects", { country: selectedCountry, sector: selectedSector, search: searchQuery }],
  });

  const investmentMutation = useMutation({
    mutationFn: async (data: { projectId: string; amount: number }) => {
      return apiRequest("/api/portfolio", {
        method: "POST",
        body: {
          userId: "sample-user-id", // In real app, get from auth context
          projectId: data.projectId,
          investmentAmount: data.amount.toString(),
          status: "active"
        }
      });
    },
    onSuccess: (_, variables) => {
      const project = (projects as Project[] | undefined)?.find(p => p.id === variables.projectId);
      if (project) {
        showInvestmentSuccess(project.title, variables.amount);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setSelectedProject(null);
    },
    onError: () => {
      showError("Investment failed. Please try again.");
    }
  });

  const handleViewDetails = (project: Project) => {
    setSelectedProject(project);
  };

  const handleInvestment = (projectId: string, amount: number) => {
    investmentMutation.mutate({ projectId, amount });
  };

  const handleFilterToggle = (filter: string) => {
    setActiveFilters(prev =>
      prev.includes(filter)
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  // Apply active filters to projects
  const filteredProjects = (projects as Project[] | undefined)?.filter(project => {
    if (activeFilters.length === 0) return true;
    
    return activeFilters.some(filter => {
      switch (filter) {
        case "Investment Ready": return project.stage === "Investment Ready";
        case "Blended Finance": return project.blendedFinance;
        case "High Impact": return project.progress >= 80;
        case "Low Risk": return project.riskRating.startsWith("A");
        case "Quick Deploy": return parseInt(project.timeline) <= 24;
        default: return true;
      }
    });
  }) || [];

  const filterTags = ["Investment Ready", "Blended Finance", "High Impact", "Low Risk", "Quick Deploy"];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <LoadingSpinner size="lg" className="mx-auto mb-4" />
            <div className="text-gray-600">Loading investment projects...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-6">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <SearchBar
              placeholder="Search projects by name, sector, or country..."
              value={searchQuery}
              onChange={setSearchQuery}
              className="flex-1"
            />
            <div className="flex gap-3">
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Countries</option>
                <option value="ghana">Ghana</option>
                <option value="kenya">Kenya</option>
                <option value="nigeria">Nigeria</option>
                <option value="rwanda">Rwanda</option>
              </select>
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Sectors</option>
                <option value="Renewable Energy">Renewable Energy</option>
                <option value="Agriculture">Agriculture</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Technology">Technology</option>
              </select>
              <button className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <SlidersHorizontal size={20} />
              </button>
            </div>
          </div>

          {/* Quick Filter Tags */}
          <div className="flex flex-wrap gap-2">
            {filterTags.map((tag) => (
              <button
                key={tag}
                onClick={() => handleFilterToggle(tag)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  activeFilters.includes(tag)
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-700"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex justify-between items-center">
          <div className="text-gray-600">
            Showing {filteredProjects.length} of {(projects as Project[] | undefined)?.length || 0} projects
            {activeFilters.length > 0 && (
              <span className="ml-2 text-blue-600">
                ({activeFilters.length} filter{activeFilters.length > 1 ? 's' : ''} applied)
              </span>
            )}
          </div>
          {activeFilters.length > 0 && (
            <button
              onClick={() => setActiveFilters([])}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProjects.map((project: Project) => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onViewDetails={handleViewDetails}
            />
          ))}
        </div>

        {!filteredProjects.length && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No projects found matching your criteria.</div>
            <div className="text-gray-400 text-sm mt-2">Try adjusting your search or filters.</div>
          </div>
        )}

        {/* Project Modal */}
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            isOpen={!!selectedProject}
            onClose={() => setSelectedProject(null)}
            onInvest={handleInvestment}
          />
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Target, DollarSign, Shield, Users, BarChart3, ArrowUpRight } from "lucide-react";
import RiskMetricCard from "@/components/RiskMetricCard";
import ProjectCard from "@/components/ProjectCard";
import ProjectModal from "@/components/ProjectModal";
import { useEnhancedToast } from "@/hooks/use-toast-enhanced";
import { apiRequest } from "@/lib/queryClient";
import { type Project } from "@shared/schema";

export default function Dashboard() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { showInvestmentSuccess, showError } = useEnhancedToast();
  const queryClient = useQueryClient();

  const { data: marketData } = useQuery({
    queryKey: ["/api/market-data"],
  });

  const { data: riskMetrics } = useQuery({
    queryKey: ["/api/risk-metrics"],
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
  });

  const featuredProjects = (projects as Project[] | undefined)?.filter((p: Project) => p.stage === "Investment Ready") || [];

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
      const project = featuredProjects.find(p => p.id === variables.projectId);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-8">
        {/* Hero Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Target size={32} />
              <span className="text-blue-200 text-sm">Active Projects</span>
            </div>
            <div className="text-3xl font-bold mb-2">{(marketData as any)?.totalProjects || 0}</div>
            <div className="text-blue-200">Investment opportunities</div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <DollarSign size={32} />
              <span className="text-green-200 text-sm">Total Capital</span>
            </div>
            <div className="text-3xl font-bold mb-2">{(marketData as any)?.totalFunding || "$0"}</div>
            <div className="text-green-200">Funding facilitated</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Shield size={32} />
              <span className="text-purple-200 text-sm">Risk Reduction</span>
            </div>
            <div className="text-3xl font-bold mb-2">{(marketData as any)?.avgRiskReduction || "0%"}</div>
            <div className="text-purple-200">Average improvement</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Users size={32} />
              <span className="text-yellow-200 text-sm">Network</span>
            </div>
            <div className="text-3xl font-bold mb-2">{(marketData as any)?.investorNetwork || 0}</div>
            <div className="text-yellow-200">Active investors</div>
          </div>
        </div>

        {/* Risk Analysis Dashboard */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <BarChart3 className="mr-3 text-blue-600" size={24} />
            Real-time Risk Analysis
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(riskMetrics as any[])?.map((metric: any) => (
              <RiskMetricCard key={metric.category} metric={metric} />
            ))}
          </div>
        </div>

        {/* Regional Performance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Investment Flow by Region</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                  <div>
                    <p className="font-medium text-gray-800">West Africa</p>
                    <p className="text-sm text-gray-600">Ghana, Nigeria, Senegal</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">$3.2B</p>
                  <p className="text-sm text-green-600">+15.3%</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  <div>
                    <p className="font-medium text-gray-800">East Africa</p>
                    <p className="text-sm text-gray-600">Kenya, Rwanda, Tanzania</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">$2.8B</p>
                  <p className="text-sm text-green-600">+22.1%</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                  <div>
                    <p className="font-medium text-gray-800">Southern Africa</p>
                    <p className="text-sm text-gray-600">South Africa, Botswana</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">$2.4B</p>
                  <p className="text-sm text-green-600">+8.7%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Top Performing Sectors</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-yellow-600">☀️</span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Renewable Energy</span>
                </div>
                <span className="text-sm font-bold text-green-600">+18.5%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-green-600">🌾</span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Agriculture</span>
                </div>
                <span className="text-sm font-bold text-green-600">+14.2%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600">🏗️</span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Infrastructure</span>
                </div>
                <span className="text-sm font-bold text-green-600">+12.8%</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-purple-600">💻</span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Technology</span>
                </div>
                <span className="text-sm font-bold text-green-600">+25.1%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Featured Projects */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Investment-Ready Projects</h3>
            <Link 
              href="/marketplace" 
              className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
            >
              View All <ArrowUpRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredProjects.slice(0, 2).map((project: Project) => (
              <ProjectCard 
                key={project.id} 
                project={project} 
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        </div>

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

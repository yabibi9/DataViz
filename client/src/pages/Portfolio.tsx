import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PieChart, TrendingUp, DollarSign, Target, BarChart3, Eye, Download, AlertCircle } from "lucide-react";
import ProjectModal from "@/components/ProjectModal";
import { type Project, type PortfolioInvestment } from "@shared/schema";

export default function Portfolio() {
  const [userId] = useState("sample-user-id"); // In real app, get from auth context
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const { data: portfolioInvestments } = useQuery({
    queryKey: ["/api/portfolio", userId],
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
  });

  const investments = portfolioInvestments as PortfolioInvestment[] | undefined;
  const allProjects = projects as Project[] | undefined;

  // Get invested projects
  const investedProjects = allProjects?.filter(project =>
    investments?.some(inv => inv.projectId === project.id)
  ) || [];

  // Calculate actual portfolio metrics from real data
  const actualPortfolioMetrics = {
    totalInvested: investments?.reduce((sum, inv) => sum + parseFloat(inv.investmentAmount), 0) || 0,
    activeInvestments: investments?.filter(inv => inv.status === "active").length || 0,
    completedInvestments: investments?.filter(inv => inv.status === "completed").length || 0,
  };

  // Sample portfolio data for demonstration
  const portfolioMetrics = {
    totalInvested: "$2.4M",
    totalValue: "$2.8M",
    totalReturn: "+16.7%",
    activeInvestments: 8,
    completedInvestments: 3,
    totalImpact: {
      jobsCreated: 1250,
      peopleServed: 45000,
      co2Reduced: "125,000 tons"
    }
  };

  const performanceData = [
    { name: "Renewable Energy", allocation: 35, value: "$980K", return: "+18.2%" },
    { name: "Agriculture", allocation: 25, value: "$700K", return: "+14.8%" },
    { name: "Infrastructure", allocation: 20, value: "$560K", return: "+15.3%" },
    { name: "Technology", allocation: 20, value: "$560K", return: "+19.1%" }
  ];

  const recentActivity = [
    { type: "Investment", project: "Ghana Solar Farm", amount: "$250K", date: "2 days ago", status: "Completed" },
    { type: "Return", project: "Kenya Agriculture", amount: "$35K", date: "1 week ago", status: "Received" },
    { type: "Investment", project: "Rwanda Digital Hub", amount: "$180K", date: "2 weeks ago", status: "Processing" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-6">
        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <DollarSign size={32} />
              <span className="text-blue-200 text-sm">Total Invested</span>
            </div>
            <div className="text-3xl font-bold mb-2">
              ${actualPortfolioMetrics.totalInvested.toLocaleString()}
            </div>
            <div className="text-blue-200">Capital deployed</div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp size={32} />
              <span className="text-green-200 text-sm">Current Value</span>
            </div>
            <div className="text-3xl font-bold mb-2">{portfolioMetrics.totalValue}</div>
            <div className="text-green-200">Portfolio value</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <BarChart3 size={32} />
              <span className="text-purple-200 text-sm">Total Return</span>
            </div>
            <div className="text-3xl font-bold mb-2">{portfolioMetrics.totalReturn}</div>
            <div className="text-purple-200">Overall performance</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Target size={32} />
              <span className="text-yellow-200 text-sm">Active</span>
            </div>
            <div className="text-3xl font-bold mb-2">{actualPortfolioMetrics.activeInvestments}</div>
            <div className="text-yellow-200">Investments</div>
          </div>
        </div>

        {/* Allocation and Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <PieChart className="mr-2 text-blue-600" size={20} />
              Sector Allocation
            </h3>
            <div className="space-y-4">
              {performanceData.map((sector) => (
                <div key={sector.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700">{sector.name}</span>
                    <div className="text-right">
                      <div className="font-bold text-gray-800">{sector.value}</div>
                      <div className="text-sm text-green-600">{sector.return}</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${sector.allocation}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-600">{sector.allocation}% allocation</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Impact Summary</h3>
            <div className="space-y-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-700 mb-2">
                  {portfolioMetrics.totalImpact.jobsCreated.toLocaleString()}
                </div>
                <div className="text-green-600 font-medium">Jobs Created</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-xl font-bold text-blue-700 mb-1">
                    {portfolioMetrics.totalImpact.peopleServed.toLocaleString()}
                  </div>
                  <div className="text-xs text-blue-600">People Served</div>
                </div>
                
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-xl font-bold text-purple-700 mb-1">
                    {portfolioMetrics.totalImpact.co2Reduced}
                  </div>
                  <div className="text-xs text-purple-600">CO2 Reduced</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Investments */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Your Investments</h3>
          {investedProjects.length > 0 ? (
            <div className="space-y-4">
              {investedProjects.map((project) => {
                const investment = investments?.find(inv => inv.projectId === project.id);
                return (
                  <div key={project.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-xl">
                          {project.sector === "Renewable Energy" && "☀️"}
                          {project.sector === "Agriculture" && "🌾"}
                          {project.sector === "Infrastructure" && "🚛"}
                          {project.sector === "Technology" && "📡"}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">{project.title}</div>
                        <div className="text-sm text-gray-600">{project.country} • {project.sector}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-bold text-gray-800">
                          ${investment ? parseFloat(investment.investmentAmount).toLocaleString() : 'N/A'}
                        </div>
                        <div className="text-sm text-gray-600">
                          {investment?.investmentDate ? new Date(investment.investmentDate).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedProject(project)}
                        className="p-2 text-gray-400 hover:text-blue-600"
                      >
                        <Eye size={20} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="text-gray-400" size={32} />
              </div>
              <div className="text-gray-500 text-lg mb-2">No investments yet</div>
              <div className="text-gray-400 text-sm">Start investing in African development projects to build your portfolio.</div>
            </div>
          )}
        </div>

        {/* Project Modal */}
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            isOpen={!!selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </div>
    </div>
  );
}

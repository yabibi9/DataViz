import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PieChart, TrendingUp, DollarSign, Target, BarChart3 } from "lucide-react";
import { type Project } from "@shared/schema";

export default function Portfolio() {
  const [userId] = useState("sample-user-id"); // In real app, get from auth context

  const { data: portfolioInvestments } = useQuery({
    queryKey: ["/api/portfolio", userId],
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
  });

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
            <div className="text-3xl font-bold mb-2">{portfolioMetrics.totalInvested}</div>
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
            <div className="text-3xl font-bold mb-2">{portfolioMetrics.activeInvestments}</div>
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

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === "Investment" ? "bg-blue-500" : "bg-green-500"
                  }`}></div>
                  <div>
                    <div className="font-medium text-gray-800">
                      {activity.type} - {activity.project}
                    </div>
                    <div className="text-sm text-gray-600">{activity.date}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-800">{activity.amount}</div>
                  <div className={`text-sm ${
                    activity.status === "Completed" ? "text-green-600" :
                    activity.status === "Received" ? "text-blue-600" : "text-yellow-600"
                  }`}>
                    {activity.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

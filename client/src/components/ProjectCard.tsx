import { MapPin, Download } from "lucide-react";
import { type Project } from "@shared/schema";

interface ProjectCardProps {
  project: Project;
  onViewDetails: (project: Project) => void;
}

export default function ProjectCard({ project, onViewDetails }: ProjectCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Verified":
        return "bg-green-100 text-green-800";
      case "Under Review":
        return "bg-yellow-100 text-yellow-800";
      case "In Progress":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskRatingColor = (rating: string) => {
    if (rating.startsWith("A")) {
      return "text-green-600";
    }
    return "text-yellow-600";
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white text-xl">
                {project.sector === "Renewable Energy" && "☀️"}
                {project.sector === "Agriculture" && "🌾"}
                {project.sector === "Infrastructure" && "🚛"}
                {project.sector === "Technology" && "📡"}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">{project.title}</h3>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin size={14} className="mr-1" />
                {project.country}
              </div>
            </div>
          </div>
          <div className="text-right">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
              {project.status}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
            {project.sector}
          </span>
          {project.blendedFinance && (
            <span className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm ml-2">
              Blended Finance
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Funding Required</p>
            <p className="font-bold text-blue-600">{project.fundingRequired}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Risk Rating</p>
            <p className={`font-bold ${getRiskRatingColor(project.riskRating)}`}>
              {project.riskRating}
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

        <div className="border-t border-gray-200 pt-4">
          <h4 className="font-semibold text-gray-800 mb-2">Impact Metrics</h4>
          <div className="grid grid-cols-1 gap-2">
            {project.impact && typeof project.impact === 'object' && 
             Object.entries(project.impact as Record<string, string | number>).map(([key, value]) => (
              <div key={key} className="flex justify-between text-sm">
                <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                <span className="font-medium">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button 
            onClick={() => onViewDetails(project)}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            View Details
          </button>
          <button 
            title="Download Project Details"
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

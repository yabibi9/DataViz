/**
 * Project Card - Compact, decision-grade project display
 */
import React from 'react';
import { CheckCircle, AlertTriangle, Info, TrendingUp } from 'lucide-react';

export interface ProjectCardData {
  id: string;
  title: string;
  status: 'Investment Ready' | 'Due Diligence' | 'Pipeline' | 'Blended Finance';
  country: string;
  sector: string;
  fundingNeeded: string;
  timeline: string;
  expectedIRR: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  readinessScore: number;
  afroriskRating: number;
  flags: {
    dataVetted: boolean;
    hedgeAvailable: boolean;
    permitsInHand: boolean;
  };
  ticketSize: number;
  selected?: boolean;
}

interface ProjectCardProps {
  project: ProjectCardData;
  onViewDetails: (id: string) => void;
  onExpressInterest: (id: string) => void;
  onCompare: (id: string) => void;
  onSelect?: (id: string, selected: boolean) => void;
  showCompareButton?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onViewDetails,
  onExpressInterest,
  onCompare,
  onSelect,
  showCompareButton = false
}) => {
  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Investment Ready':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Due Diligence':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pipeline':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Blended Finance':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskBadgeStyle = (risk: string) => {
    switch (risk) {
      case 'Low':
        return 'text-green-700 bg-green-50';
      case 'Medium':
        return 'text-yellow-700 bg-yellow-50';
      case 'High':
        return 'text-red-700 bg-red-50';
      default:
        return 'text-gray-700 bg-gray-50';
    }
  };

  const getAfroriskColor = (rating: number) => {
    if (rating >= 80) return 'bg-green-600';
    if (rating >= 60) return 'bg-blue-600';
    if (rating >= 40) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  return (
    <article 
      className="project-card bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3 hover:shadow-md transition-shadow"
      data-readiness={project.readinessScore}
      data-risk={project.riskLevel.toLowerCase()}
      data-ticket={project.ticketSize}
    >
      {/* Header */}
      <header className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-start space-x-3">
            {showCompareButton && onSelect && (
              <input
                type="checkbox"
                checked={project.selected || false}
                onChange={(e) => onSelect(project.id, e.target.checked)}
                className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            )}
            <h3 className="font-semibold text-gray-900 text-base leading-tight">{project.title}</h3>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getStatusBadgeStyle(project.status)}`}>
          {project.status}
        </span>
      </header>

      {/* Meta pills */}
      <div className="flex gap-2 flex-wrap">
        <span className="pill bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs border border-blue-200">
          🇳🇬 {project.country}
        </span>
        <span className="pill bg-gray-50 text-gray-700 px-2 py-1 rounded-full text-xs border border-gray-200">
          {project.sector}
        </span>
      </div>

      {/* Stats Grid */}
      <ul className="stats grid grid-cols-2 lg:grid-cols-5 gap-2 p-0 m-0 list-none">
        <li className="bg-gray-50 border border-gray-200 rounded-lg p-2">
          <label className="block text-xs text-gray-600 mb-1">Funding</label>
          <strong className="text-sm font-semibold text-gray-900">{project.fundingNeeded}</strong>
        </li>
        <li className="bg-gray-50 border border-gray-200 rounded-lg p-2">
          <label className="block text-xs text-gray-600 mb-1">Timeline</label>
          <strong className="text-sm font-semibold text-gray-900">{project.timeline}</strong>
        </li>
        <li className="bg-gray-50 border border-gray-200 rounded-lg p-2">
          <label className="block text-xs text-gray-600 mb-1">Expected IRR</label>
          <strong className="text-sm font-semibold text-gray-900">{project.expectedIRR}</strong>
        </li>
        <li className="bg-gray-50 border border-gray-200 rounded-lg p-2">
          <label className="block text-xs text-gray-600 mb-1">Risk</label>
          <strong className={`text-sm font-semibold px-2 py-1 rounded ${getRiskBadgeStyle(project.riskLevel)}`}>
            {project.riskLevel}
          </strong>
        </li>
        <li className="readiness bg-gray-50 border border-gray-200 rounded-lg p-2 lg:col-span-1 col-span-2">
          <label className="block text-xs text-gray-600 mb-1">Readiness</label>
          <div className="flex items-center space-x-2">
            <div className="bar flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <span 
                className="block h-full bg-blue-500 transition-all duration-500"
                style={{ width: `${project.readinessScore}%` }}
              />
            </div>
            <strong className="text-sm font-semibold text-gray-900">{project.readinessScore}%</strong>
          </div>
        </li>
      </ul>

      {/* Flags and Rating */}
      <div className="flags flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2 flex-wrap">
          {project.flags.dataVetted && (
            <span className="flag flex items-center space-x-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded">
              <CheckCircle size={12} />
              <span>Data-Vetted</span>
            </span>
          )}
          {project.flags.hedgeAvailable && (
            <span className="flag flex items-center space-x-1 text-xs text-blue-700 bg-blue-50 px-2 py-1 rounded">
              <TrendingUp size={12} />
              <span>Hedge Available</span>
            </span>
          )}
          {project.flags.permitsInHand && (
            <span className="flag flex items-center space-x-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded">
              <CheckCircle size={12} />
              <span>Permits In-Hand</span>
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <span 
            className={`badge rating text-white px-2 py-1 rounded-lg text-xs font-medium ${getAfroriskColor(project.afroriskRating)}`}
            title="AfroRisk proprietary rating based on 8-pillar analysis"
          >
            AfroRisk {project.afroriskRating}
          </span>
        </div>
      </div>

      {/* Footer Actions */}
      <footer className="flex gap-2 pt-2">
        {showCompareButton && (
          <button
            onClick={() => onCompare(project.id)}
            className="btn ghost px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Compare
          </button>
        )}
        <button
          onClick={() => onViewDetails(project.id)}
          className="btn flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          View Details
        </button>
        <button
          onClick={() => onExpressInterest(project.id)}
          className="btn primary px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Express Interest
        </button>
      </footer>
    </article>
  );
};

export default ProjectCard;
/**
 * Comparison Modal - Side-by-side project comparison
 */
import React from 'react';
import { X, Download, CheckCircle, AlertTriangle } from 'lucide-react';
import { ProjectCardData } from './ProjectCard';

interface ComparisonModalProps {
  projects: ProjectCardData[];
  isOpen: boolean;
  onClose: () => void;
  onExport: (format: 'csv' | 'xlsx' | 'pdf') => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({
  projects,
  isOpen,
  onClose,
  onExport
}) => {
  if (!isOpen || projects.length === 0) return null;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'High': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getAfroriskColor = (rating: number) => {
    if (rating >= 80) return 'text-green-600';
    if (rating >= 60) return 'text-blue-600';
    if (rating >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Project Comparison</h2>
            <p className="text-sm text-gray-600">{projects.length} projects selected</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Download size={18} className="text-gray-500" />
              <select 
                onChange={(e) => onExport(e.target.value as 'csv' | 'xlsx' | 'pdf')}
                className="text-sm border border-gray-300 rounded-lg px-3 py-1"
                defaultValue=""
              >
                <option value="" disabled>Export</option>
                <option value="csv">CSV</option>
                <option value="xlsx">Excel</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-auto">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="text-left py-4 px-6 font-medium text-gray-900 border-r border-gray-200 min-w-[200px]">
                  Criteria
                </th>
                {projects.map((project, index) => (
                  <th key={project.id} className="text-left py-4 px-6 min-w-[250px]">
                    <div>
                      <div className="font-semibold text-gray-900 mb-1">{project.title}</div>
                      <div className="text-xs text-gray-600">{project.country} • {project.sector}</div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Status */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Status
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                      project.status === 'Investment Ready' ? 'bg-green-100 text-green-800' :
                      project.status === 'Due Diligence' ? 'bg-blue-100 text-blue-800' :
                      project.status === 'Pipeline' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {project.status}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Funding Needed */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Funding Needed
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    <span className="text-lg font-bold text-blue-600">{project.fundingNeeded}</span>
                  </td>
                ))}
              </tr>

              {/* Timeline */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Timeline
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    <span className="font-semibold">{project.timeline}</span>
                  </td>
                ))}
              </tr>

              {/* Expected IRR */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Expected IRR
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    <span className="text-lg font-bold text-green-600">{project.expectedIRR}</span>
                  </td>
                ))}
              </tr>

              {/* Risk Level */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Risk Level
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    <span className={`font-bold ${getRiskColor(project.riskLevel)}`}>
                      {project.riskLevel}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Readiness Score */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Readiness Score
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${project.readinessScore}%` }}
                        />
                      </div>
                      <span className="font-bold text-sm">{project.readinessScore}%</span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* AfroRisk Rating */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  AfroRisk Rating
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    <span className={`text-2xl font-bold ${getAfroriskColor(project.afroriskRating)}`}>
                      {project.afroriskRating}
                    </span>
                    <span className="text-sm text-gray-600 ml-1">/100</span>
                  </td>
                ))}
              </tr>

              {/* Data Vetted */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Data Vetted
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    {project.flags.dataVetted ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <AlertTriangle className="text-gray-400" size={20} />
                    )}
                  </td>
                ))}
              </tr>

              {/* Hedge Available */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Hedge Available
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    {project.flags.hedgeAvailable ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <AlertTriangle className="text-gray-400" size={20} />
                    )}
                  </td>
                ))}
              </tr>

              {/* Permits In Hand */}
              <tr className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900 border-r border-gray-200">
                  Permits In Hand
                </td>
                {projects.map(project => (
                  <td key={project.id} className="py-4 px-6">
                    {project.flags.permitsInHand ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <AlertTriangle className="text-gray-400" size={20} />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Compare up to 5 projects side-by-side to make informed investment decisions
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Close Comparison
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;
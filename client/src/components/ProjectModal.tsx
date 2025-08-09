import { useState } from "react";
import { X, Download, DollarSign, Clock, Shield, MapPin, Users, TrendingUp } from "lucide-react";
import { type Project } from "@shared/schema";

interface ProjectModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
  onInvest?: (projectId: string, amount: number) => void;
}

export default function ProjectModal({ project, isOpen, onClose, onInvest }: ProjectModalProps) {
  const [investmentAmount, setInvestmentAmount] = useState(0);
  const [showInvestForm, setShowInvestForm] = useState(false);

  if (!isOpen) return null;

  const handleInvestment = () => {
    if (onInvest && investmentAmount > 0) {
      onInvest(project.id, investmentAmount);
      setShowInvestForm(false);
      setInvestmentAmount(0);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Verified": return "bg-green-100 text-green-800";
      case "Under Review": return "bg-yellow-100 text-yellow-800";
      case "In Progress": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskColor = (rating: string) => {
    if (rating.startsWith("A")) return "text-green-600";
    if (rating.startsWith("B")) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{project.title}</h2>
            <div className="flex items-center mt-2 space-x-4">
              <div className="flex items-center text-gray-600">
                <MapPin size={16} className="mr-1" />
                {project.country}
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
                {project.status}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <DollarSign className="text-blue-600 mr-2" size={20} />
                <span className="text-sm text-blue-600 font-medium">Funding Required</span>
              </div>
              <div className="text-2xl font-bold text-blue-800">{project.fundingRequired}</div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <TrendingUp className="text-green-600 mr-2" size={20} />
                <span className="text-sm text-green-600 font-medium">Expected Return</span>
              </div>
              <div className="text-2xl font-bold text-green-800">{project.expectedReturn}</div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Shield className="text-purple-600 mr-2" size={20} />
                <span className="text-sm text-purple-600 font-medium">Risk Rating</span>
              </div>
              <div className={`text-2xl font-bold ${getRiskColor(project.riskRating)}`}>
                {project.riskRating}
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Clock className="text-yellow-600 mr-2" size={20} />
                <span className="text-sm text-yellow-600 font-medium">Timeline</span>
              </div>
              <div className="text-2xl font-bold text-yellow-800">{project.timeline}</div>
            </div>
          </div>

          {/* Project Description */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Project Overview</h3>
            <p className="text-gray-600 leading-relaxed">
              {project.description || `${project.title} is a ${project.sector.toLowerCase()} project in ${project.country} focused on sustainable development and positive impact.`}
            </p>
          </div>

          {/* Sector & Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold text-gray-800 mb-3">Project Details</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sector:</span>
                  <span className="font-medium">{project.sector}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Stage:</span>
                  <span className="font-medium">{project.stage}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Blended Finance:</span>
                  <span className="font-medium">{project.blendedFinance ? "Available" : "Not Available"}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-800 mb-3">Project Readiness</h4>
              <div className="mb-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${project.progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Impact Metrics */}
          <div>
            <h4 className="font-bold text-gray-800 mb-4 flex items-center">
              <Users className="mr-2 text-blue-600" size={20} />
              Expected Impact
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {project.impact && typeof project.impact === 'object' &&
                Object.entries(project.impact as Record<string, string | number>).map(([key, value]) => (
                  <div key={key} className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-xl font-bold text-gray-800">{String(value)}</div>
                  </div>
                ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="border-t border-gray-200 pt-6">
            {!showInvestForm ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowInvestForm(true)}
                  className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Invest in this Project
                </button>
                <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                  <Download size={20} className="inline mr-2" />
                  Download Details
                </button>
                <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                  Contact Developer
                </button>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-bold text-gray-800 mb-4">Investment Amount</h4>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex-1">
                    <input
                      type="number"
                      placeholder="Enter amount (USD)"
                      value={investmentAmount || ""}
                      onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="text-gray-600">USD</div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleInvestment}
                    disabled={investmentAmount <= 0}
                    className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:bg-gray-300"
                  >
                    Confirm Investment
                  </button>
                  <button
                    onClick={() => {
                      setShowInvestForm(false);
                      setInvestmentAmount(0);
                    }}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
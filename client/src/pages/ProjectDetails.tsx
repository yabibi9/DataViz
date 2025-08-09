import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Shield, 
  Download,
  Bookmark,
  Share2,
  Heart,
  Building2,
  Users,
  FileText,
  Clock,
  Target,
  Zap
} from 'lucide-react';
import { useProjectQuery } from '../hooks/useProjects';
import { Skeleton } from '../components/common/LoadingSkeleton';
import DownloadButtons from '../components/common/DownloadButtons';
import { useToast } from '../hooks/useToast';

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [isBookmarked, setIsBookmarked] = useState(false);

  const { data: project, isLoading, error } = useProjectQuery(id!);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Target },
    { id: 'financials', label: 'Financials', icon: DollarSign },
    { id: 'risk', label: 'Risk Analysis', icon: Shield },
    { id: 'impact', label: 'Impact', icon: Heart },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'timeline', label: 'Timeline', icon: Clock },
    { id: 'stakeholders', label: 'Stakeholders', icon: Users }
  ];

  const handleExpressInterest = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        type: 'success',
        title: 'Interest Registered Successfully!',
        description: 'Our team will contact you within 24 hours with next steps.'
      });
    } catch (error) {
      toast({
        type: 'error',
        title: 'Failed to Register Interest',
        description: 'Please try again later.'
      });
    }
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast({
      type: 'success',
      title: isBookmarked ? 'Bookmark Removed' : 'Project Bookmarked',
      description: isBookmarked ? 'Removed from your bookmarks' : 'Added to your bookmarks'
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      type: 'success',
      title: 'Link Copied',
      description: 'Project link copied to clipboard'
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-8 w-64" />
        <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Project not found</div>
        <button
          onClick={() => navigate('/projects')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Projects</span>
        </button>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleBookmark}
            className={`p-2 rounded-lg transition-colors ${
              isBookmarked ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Bookmark size={20} fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={handleShare}
            className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Share2 size={20} />
          </button>
          <DownloadButtons
            csvFilename={`${project.title.replace(/\s+/g, '-').toLowerCase()}.csv`}
            getCsvData={() => [{
              Title: project.title,
              Country: project.country,
              Sector: project.sector,
              'Funding Required': project.fundingRequired,
              'Expected Return': project.expectedReturn,
              'Risk Level': project.riskLevel,
              Status: project.status,
              Timeline: project.timeline
            }]}
          />
        </div>
      </div>

      {/* Project Header */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800 mb-3">{project.title}</h1>
            <p className="text-gray-600 text-lg mb-4">{project.description}</p>
            
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center space-x-2 text-gray-600">
                <MapPin size={16} />
                <span>{project.country}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Building2 size={16} />
                <span>{project.sector}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Calendar size={16} />
                <span>{project.timeline}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            <span className={`
              px-4 py-2 text-sm font-medium rounded-full
              ${project.status === 'Investment Ready' ? 'bg-green-100 text-green-800' : ''}
              ${project.status === 'Due Diligence' ? 'bg-yellow-100 text-yellow-800' : ''}
              ${project.status === 'Blended Finance' ? 'bg-blue-100 text-blue-800' : ''}
            `}>
              {project.status}
            </span>
            <span className={`
              px-3 py-1 text-xs font-medium rounded-full capitalize
              ${project.riskLevel === 'low' ? 'bg-green-100 text-green-700' : ''}
              ${project.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' : ''}
              ${project.riskLevel === 'high' ? 'bg-red-100 text-red-700' : ''}
            `}>
              {project.riskLevel} risk
            </span>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-6">
            <div>
              <p className="text-sm text-gray-500">Funding Required</p>
              <p className="text-2xl font-bold text-gray-800">
                ${(project.fundingRequired / 1000000).toFixed(1)}M
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Expected Return</p>
              <p className="text-2xl font-bold text-green-600">{project.expectedReturn}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Project Progress</p>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${project.progress}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{project.progress}%</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={handleExpressInterest}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2"
          >
            <Zap size={20} />
            <span>Express Interest</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors
                    ${activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Key Metrics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Investment</span>
                      <span className="font-medium">${(project.fundingRequired / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Funding Raised</span>
                      <span className="font-medium">${(project.fundingRaised / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Expected Return</span>
                      <span className="font-medium text-green-600">{project.expectedReturn}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Timeline</span>
                      <span className="font-medium">{project.timeline}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-4">Impact Highlights</h3>
                  <div className="space-y-3">
                    {Object.entries(project.impact).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Project Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags?.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'financials' && project.financial_details && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Financial Structure</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Project Cost</p>
                  <p className="text-2xl font-bold text-gray-800">
                    ${(project.financial_details.totalCost / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Equity Required</p>
                  <p className="text-2xl font-bold text-blue-800">
                    ${(project.financial_details.equityRequired / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Expected IRR</p>
                  <p className="text-2xl font-bold text-green-800">
                    {project.financial_details.expectedIRR}
                  </p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Payback Period</p>
                  <p className="text-2xl font-bold text-yellow-800">
                    {project.financial_details.paybackPeriod}
                  </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Debt Financing</p>
                  <p className="text-2xl font-bold text-purple-800">
                    ${(project.financial_details.debtFinancing / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">DSCR</p>
                  <p className="text-2xl font-bold text-red-800">
                    {project.financial_details.dscr}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'risk' && project.risk_assessment && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Risk Assessment</h3>
              <div className="space-y-4">
                {Object.entries(project.risk_assessment).map(([category, score]) => (
                  <div key={category} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-800 capitalize">
                        {category.replace(/([A-Z])/g, ' $1')} Risk
                      </span>
                      <span className="text-lg font-bold text-gray-800">{score}/10</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          score < 4 ? 'bg-green-500' : 
                          score < 7 ? 'bg-yellow-500' : 
                          'bg-red-500'
                        }`}
                        style={{ width: `${(score / 10) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'documents' && project.documents && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Project Documents</h3>
              <div className="space-y-3">
                {project.documents.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-3">
                      <FileText className="text-gray-400" size={20} />
                      <div>
                        <p className="font-medium text-gray-800">{doc.name}</p>
                        <p className="text-sm text-gray-600">{doc.size}</p>
                      </div>
                    </div>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors">
                      <Download size={16} />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'timeline' && project.timeline_milestones && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Project Timeline</h3>
              <div className="space-y-4">
                {project.timeline_milestones.map((milestone, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className={`
                      w-4 h-4 rounded-full flex-shrink-0
                      ${milestone.status === 'completed' ? 'bg-green-500' : ''}
                      ${milestone.status === 'in_progress' ? 'bg-blue-500' : ''}
                      ${milestone.status === 'pending' ? 'bg-gray-300' : ''}
                    `}></div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{milestone.phase}</p>
                      <p className="text-sm text-gray-600">{milestone.date}</p>
                    </div>
                    <span className={`
                      px-3 py-1 text-xs font-medium rounded-full capitalize
                      ${milestone.status === 'completed' ? 'bg-green-100 text-green-800' : ''}
                      ${milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : ''}
                      ${milestone.status === 'pending' ? 'bg-gray-100 text-gray-800' : ''}
                    `}>
                      {milestone.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'stakeholders' && project.stakeholders && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Key Stakeholders</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {project.stakeholders.map((stakeholder, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-2">{stakeholder.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{stakeholder.role}</p>
                    <p className="text-sm text-blue-600">{stakeholder.contact}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
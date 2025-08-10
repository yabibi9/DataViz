import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { 
  MapPin, 
  DollarSign, 
  Calendar, 
  TrendingUp,
  Shield,
  Zap,
  Eye,
  Plus,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Project } from './ProjectCard';

interface EnhancedProject extends Project {
  afroRiskScore: number; // 0-100
  confidence: number; // 0-100
  pillars: {
    country: number;
    policy: number;
    market: number;
    technical: number;
    counterparty: number;
    financial: number;
    fx: number;
    esg: number;
  };
}

interface ProjectCardEnhancedProps {
  project: EnhancedProject;
  onCompare: (projectId: string) => void;
  onViewDetails: (projectId: string) => void;
  onExpressInterest: (projectId: string) => void;
  isComparing?: boolean;
  scenario?: 'base' | 'hedged';
}

const riskColors = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
};

const sectorColors = {
  renewable_energy: 'bg-green-50 text-green-700',
  agriculture: 'bg-amber-50 text-amber-700',
  infrastructure: 'bg-blue-50 text-blue-700',
  technology: 'bg-purple-50 text-purple-700',
  healthcare: 'bg-pink-50 text-pink-700',
};

const pillarWeights = {
  country: 0.20,
  policy: 0.15,
  market: 0.10,
  technical: 0.15,
  counterparty: 0.15,
  financial: 0.10,
  fx: 0.10,
  esg: 0.05,
};

const pillarLabels = {
  country: 'Country',
  policy: 'Policy',
  market: 'Market',
  technical: 'Technical',
  counterparty: 'Counterparty',
  financial: 'Financial',
  fx: 'FX',
  esg: 'ESG',
};

export function ProjectCardEnhanced({
  project,
  onCompare,
  onViewDetails,
  onExpressInterest,
  isComparing = false,
  scenario = 'base'
}: ProjectCardEnhancedProps) {
  const [showPillars, setShowPillars] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-700 bg-green-50';
    if (score >= 6) return 'text-yellow-700 bg-yellow-50';
    return 'text-red-700 bg-red-50';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-700 bg-green-50';
    if (confidence >= 60) return 'text-yellow-700 bg-yellow-50';
    return 'text-red-700 bg-red-50';
  };

  return (
    <Card 
      className="group hover:shadow-lg transition-all duration-200 border-gray-200 hover:border-blue-200"
      data-readiness={project.readiness}
      data-risk={project.risk}
      data-ticket={project.fundingRequired}
      data-afr-score={project.afroRiskScore}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header with AfroRisk Score */}
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm leading-5">
              {project.title}
            </h3>
            <div className="flex items-center space-x-2">
              <Badge 
                variant="outline" 
                className={cn('text-xs font-medium', riskColors[project.risk])}
              >
                {project.risk} risk
              </Badge>
            </div>
          </div>

          {/* AfroRisk Rating & Confidence */}
          <div className="bg-gray-50 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">AfroRisk Score</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPillars(!showPillars)}
                  className="h-6 w-6 p-0"
                >
                  {showPillars ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </Button>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={cn('text-sm font-bold', getScoreColor(project.afroRiskScore / 10))}>
                  {(project.afroRiskScore / 10).toFixed(1)}/10
                </Badge>
                <Badge variant="outline" className={cn('text-xs', getConfidenceColor(project.confidence))}>
                  {project.confidence}% confidence
                </Badge>
              </div>
            </div>

            {/* Pillar breakdown */}
            {showPillars && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <div className="grid grid-cols-8 gap-1">
                  {Object.entries(project.pillars).map(([key, value]) => {
                    const contribution = value * pillarWeights[key as keyof typeof pillarWeights];
                    return (
                      <div key={key} className="text-center">
                        <div className="h-8 bg-gray-200 rounded-sm relative overflow-hidden">
                          <div 
                            className="bg-blue-500 absolute bottom-0 left-0 right-0 transition-all"
                            style={{ height: `${(value / 10) * 100}%` }}
                          />
                        </div>
                        <div className="text-xs font-medium mt-1">
                          {pillarLabels[key as keyof typeof pillarLabels]}
                        </div>
                        <div className="text-xs text-gray-500">
                          {value.toFixed(1)}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="text-xs text-gray-500 text-center">
                  Pillar scores (0-10) weighted by methodology
                </div>
              </div>
            )}
          </div>

          {/* Key metrics */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-3 w-3 text-gray-500" />
              <span className="font-medium text-gray-900">
                {formatCurrency(project.fundingRequired)}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-3 w-3 text-gray-500" />
              <span className="text-gray-600">{project.timeline} months</span>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-3 w-3 text-gray-500" />
              <span className="font-medium text-gray-900">{project.expectedIRR}% IRR</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-3 w-3 text-gray-500" />
              <span className="text-gray-600">{project.readiness}% ready</span>
            </div>
          </div>

          {/* Readiness progress */}
          <div className="space-y-1">
            <Progress value={project.readiness} className="h-2" />
            <div className="text-xs text-gray-500">Project Readiness</div>
          </div>

          {/* Pills */}
          <div className="flex flex-wrap gap-1">
            <Badge variant="outline" className="text-xs">
              <MapPin className="h-3 w-3 mr-1" />
              {project.country}
            </Badge>
            <Badge 
              variant="outline" 
              className={cn('text-xs', sectorColors[project.sector as keyof typeof sectorColors] || 'bg-gray-50 text-gray-700')}
            >
              {project.sector.replace('_', ' ')}
            </Badge>
          </div>

          {/* Status flags */}
          <div className="flex flex-wrap gap-1">
            {project.isDataVetted && (
              <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700">
                <Shield className="h-3 w-3 mr-1" />
                Data Vetted
              </Badge>
            )}
            {project.isHedgeAvailable && (
              <Badge variant="secondary" className="text-xs bg-green-50 text-green-700">
                <Zap className="h-3 w-3 mr-1" />
                Hedge Available
              </Badge>
            )}
            {project.hasPermits && (
              <Badge variant="secondary" className="text-xs bg-purple-50 text-purple-700">
                Permits In Hand
              </Badge>
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCompare(project.id)}
              className={cn(
                'flex-1 text-xs',
                isComparing && 'bg-blue-50 text-blue-700 border-blue-300'
              )}
            >
              <Plus className="h-3 w-3 mr-1" />
              {isComparing ? 'Comparing' : 'Compare'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewDetails(project.id)}
              className="flex-1 text-xs"
            >
              <Eye className="h-3 w-3 mr-1" />
              Details
            </Button>
          </div>

          <Button
            size="sm"
            onClick={() => onExpressInterest(project.id)}
            className="w-full text-xs font-medium"
          >
            Express Interest
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
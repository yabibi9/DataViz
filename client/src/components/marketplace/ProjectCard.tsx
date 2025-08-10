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
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Project {
  id: string;
  title: string;
  country: string;
  sector: string;
  fundingRequired: number;
  timeline: number; // months
  expectedIRR: number;
  risk: 'low' | 'medium' | 'high';
  readiness: number; // percentage
  isDataVetted: boolean;
  isHedgeAvailable: boolean;
  hasPermits: boolean;
}

interface ProjectCardProps {
  project: Project;
  onCompare: (projectId: string) => void;
  onViewDetails: (projectId: string) => void;
  onExpressInterest: (projectId: string) => void;
  isComparing?: boolean;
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

export function ProjectCard({
  project,
  onCompare,
  onViewDetails,
  onExpressInterest,
  isComparing = false
}: ProjectCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  };

  return (
    <Card 
      className="group hover:shadow-lg transition-all duration-200 border-gray-200 hover:border-blue-200"
      data-readiness={project.readiness}
      data-risk={project.risk}
      data-ticket={project.fundingRequired}
    >
      <CardContent className="p-4">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm leading-5">
              {project.title}
            </h3>
            <Badge 
              variant="outline" 
              className={cn('text-xs font-medium', riskColors[project.risk])}
            >
              {project.risk} risk
            </Badge>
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
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCompare(project.id);
              }}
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
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onViewDetails(project.id);
              }}
              className="flex-1 text-xs"
            >
              <Eye className="h-3 w-3 mr-1" />
              Details
            </Button>
          </div>

          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onExpressInterest(project.id);
            }}
            className="w-full text-xs font-medium"
          >
            Express Interest
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
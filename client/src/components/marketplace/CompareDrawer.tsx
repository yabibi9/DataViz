import { useState } from 'react';
import { X, Download, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Project } from './ProjectCard';

interface CompareDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onRemoveProject: (projectId: string) => void;
  onExportCompare: (format: string) => void;
}

export function CompareDrawer({
  isOpen,
  onClose,
  projects,
  onRemoveProject,
  onExportCompare
}: CompareDrawerProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[900px] sm:max-w-[900px]">
        <SheetHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <SheetTitle>Compare Projects ({projects.length})</SheetTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onExportCompare('csv')}
                className="flex items-center space-x-1"
              >
                <Download className="h-4 w-4" />
                <span>CSV</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onExportCompare('pdf')}
                className="flex items-center space-x-1"
              >
                <FileDown className="h-4 w-4" />
                <span>PDF</span>
              </Button>
            </div>
          </div>
        </SheetHeader>

        {projects.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <p className="text-lg font-medium">No projects selected</p>
              <p className="text-sm">Add projects to compare them side by side</p>
            </div>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Project</th>
                  {projects.map((project) => (
                    <th key={project.id} className="text-left py-3 px-4 min-w-[200px]">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 truncate">
                          {project.title}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveProject(project.id)}
                          className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Funding Required</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4 font-medium text-gray-900">
                      {formatCurrency(project.fundingRequired)}
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Timeline</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4 text-gray-900">
                      {project.timeline} months
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Expected IRR</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4 font-medium text-green-700">
                      {project.expectedIRR}%
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Risk Level</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4">
                      <Badge className={getRiskColor(project.risk)}>
                        {project.risk} risk
                      </Badge>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Readiness</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${project.readiness}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{project.readiness}%</span>
                      </div>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Country</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4">
                      <Badge variant="outline">{project.country}</Badge>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Sector</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4">
                      <Badge variant="outline">{project.sector.replace('_', ' ')}</Badge>
                    </td>
                  ))}
                </tr>
                
                <tr>
                  <td className="py-3 px-4 font-medium text-gray-700">Features</td>
                  {projects.map((project) => (
                    <td key={project.id} className="py-3 px-4">
                      <div className="space-y-1">
                        {project.isDataVetted && (
                          <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700 block w-fit">
                            Data Vetted
                          </Badge>
                        )}
                        {project.isHedgeAvailable && (
                          <Badge variant="secondary" className="text-xs bg-green-50 text-green-700 block w-fit">
                            Hedge Available
                          </Badge>
                        )}
                        {project.hasPermits && (
                          <Badge variant="secondary" className="text-xs bg-purple-50 text-purple-700 block w-fit">
                            Permits In Hand
                          </Badge>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
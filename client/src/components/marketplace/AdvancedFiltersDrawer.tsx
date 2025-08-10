import { useState } from 'react';
import { X, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface FilterState {
  sectors: string[];
  countries: string[];
  ticketMin: number;
  ticketMax: number;
  irrMin: number;
  irrMax: number;
  timelineMin: number;
  timelineMax: number;
  riskLevels: string[];
  readinessMin: number;
  statuses: string[];
  features: string[];
}

interface AdvancedFiltersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
  onSaveAsView: () => void;
}

const sectorOptions = [
  'renewable_energy',
  'agriculture', 
  'infrastructure',
  'technology',
  'healthcare',
  'manufacturing'
];

const countryOptions = [
  'KEN', 'NGA', 'GHA', 'ETH', 'MAR', 'ZAF', 'EGY', 'TUN', 'RWA', 'SEN'
];

const statusOptions = [
  'development',
  'construction', 
  'operational',
  'pipeline'
];

const featureOptions = [
  'data_vetted',
  'hedge_available',
  'permits_in_hand',
  'blended_finance'
];

const riskOptions = ['low', 'medium', 'high'];

export function AdvancedFiltersDrawer({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  onSaveAsView
}: AdvancedFiltersDrawerProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  const updateLocalFilters = (updates: Partial<FilterState>) => {
    const newFilters = { ...localFilters, ...updates };
    setLocalFilters(newFilters);
  };

  const handleArrayToggle = (
    array: string[], 
    value: string, 
    key: keyof Pick<FilterState, 'sectors' | 'countries' | 'riskLevels' | 'statuses' | 'features'>
  ) => {
    const newArray = array.includes(value) 
      ? array.filter(item => item !== value)
      : [...array, value];
    updateLocalFilters({ [key]: newArray });
  };

  const handleApply = () => {
    onFiltersChange(localFilters);
    onApplyFilters();
  };

  const handleClear = () => {
    const clearedFilters: FilterState = {
      sectors: [],
      countries: [],
      ticketMin: 0,
      ticketMax: 1000000000,
      irrMin: 0,
      irrMax: 30,
      timelineMin: 0,
      timelineMax: 60,
      riskLevels: [],
      readinessMin: 0,
      statuses: [],
      features: []
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
    onClearFilters();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[400px] sm:max-w-[400px]">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Advanced Filters</span>
            </SheetTitle>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          {/* Sectors */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Sectors</Label>
            <div className="grid grid-cols-2 gap-2">
              {sectorOptions.map(sector => (
                <div key={sector} className="flex items-center space-x-2">
                  <Checkbox
                    id={`sector-${sector}`}
                    checked={localFilters.sectors.includes(sector)}
                    onCheckedChange={() => 
                      handleArrayToggle(localFilters.sectors, sector, 'sectors')
                    }
                  />
                  <Label 
                    htmlFor={`sector-${sector}`}
                    className="text-xs cursor-pointer"
                  >
                    {sector.replace('_', ' ')}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Countries */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Countries</Label>
            <div className="grid grid-cols-3 gap-2">
              {countryOptions.map(country => (
                <div key={country} className="flex items-center space-x-2">
                  <Checkbox
                    id={`country-${country}`}
                    checked={localFilters.countries.includes(country)}
                    onCheckedChange={() => 
                      handleArrayToggle(localFilters.countries, country, 'countries')
                    }
                  />
                  <Label 
                    htmlFor={`country-${country}`}
                    className="text-xs cursor-pointer"
                  >
                    {country}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Funding Range */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Funding Required: {formatCurrency(localFilters.ticketMin)} - {formatCurrency(localFilters.ticketMax)}
            </Label>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Minimum: {formatCurrency(localFilters.ticketMin)}</Label>
                <Slider
                  value={[localFilters.ticketMin]}
                  onValueChange={([value]) => updateLocalFilters({ ticketMin: value })}
                  max={500000000}
                  step={1000000}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Maximum: {formatCurrency(localFilters.ticketMax)}</Label>
                <Slider
                  value={[localFilters.ticketMax]}
                  onValueChange={([value]) => updateLocalFilters({ ticketMax: value })}
                  max={1000000000}
                  step={10000000}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* IRR Range */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Expected IRR: {localFilters.irrMin}% - {localFilters.irrMax}%
            </Label>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Minimum: {localFilters.irrMin}%</Label>
                <Slider
                  value={[localFilters.irrMin]}
                  onValueChange={([value]) => updateLocalFilters({ irrMin: value })}
                  max={30}
                  step={0.5}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Maximum: {localFilters.irrMax}%</Label>
                <Slider
                  value={[localFilters.irrMax]}
                  onValueChange={([value]) => updateLocalFilters({ irrMax: value })}
                  max={30}
                  step={0.5}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Timeline Range */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Timeline: {localFilters.timelineMin} - {localFilters.timelineMax} months
            </Label>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Minimum: {localFilters.timelineMin} months</Label>
                <Slider
                  value={[localFilters.timelineMin]}
                  onValueChange={([value]) => updateLocalFilters({ timelineMin: value })}
                  max={60}
                  step={6}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Maximum: {localFilters.timelineMax} months</Label>
                <Slider
                  value={[localFilters.timelineMax]}
                  onValueChange={([value]) => updateLocalFilters({ timelineMax: value })}
                  max={60}
                  step={6}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Risk Levels */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Risk Levels</Label>
            <div className="flex space-x-4">
              {riskOptions.map(risk => (
                <div key={risk} className="flex items-center space-x-2">
                  <Checkbox
                    id={`risk-${risk}`}
                    checked={localFilters.riskLevels.includes(risk)}
                    onCheckedChange={() => 
                      handleArrayToggle(localFilters.riskLevels, risk, 'riskLevels')
                    }
                  />
                  <Label 
                    htmlFor={`risk-${risk}`}
                    className="text-sm cursor-pointer capitalize"
                  >
                    {risk}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Readiness */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Minimum Readiness: {localFilters.readinessMin}%
            </Label>
            <Slider
              value={[localFilters.readinessMin]}
              onValueChange={([value]) => updateLocalFilters({ readinessMin: value })}
              max={100}
              step={5}
              className="w-full"
            />
          </div>

          {/* Status */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Project Status</Label>
            <div className="grid grid-cols-2 gap-2">
              {statusOptions.map(status => (
                <div key={status} className="flex items-center space-x-2">
                  <Checkbox
                    id={`status-${status}`}
                    checked={localFilters.statuses.includes(status)}
                    onCheckedChange={() => 
                      handleArrayToggle(localFilters.statuses, status, 'statuses')
                    }
                  />
                  <Label 
                    htmlFor={`status-${status}`}
                    className="text-xs cursor-pointer capitalize"
                  >
                    {status}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Features</Label>
            <div className="space-y-2">
              {featureOptions.map(feature => (
                <div key={feature} className="flex items-center space-x-2">
                  <Checkbox
                    id={`feature-${feature}`}
                    checked={localFilters.features.includes(feature)}
                    onCheckedChange={() => 
                      handleArrayToggle(localFilters.features, feature, 'features')
                    }
                  />
                  <Label 
                    htmlFor={`feature-${feature}`}
                    className="text-sm cursor-pointer"
                  >
                    {feature.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-200">
          <div className="flex space-x-3">
            <Button onClick={handleApply} className="flex-1">
              Apply Filters
            </Button>
            <Button variant="outline" onClick={handleClear}>
              Clear
            </Button>
            <Button variant="outline" onClick={onSaveAsView}>
              Save View
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
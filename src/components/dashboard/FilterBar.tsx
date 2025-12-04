import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, Filter, X, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { DashboardFilters, DatePreset, Workflow, ExecutionStatus } from '@/types/n8n';

interface FilterBarProps {
  filters: DashboardFilters;
  workflows: Workflow[];
  onFiltersChange: (updates: Partial<DashboardFilters>) => void;
  onDatePresetChange: (preset: DatePreset) => void;
  onCustomDateChange: (from: Date, to: Date) => void;
}

const datePresets: { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Hoje' },
  { value: 'yesterday', label: 'Ontem' },
  { value: 'last24h', label: 'Últimas 24h' },
  { value: 'last7days', label: 'Últimos 7 dias' },
  { value: 'last30days', label: 'Últimos 30 dias' },
  { value: 'lastMonth', label: 'Mês anterior' },
  { value: 'custom', label: 'Personalizado' },
];

const statusOptions: { value: ExecutionStatus; label: string; color: string }[] = [
  { value: 'success', label: 'Sucesso', color: 'bg-success' },
  { value: 'error', label: 'Erro', color: 'bg-destructive' },
  { value: 'running', label: 'Executando', color: 'bg-primary' },
  { value: 'waiting', label: 'Aguardando', color: 'bg-warning' },
];

export function FilterBar({
  filters,
  workflows,
  onFiltersChange,
  onDatePresetChange,
  onCustomDateChange,
}: FilterBarProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleWorkflowToggle = (workflowId: string) => {
    const newIds = filters.workflowIds.includes(workflowId)
      ? filters.workflowIds.filter(id => id !== workflowId)
      : [...filters.workflowIds, workflowId];
    onFiltersChange({ workflowIds: newIds });
  };

  const handleStatusToggle = (status: ExecutionStatus) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter(s => s !== status)
      : [...filters.statuses, status];
    onFiltersChange({ statuses: newStatuses });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      workflowIds: [],
      statuses: [],
      showOnlyWithErrors: false,
    });
    onDatePresetChange('last7days');
  };

  const hasActiveFilters = 
    filters.workflowIds.length > 0 || 
    filters.statuses.length > 0 || 
    filters.showOnlyWithErrors;

  return (
    <div className="glass-card rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* Date Preset Select */}
        <Select value={filters.datePreset} onValueChange={(v) => onDatePresetChange(v as DatePreset)}>
          <SelectTrigger className="w-[180px] bg-secondary border-border">
            <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            {datePresets.map(preset => (
              <SelectItem key={preset.value} value={preset.value}>
                {preset.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Custom Date Range */}
        {filters.datePreset === 'custom' && (
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="bg-secondary border-border">
                {format(filters.dateRange.from, 'dd/MM/yy', { locale: ptBR })} -{' '}
                {format(filters.dateRange.to, 'dd/MM/yy', { locale: ptBR })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={{
                  from: filters.dateRange.from,
                  to: filters.dateRange.to,
                }}
                onSelect={(range) => {
                  if (range?.from && range?.to) {
                    onCustomDateChange(range.from, range.to);
                    setIsCalendarOpen(false);
                  }
                }}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        )}

        {/* Workflow Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="bg-secondary border-border">
              <Filter className="mr-2 h-4 w-4" />
              Fluxos
              {filters.workflowIds.length > 0 && (
                <Badge variant="secondary" className="ml-2 bg-primary/20 text-primary">
                  {filters.workflowIds.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[300px] max-h-[400px] overflow-auto" align="start">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground mb-3">Selecionar fluxos</p>
              {workflows.map(workflow => (
                <label
                  key={workflow.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary cursor-pointer transition-colors"
                >
                  <Checkbox
                    checked={filters.workflowIds.includes(workflow.id)}
                    onCheckedChange={() => handleWorkflowToggle(workflow.id)}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{workflow.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{workflow.id}</p>
                  </div>
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Status Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="bg-secondary border-border">
              Status
              {filters.statuses.length > 0 && (
                <Badge variant="secondary" className="ml-2 bg-primary/20 text-primary">
                  {filters.statuses.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px]" align="start">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground mb-3">Filtrar por status</p>
              {statusOptions.map(status => (
                <label
                  key={status.value}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary cursor-pointer transition-colors"
                >
                  <Checkbox
                    checked={filters.statuses.includes(status.value)}
                    onCheckedChange={() => handleStatusToggle(status.value)}
                  />
                  <div className={cn('w-2 h-2 rounded-full', status.color)} />
                  <span className="text-sm">{status.label}</span>
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Show Only Errors Toggle */}
        <Button
          variant={filters.showOnlyWithErrors ? 'default' : 'outline'}
          className={cn(
            'bg-secondary border-border',
            filters.showOnlyWithErrors && 'bg-destructive/20 border-destructive/50 text-destructive hover:bg-destructive/30'
          )}
          onClick={() => onFiltersChange({ showOnlyWithErrors: !filters.showOnlyWithErrors })}
        >
          <AlertCircle className="mr-2 h-4 w-4" />
          Apenas com erros
        </Button>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearAllFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="mr-1 h-4 w-4" />
            Limpar filtros
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {(filters.workflowIds.length > 0 || filters.statuses.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {filters.workflowIds.map(id => {
            const workflow = workflows.find(w => w.id === id);
            return (
              <Badge
                key={id}
                variant="secondary"
                className="bg-secondary/80 cursor-pointer hover:bg-secondary"
                onClick={() => handleWorkflowToggle(id)}
              >
                {workflow?.name || id}
                <X className="ml-1 h-3 w-3" />
              </Badge>
            );
          })}
          {filters.statuses.map(status => {
            const statusInfo = statusOptions.find(s => s.value === status);
            return (
              <Badge
                key={status}
                variant="secondary"
                className="bg-secondary/80 cursor-pointer hover:bg-secondary"
                onClick={() => handleStatusToggle(status)}
              >
                {statusInfo?.label || status}
                <X className="ml-1 h-3 w-3" />
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}

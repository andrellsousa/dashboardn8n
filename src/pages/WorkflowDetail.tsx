import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DashboardHeader } from '@/components/layout/DashboardHeader';
import { FilterBar } from '@/components/dashboard/FilterBar';
import { KPICard } from '@/components/dashboard/KPICard';
import { ExecutionsChart } from '@/components/dashboard/ExecutionsChart';
import { ExecutionsTable } from '@/components/dashboard/ExecutionsTable';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Percent, 
  Clock,
  ArrowLeft,
  Power,
  PowerOff,
} from 'lucide-react';
import { mockWorkflows, groupExecutionsByTime } from '@/lib/mock-data';
import { differenceInDays } from 'date-fns';

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}min`;
}

const WorkflowDetail = () => {
  const { id } = useParams<{ id: string }>();
  const {
    workflows,
    executions,
    filters,
    isLoading,
    updateFilters,
    setDatePreset,
    setCustomDateRange,
  } = useDashboardData();

  // Find the workflow
  const workflow = useMemo(() => {
    return mockWorkflows.find(w => w.id === id);
  }, [id]);

  // Filter executions for this workflow
  const workflowExecutions = useMemo(() => {
    return executions.filter(e => e.workflowId === id);
  }, [executions, id]);

  // Calculate metrics for this workflow
  const metrics = useMemo(() => {
    const total = workflowExecutions.length;
    const successful = workflowExecutions.filter(e => e.status === 'success').length;
    const failed = workflowExecutions.filter(e => e.status === 'error').length;
    
    const durations = workflowExecutions
      .filter(e => e.duration !== null)
      .map(e => e.duration!);
    const avgDuration = durations.length > 0 
      ? durations.reduce((a, b) => a + b, 0) / durations.length 
      : 0;

    return {
      total,
      successful,
      failed,
      successRate: total > 0 ? (successful / total) * 100 : 0,
      avgDuration,
    };
  }, [workflowExecutions]);

  // Time series data for this workflow
  const timeSeriesData = useMemo(() => {
    const days = differenceInDays(filters.dateRange.to, filters.dateRange.from);
    const groupBy = days <= 2 ? 'hour' : 'day';
    return groupExecutionsByTime(workflowExecutions, groupBy);
  }, [workflowExecutions, filters.dateRange]);

  if (!workflow) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="container mx-auto px-6 py-8">
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold mb-4">Workflow não encontrado</h2>
            <p className="text-muted-foreground mb-6">
              O workflow com ID "{id}" não foi encontrado.
            </p>
            <Link to="/">
              <Button>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar ao Dashboard
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader isLoading={isLoading} />
      
      <main className="container mx-auto px-6 py-8 space-y-8">
        {/* Back button and Workflow Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{workflow.name}</h1>
                <Badge 
                  variant="outline" 
                  className={workflow.active 
                    ? 'bg-success/10 text-success border-success/20' 
                    : 'bg-muted text-muted-foreground'
                  }
                >
                  {workflow.active ? (
                    <>
                      <Power className="h-3 w-3 mr-1" />
                      Ativo
                    </>
                  ) : (
                    <>
                      <PowerOff className="h-3 w-3 mr-1" />
                      Inativo
                    </>
                  )}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground font-mono">{workflow.id}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <FilterBar
          filters={{
            ...filters,
            workflowIds: [], // Don't show workflow filter on detail page
          }}
          workflows={[]}
          onFiltersChange={updateFilters}
          onDatePresetChange={setDatePreset}
          onCustomDateChange={setCustomDateRange}
        />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KPICard
            title="Total de Execuções"
            value={metrics.total.toLocaleString('pt-BR')}
            icon={Activity}
            variant="primary"
          />
          <KPICard
            title="Execuções com Sucesso"
            value={metrics.successful.toLocaleString('pt-BR')}
            icon={CheckCircle2}
            variant="success"
          />
          <KPICard
            title="Execuções com Erro"
            value={metrics.failed.toLocaleString('pt-BR')}
            icon={XCircle}
            variant="error"
          />
          <KPICard
            title="Taxa de Sucesso"
            value={`${metrics.successRate.toFixed(1)}%`}
            icon={Percent}
            variant={metrics.successRate >= 90 ? 'success' : metrics.successRate >= 70 ? 'warning' : 'error'}
          />
          <KPICard
            title="Duração Média"
            value={formatDuration(metrics.avgDuration)}
            icon={Clock}
            variant="default"
          />
        </div>

        {/* Executions Chart */}
        <ExecutionsChart 
          data={timeSeriesData} 
          title={`Execuções de "${workflow.name}" ao Longo do Tempo`}
        />

        {/* Executions Table */}
        <ExecutionsTable 
          executions={workflowExecutions} 
          title="Histórico de Execuções"
          pageSize={15}
        />
      </main>
    </div>
  );
};

export default WorkflowDetail;

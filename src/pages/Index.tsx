import { DashboardHeader } from '@/components/layout/DashboardHeader';
import { FilterBar } from '@/components/dashboard/FilterBar';
import { KPICard } from '@/components/dashboard/KPICard';
import { ExecutionsChart } from '@/components/dashboard/ExecutionsChart';
import { WorkflowBarChart } from '@/components/dashboard/WorkflowBarChart';
import { StatusDonutChart } from '@/components/dashboard/StatusDonutChart';
import { ExecutionsTable } from '@/components/dashboard/ExecutionsTable';
import { TopWorkflowsList } from '@/components/dashboard/TopWorkflowsList';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Percent, 
  RefreshCw, 
  Clock,
} from 'lucide-react';

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}min`;
}

function calculateTrend(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

const Index = () => {
  const {
    workflows,
    executions,
    metrics,
    timeSeriesData,
    workflowStats,
    statusDistribution,
    topWorkflowsByVolume,
    topWorkflowsByErrors,
    filters,
    isLoading,
    updateFilters,
    setDatePreset,
    setCustomDateRange,
  } = useDashboardData();

  const handleRefresh = () => {
    // In production, this would refetch data from the API
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader onRefresh={handleRefresh} isLoading={isLoading} />
      
      <main className="container mx-auto px-6 py-8 space-y-8">
        {/* Filters */}
        <FilterBar
          filters={filters}
          workflows={workflows}
          onFiltersChange={updateFilters}
          onDatePresetChange={setDatePreset}
          onCustomDateChange={setCustomDateRange}
        />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <KPICard
            title="Total de Execuções"
            value={metrics.totalExecutions.toLocaleString('pt-BR')}
            icon={Activity}
            variant="primary"
            trend={calculateTrend(metrics.totalExecutions, metrics.previousPeriod.totalExecutions)}
            trendLabel="vs período anterior"
          />
          <KPICard
            title="Execuções com Sucesso"
            value={metrics.successfulExecutions.toLocaleString('pt-BR')}
            icon={CheckCircle2}
            variant="success"
            trend={calculateTrend(metrics.successfulExecutions, metrics.previousPeriod.successfulExecutions)}
            trendLabel="vs período anterior"
          />
          <KPICard
            title="Execuções com Erro"
            value={metrics.failedExecutions.toLocaleString('pt-BR')}
            icon={XCircle}
            variant="error"
            trend={calculateTrend(metrics.failedExecutions, metrics.previousPeriod.failedExecutions)}
            trendLabel="vs período anterior"
          />
          <KPICard
            title="Taxa de Sucesso"
            value={`${metrics.successRate.toFixed(1)}%`}
            icon={Percent}
            variant={metrics.successRate >= 90 ? 'success' : metrics.successRate >= 70 ? 'warning' : 'error'}
            trend={metrics.successRate - metrics.previousPeriod.successRate}
            trendLabel="pontos"
          />
          <KPICard
            title="Retries com Sucesso"
            value={metrics.successfulRetries.toLocaleString('pt-BR')}
            icon={RefreshCw}
            variant="primary"
          />
          <KPICard
            title="Duração Média"
            value={formatDuration(metrics.averageDuration)}
            icon={Clock}
            variant="default"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ExecutionsChart 
              data={timeSeriesData} 
              title="Execuções ao Longo do Tempo" 
            />
          </div>
          <StatusDonutChart 
            data={statusDistribution} 
            title="Distribuição por Status" 
          />
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <WorkflowBarChart 
              data={workflowStats} 
              title="Execuções por Workflow" 
            />
          </div>
          <div className="space-y-6">
            <TopWorkflowsList
              title="Top 3 por Volume"
              workflows={topWorkflowsByVolume}
              variant="volume"
            />
            <TopWorkflowsList
              title="Top 3 com Mais Erros"
              workflows={topWorkflowsByErrors}
              variant="errors"
            />
          </div>
        </div>

        {/* Executions Table */}
        <ExecutionsTable 
          executions={executions} 
          title="Execuções Recentes"
          pageSize={10}
        />
      </main>
    </div>
  );
};

export default Index;

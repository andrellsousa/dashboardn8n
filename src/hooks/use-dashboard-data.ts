import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  DashboardFilters, 
  ExecutionWithMetrics, 
  DashboardMetrics,
  TimeSeriesData,
  StatusDistribution,
  Workflow,
  DatePreset,
} from '@/types/n8n';
import { 
  mockWorkflows, 
  mockExecutions, 
  enrichExecutions,
  filterExecutionsByDateRange,
  filterExecutionsByWorkflows,
  filterExecutionsByStatus,
  groupExecutionsByTime,
  calculateWorkflowStats,
} from '@/lib/mock-data';
import { 
  subDays, 
  subHours, 
  startOfDay, 
  endOfDay, 
  startOfMonth, 
  subMonths,
  differenceInDays,
} from 'date-fns';

// Helper to get date range from preset
function getDateRangeFromPreset(preset: DatePreset): { from: Date; to: Date } {
  const now = new Date();
  
  switch (preset) {
    case 'today':
      return { from: startOfDay(now), to: endOfDay(now) };
    case 'yesterday':
      const yesterday = subDays(now, 1);
      return { from: startOfDay(yesterday), to: endOfDay(yesterday) };
    case 'last24h':
      return { from: subHours(now, 24), to: now };
    case 'last7days':
      return { from: startOfDay(subDays(now, 7)), to: endOfDay(now) };
    case 'last30days':
      return { from: startOfDay(subDays(now, 30)), to: endOfDay(now) };
    case 'lastMonth':
      const lastMonth = subMonths(now, 1);
      return { from: startOfMonth(lastMonth), to: endOfDay(subDays(startOfMonth(now), 1)) };
    default:
      return { from: startOfDay(subDays(now, 7)), to: endOfDay(now) };
  }
}

// Get previous period for comparison
function getPreviousPeriod(from: Date, to: Date): { from: Date; to: Date } {
  const periodLength = differenceInDays(to, from);
  return {
    from: subDays(from, periodLength + 1),
    to: subDays(from, 1),
  };
}

export function useDashboardData() {
  const [filters, setFilters] = useState<DashboardFilters>({
    datePreset: 'last7days',
    dateRange: getDateRangeFromPreset('last7days'),
    workflowIds: [],
    statuses: [],
    minExecutions: 0,
    showOnlyWithErrors: false,
  });

  const [isLoading, setIsLoading] = useState(true);

  // Update date range when preset changes
  useEffect(() => {
    if (filters.datePreset !== 'custom') {
      setFilters(prev => ({
        ...prev,
        dateRange: getDateRangeFromPreset(prev.datePreset),
      }));
    }
  }, [filters.datePreset]);

  // Simulate loading
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, [filters]);

  // Get all workflows
  const workflows: Workflow[] = useMemo(() => mockWorkflows, []);

  // Filter and enrich executions
  const filteredExecutions: ExecutionWithMetrics[] = useMemo(() => {
    let executions = mockExecutions;
    
    // Filter by date range
    executions = filterExecutionsByDateRange(
      executions, 
      filters.dateRange.from, 
      filters.dateRange.to
    );
    
    // Filter by workflows
    if (filters.workflowIds.length > 0) {
      executions = filterExecutionsByWorkflows(executions, filters.workflowIds);
    }
    
    // Filter by status
    if (filters.statuses.length > 0) {
      executions = filterExecutionsByStatus(executions, filters.statuses);
    }
    
    // Filter by error-only
    if (filters.showOnlyWithErrors) {
      executions = executions.filter(e => e.status === 'error');
    }
    
    return enrichExecutions(executions);
  }, [filters]);

  // Previous period executions for comparison
  const previousPeriodExecutions: ExecutionWithMetrics[] = useMemo(() => {
    const { from, to } = getPreviousPeriod(filters.dateRange.from, filters.dateRange.to);
    let executions = filterExecutionsByDateRange(mockExecutions, from, to);
    
    if (filters.workflowIds.length > 0) {
      executions = filterExecutionsByWorkflows(executions, filters.workflowIds);
    }
    
    return enrichExecutions(executions);
  }, [filters.dateRange, filters.workflowIds]);

  // Calculate metrics
  const metrics: DashboardMetrics = useMemo(() => {
    const total = filteredExecutions.length;
    const successful = filteredExecutions.filter(e => e.status === 'success').length;
    const failed = filteredExecutions.filter(e => e.status === 'error').length;
    const successfulRetries = filteredExecutions.filter(e => e.isSuccessfulRetry).length;
    
    const durations = filteredExecutions
      .filter(e => e.duration !== null)
      .map(e => e.duration!);
    const avgDuration = durations.length > 0 
      ? durations.reduce((a, b) => a + b, 0) / durations.length 
      : 0;

    // Previous period
    const prevTotal = previousPeriodExecutions.length;
    const prevSuccessful = previousPeriodExecutions.filter(e => e.status === 'success').length;
    const prevFailed = previousPeriodExecutions.filter(e => e.status === 'error').length;

    return {
      totalExecutions: total,
      successfulExecutions: successful,
      failedExecutions: failed,
      successRate: total > 0 ? (successful / total) * 100 : 0,
      successfulRetries,
      averageDuration: avgDuration,
      previousPeriod: {
        totalExecutions: prevTotal,
        successfulExecutions: prevSuccessful,
        failedExecutions: prevFailed,
        successRate: prevTotal > 0 ? (prevSuccessful / prevTotal) * 100 : 0,
      },
    };
  }, [filteredExecutions, previousPeriodExecutions]);

  // Time series data
  const timeSeriesData: TimeSeriesData[] = useMemo(() => {
    const days = differenceInDays(filters.dateRange.to, filters.dateRange.from);
    const groupBy = days <= 2 ? 'hour' : 'day';
    return groupExecutionsByTime(filteredExecutions, groupBy);
  }, [filteredExecutions, filters.dateRange]);

  // Workflow statistics
  const workflowStats = useMemo(() => {
    const stats = calculateWorkflowStats(filteredExecutions);
    
    // Apply min executions filter
    return stats.filter(s => s.total >= filters.minExecutions);
  }, [filteredExecutions, filters.minExecutions]);

  // Status distribution
  const statusDistribution: StatusDistribution[] = useMemo(() => {
    const total = filteredExecutions.length;
    const statusCounts = new Map<string, number>();
    
    filteredExecutions.forEach(exec => {
      const count = statusCounts.get(exec.status) || 0;
      statusCounts.set(exec.status, count + 1);
    });
    
    return Array.from(statusCounts.entries()).map(([status, count]) => ({
      status: status as any,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }));
  }, [filteredExecutions]);

  // Top workflows by volume
  const topWorkflowsByVolume = useMemo(() => {
    return workflowStats.slice(0, 3);
  }, [workflowStats]);

  // Top workflows by errors
  const topWorkflowsByErrors = useMemo(() => {
    return [...workflowStats]
      .sort((a, b) => b.error - a.error)
      .slice(0, 3);
  }, [workflowStats]);

  // Update filters
  const updateFilters = useCallback((updates: Partial<DashboardFilters>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  }, []);

  // Set date preset
  const setDatePreset = useCallback((preset: DatePreset) => {
    setFilters(prev => ({
      ...prev,
      datePreset: preset,
      dateRange: getDateRangeFromPreset(preset),
    }));
  }, []);

  // Set custom date range
  const setCustomDateRange = useCallback((from: Date, to: Date) => {
    setFilters(prev => ({
      ...prev,
      datePreset: 'custom',
      dateRange: { from, to },
    }));
  }, []);

  return {
    // Data
    workflows,
    executions: filteredExecutions,
    metrics,
    timeSeriesData,
    workflowStats,
    statusDistribution,
    topWorkflowsByVolume,
    topWorkflowsByErrors,
    
    // State
    filters,
    isLoading,
    
    // Actions
    updateFilters,
    setDatePreset,
    setCustomDateRange,
  };
}

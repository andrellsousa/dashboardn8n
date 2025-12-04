// ============================================
// Mock Data Generator
// This file generates realistic mock data for development
// Replace with real n8n API calls in production
// ============================================

import { 
  Workflow, 
  Execution, 
  ExecutionStatus,
  ExecutionWithMetrics 
} from '@/types/n8n';
import { subDays, subHours, format, addMinutes } from 'date-fns';

// Sample workflow names
const workflowNames = [
  'Customer Onboarding',
  'Order Processing',
  'Email Notification Service',
  'Data Sync - Salesforce',
  'Slack Alert System',
  'Invoice Generator',
  'Lead Scoring Pipeline',
  'Backup Database',
  'Report Generator',
  'Webhook Handler',
  'Payment Processing',
  'User Analytics',
];

// Generate workflows
export const mockWorkflows: Workflow[] = workflowNames.map((name, index) => ({
  id: `wf_${(index + 1).toString().padStart(4, '0')}`,
  name,
  active: Math.random() > 0.2,
  createdAt: subDays(new Date(), Math.floor(Math.random() * 365)).toISOString(),
  updatedAt: subDays(new Date(), Math.floor(Math.random() * 30)).toISOString(),
  tags: ['production', 'automated'].slice(0, Math.floor(Math.random() * 3)),
}));

// Generate executions
function generateExecutions(count: number, daysBack: number): Execution[] {
  const executions: Execution[] = [];
  const statuses: ExecutionStatus[] = ['success', 'error', 'running', 'waiting'];
  const statusWeights = [0.75, 0.15, 0.05, 0.05]; // 75% success, 15% error, etc.

  for (let i = 0; i < count; i++) {
    const workflow = mockWorkflows[Math.floor(Math.random() * mockWorkflows.length)];
    const startedAt = subHours(new Date(), Math.floor(Math.random() * daysBack * 24));
    const durationMs = Math.floor(Math.random() * 300000) + 1000; // 1s to 5min
    
    // Weighted random status
    const rand = Math.random();
    let statusIndex = 0;
    let cumulative = 0;
    for (let j = 0; j < statusWeights.length; j++) {
      cumulative += statusWeights[j];
      if (rand < cumulative) {
        statusIndex = j;
        break;
      }
    }
    const status = statuses[statusIndex];
    
    const isRunning = status === 'running' || status === 'waiting';
    const finishedAt = isRunning ? null : addMinutes(startedAt, durationMs / 60000).toISOString();
    
    // Some executions are retries of previous failed ones
    const isRetry = Math.random() < 0.1;
    const retryOf = isRetry && executions.length > 0 
      ? executions[Math.floor(Math.random() * executions.length)]?.id 
      : null;

    executions.push({
      id: `exec_${(i + 1).toString().padStart(6, '0')}`,
      workflowId: workflow.id,
      workflowName: workflow.name,
      status,
      startedAt: startedAt.toISOString(),
      finishedAt,
      retryOf,
      retrySuccessId: null,
      errorMessage: status === 'error' 
        ? getRandomErrorMessage() 
        : null,
      mode: Math.random() > 0.3 ? 'trigger' : 'manual',
    });
  }

  return executions.sort((a, b) => 
    new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );
}

function getRandomErrorMessage(): string {
  const errors = [
    'Connection timeout: Unable to reach external API',
    'Authentication failed: Invalid credentials',
    'Rate limit exceeded: Too many requests',
    'Invalid response format from webhook',
    'Database connection error: Connection pool exhausted',
    'Validation error: Missing required field "email"',
    'HTTP 500: Internal server error from third-party service',
    'Memory limit exceeded during data processing',
    'File not found: The specified resource does not exist',
    'Network error: DNS resolution failed',
  ];
  return errors[Math.floor(Math.random() * errors.length)];
}

// Pre-generate executions
export const mockExecutions = generateExecutions(500, 30);

// Add computed metrics to executions
export function enrichExecutions(executions: Execution[]): ExecutionWithMetrics[] {
  return executions.map(exec => {
    const duration = exec.finishedAt 
      ? new Date(exec.finishedAt).getTime() - new Date(exec.startedAt).getTime()
      : null;
    
    return {
      ...exec,
      duration,
      isRetry: !!exec.retryOf,
      isSuccessfulRetry: !!exec.retryOf && exec.status === 'success',
    };
  });
}

// Filter executions by date range
export function filterExecutionsByDateRange(
  executions: Execution[], 
  from: Date, 
  to: Date
): Execution[] {
  return executions.filter(exec => {
    const execDate = new Date(exec.startedAt);
    return execDate >= from && execDate <= to;
  });
}

// Filter executions by workflows
export function filterExecutionsByWorkflows(
  executions: Execution[], 
  workflowIds: string[]
): Execution[] {
  if (workflowIds.length === 0) return executions;
  return executions.filter(exec => workflowIds.includes(exec.workflowId));
}

// Filter executions by status
export function filterExecutionsByStatus(
  executions: Execution[], 
  statuses: ExecutionStatus[]
): Execution[] {
  if (statuses.length === 0) return executions;
  return executions.filter(exec => statuses.includes(exec.status));
}

// Group executions by time period
export function groupExecutionsByTime(
  executions: Execution[],
  groupBy: 'hour' | 'day'
): { timestamp: string; total: number; success: number; error: number }[] {
  const groups = new Map<string, { total: number; success: number; error: number }>();
  
  executions.forEach(exec => {
    const date = new Date(exec.startedAt);
    const key = groupBy === 'hour' 
      ? format(date, 'yyyy-MM-dd HH:00')
      : format(date, 'yyyy-MM-dd');
    
    if (!groups.has(key)) {
      groups.set(key, { total: 0, success: 0, error: 0 });
    }
    
    const group = groups.get(key)!;
    group.total++;
    if (exec.status === 'success') group.success++;
    if (exec.status === 'error') group.error++;
  });
  
  return Array.from(groups.entries())
    .map(([timestamp, data]) => ({ timestamp, ...data }))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

// Calculate workflow statistics
export function calculateWorkflowStats(
  executions: ExecutionWithMetrics[]
): { workflowId: string; workflowName: string; total: number; success: number; error: number; avgDuration: number }[] {
  const stats = new Map<string, { 
    workflowName: string; 
    total: number; 
    success: number; 
    error: number;
    totalDuration: number;
    durationCount: number;
  }>();
  
  executions.forEach(exec => {
    if (!stats.has(exec.workflowId)) {
      stats.set(exec.workflowId, { 
        workflowName: exec.workflowName, 
        total: 0, 
        success: 0, 
        error: 0,
        totalDuration: 0,
        durationCount: 0,
      });
    }
    
    const stat = stats.get(exec.workflowId)!;
    stat.total++;
    if (exec.status === 'success') stat.success++;
    if (exec.status === 'error') stat.error++;
    if (exec.duration) {
      stat.totalDuration += exec.duration;
      stat.durationCount++;
    }
  });
  
  return Array.from(stats.entries())
    .map(([workflowId, data]) => ({
      workflowId,
      workflowName: data.workflowName,
      total: data.total,
      success: data.success,
      error: data.error,
      avgDuration: data.durationCount > 0 ? data.totalDuration / data.durationCount : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

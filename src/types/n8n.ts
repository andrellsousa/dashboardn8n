// ============================================
// n8n Data Types
// Adjust these types according to your n8n API response structure
// ============================================

export type ExecutionStatus = 'success' | 'error' | 'running' | 'waiting' | 'unknown';

export interface Workflow {
  id: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
}

export interface Execution {
  id: string;
  workflowId: string;
  workflowName: string;
  status: ExecutionStatus;
  startedAt: string;
  finishedAt: string | null;
  retryOf: string | null; // ID of the execution this is a retry of
  retrySuccessId: string | null; // ID of the successful retry execution
  errorMessage: string | null;
  mode: string;
  data?: Record<string, unknown>;
}

// Computed/derived execution with duration
export interface ExecutionWithMetrics extends Execution {
  duration: number | null; // in milliseconds
  isRetry: boolean;
  isSuccessfulRetry: boolean;
}

// ============================================
// Dashboard Metrics Types
// ============================================

export interface DashboardMetrics {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  successRate: number;
  successfulRetries: number;
  averageDuration: number; // in milliseconds
  previousPeriod: {
    totalExecutions: number;
    successfulExecutions: number;
    failedExecutions: number;
    successRate: number;
  };
}

export interface WorkflowStats {
  workflowId: string;
  workflowName: string;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  successRate: number;
  averageDuration: number;
}

export interface TimeSeriesData {
  timestamp: string;
  total: number;
  success: number;
  error: number;
}

export interface StatusDistribution {
  status: ExecutionStatus;
  count: number;
  percentage: number;
}

// ============================================
// Filter Types
// ============================================

export type DatePreset = 
  | 'today'
  | 'yesterday'
  | 'last24h'
  | 'last7days'
  | 'last30days'
  | 'lastMonth'
  | 'custom';

export interface DateRange {
  from: Date;
  to: Date;
}

export interface DashboardFilters {
  datePreset: DatePreset;
  dateRange: DateRange;
  workflowIds: string[];
  statuses: ExecutionStatus[];
  minExecutions: number;
  showOnlyWithErrors: boolean;
}

// ============================================
// API Response Types
// ============================================

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor?: string;
  totalCount?: number;
}

export interface WorkflowsResponse extends PaginatedResponse<Workflow> {}
export interface ExecutionsResponse extends PaginatedResponse<Execution> {}

// ============================================
// Alert Types (for future use)
// ============================================

export interface AlertRule {
  id: string;
  name: string;
  workflowId: string | null; // null means all workflows
  condition: 'errorRate' | 'executionCount' | 'duration';
  threshold: number;
  timeWindowMinutes: number;
  enabled: boolean;
}

export interface Alert {
  id: string;
  ruleId: string;
  ruleName: string;
  workflowId: string | null;
  workflowName: string | null;
  message: string;
  severity: 'warning' | 'critical';
  triggeredAt: string;
  resolved: boolean;
  resolvedAt: string | null;
}

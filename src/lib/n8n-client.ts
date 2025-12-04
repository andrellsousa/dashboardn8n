// ============================================
// n8n API Client
// ============================================
// This client handles all communication with the n8n API.
// 
// CONFIGURATION:
// Set these environment variables:
// - N8N_BASE_URL: Base URL of your n8n instance (e.g., https://your-n8n.com)
// - N8N_API_KEY: Your n8n API key for authentication
//
// CUSTOMIZATION:
// The endpoint paths below are based on n8n's REST API.
// Adjust them according to your n8n version and configuration.
// ============================================

import { 
  Workflow, 
  Execution, 
  ExecutionsResponse, 
  WorkflowsResponse 
} from '@/types/n8n';

// ============================================
// Configuration
// ============================================

// In a real implementation, these would come from environment variables
// For Lovable, you would use Supabase Edge Functions with secrets
const N8N_BASE_URL = import.meta.env.VITE_N8N_BASE_URL || '';
const N8N_API_KEY = import.meta.env.VITE_N8N_API_KEY || '';

// ============================================
// API Endpoints (adjust according to your n8n version)
// ============================================

const ENDPOINTS = {
  // Workflow endpoints
  workflows: '/api/v1/workflows',
  workflow: (id: string) => `/api/v1/workflows/${id}`,
  
  // Execution endpoints
  executions: '/api/v1/executions',
  execution: (id: string) => `/api/v1/executions/${id}`,
  
  // Workflow executions (if supported by your n8n version)
  workflowExecutions: (workflowId: string) => `/api/v1/workflows/${workflowId}/executions`,
};

// ============================================
// HTTP Client
// ============================================

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: Record<string, unknown>;
  params?: Record<string, string | number | boolean | undefined>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, params } = options;
  
  // Build URL with query parameters
  const url = new URL(`${N8N_BASE_URL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  // Add authentication header
  // n8n supports different auth methods, adjust as needed
  if (N8N_API_KEY) {
    headers['X-N8N-API-KEY'] = N8N_API_KEY;
    // Alternative: headers['Authorization'] = `Bearer ${N8N_API_KEY}`;
  }
  
  const response = await fetch(url.toString(), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`n8n API error: ${response.status} - ${errorText}`);
  }
  
  return response.json();
}

// ============================================
// Workflow API Functions
// ============================================

export async function getWorkflows(): Promise<WorkflowsResponse> {
  // Note: Response structure may vary based on n8n version
  // You may need to adjust the mapping below
  const response = await request<{ data: Workflow[] }>(ENDPOINTS.workflows);
  return {
    data: response.data || [],
  };
}

export async function getWorkflow(id: string): Promise<Workflow> {
  return request<Workflow>(ENDPOINTS.workflow(id));
}

// ============================================
// Execution API Functions
// ============================================

interface GetExecutionsParams {
  workflowId?: string;
  status?: string;
  limit?: number;
  cursor?: string;
  // Date filters (if supported by your n8n version)
  startedAfter?: string;
  startedBefore?: string;
}

export async function getExecutions(params: GetExecutionsParams = {}): Promise<ExecutionsResponse> {
  // Note: The exact query parameters depend on your n8n version
  // Common parameters:
  // - workflowId: filter by workflow
  // - status: filter by status
  // - limit: pagination limit
  // - cursor: pagination cursor
  
  const queryParams: Record<string, string | number | boolean | undefined> = {
    limit: params.limit || 100,
  };
  
  if (params.workflowId) queryParams.workflowId = params.workflowId;
  if (params.status) queryParams.status = params.status;
  if (params.cursor) queryParams.cursor = params.cursor;
  if (params.startedAfter) queryParams.startedAfter = params.startedAfter;
  if (params.startedBefore) queryParams.startedBefore = params.startedBefore;
  
  const response = await request<{ data: Execution[]; nextCursor?: string }>(
    ENDPOINTS.executions,
    { params: queryParams }
  );
  
  return {
    data: response.data || [],
    nextCursor: response.nextCursor,
  };
}

export async function getExecution(id: string): Promise<Execution> {
  return request<Execution>(ENDPOINTS.execution(id));
}

// ============================================
// Data Normalization
// ============================================

// Map n8n execution response to our internal format
// Adjust field names based on your n8n API response structure
export function normalizeExecution(raw: Record<string, unknown>): Execution {
  const workflow = raw.workflow as Record<string, unknown> | undefined;
  const data = raw.data as Record<string, unknown> | undefined;
  const resultData = data?.resultData as Record<string, unknown> | undefined;
  const error = resultData?.error as Record<string, unknown> | undefined;
  
  return {
    id: String(raw.id || ''),
    workflowId: String(raw.workflowId || workflow?.id || ''),
    workflowName: String(raw.workflowName || workflow?.name || 'Unknown'),
    status: normalizeStatus(raw.status || raw.finished),
    startedAt: String(raw.startedAt || raw.createdAt || ''),
    finishedAt: raw.stoppedAt ? String(raw.stoppedAt) : null,
    retryOf: raw.retryOf ? String(raw.retryOf) : null,
    retrySuccessId: raw.retrySuccessId ? String(raw.retrySuccessId) : null,
    errorMessage: error?.message ? String(error.message) : null,
    mode: String(raw.mode || 'unknown'),
  };
}

function normalizeStatus(status: unknown): Execution['status'] {
  const statusStr = String(status).toLowerCase();
  
  // Map n8n status values to our status type
  // Adjust mappings based on your n8n version
  const statusMap: Record<string, Execution['status']> = {
    success: 'success',
    finished: 'success',
    error: 'error',
    failed: 'error',
    crashed: 'error',
    running: 'running',
    waiting: 'waiting',
    new: 'waiting',
  };
  
  return statusMap[statusStr] || 'unknown';
}

// ============================================
// Batch Fetching with Pagination
// ============================================

export async function getAllExecutions(
  params: Omit<GetExecutionsParams, 'cursor' | 'limit'>,
  maxRecords: number = 1000
): Promise<Execution[]> {
  const allExecutions: Execution[] = [];
  let cursor: string | undefined;
  
  while (allExecutions.length < maxRecords) {
    const response = await getExecutions({
      ...params,
      limit: Math.min(100, maxRecords - allExecutions.length),
      cursor,
    });
    
    allExecutions.push(...response.data);
    
    if (!response.nextCursor || response.data.length === 0) {
      break;
    }
    
    cursor = response.nextCursor;
  }
  
  return allExecutions;
}

// ============================================
// Connection Test
// ============================================

export async function testConnection(): Promise<{ success: boolean; message: string }> {
  if (!N8N_BASE_URL) {
    return { success: false, message: 'N8N_BASE_URL not configured' };
  }
  
  try {
    await getWorkflows();
    return { success: true, message: 'Connected to n8n successfully' };
  } catch (error) {
    return { 
      success: false, 
      message: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
    };
  }
}

// ============================================
// Export configuration check
// ============================================

export function isConfigured(): boolean {
  return Boolean(N8N_BASE_URL && N8N_API_KEY);
}

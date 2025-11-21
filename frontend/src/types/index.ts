
export interface AgentContext {
  currentTask: string;
  thoughtChain: string[];
  memoryUsage: string;
  activeFiles: string[];
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  salesforce_product?: string;
  organization_type?: string;
  business_requirements?: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface Execution {
  id: number;
  project_id: number;
  status: string;
  progress: number;
  current_agent?: string;
  selected_agents: string[];
  agent_execution_status?: Record<string, any>;
  sds_document_path?: string;
  started_at?: string;
  completed_at?: string;
}

// === Analytics Types (from Gemini) ===
export interface ExecutionAnalytics {
  total_executions: number;
  success_rate: number;
  avg_duration_minutes: number;
  total_cost_usd: number;
  total_time_saved_hours: number;
  roi_percentage: number;
}

export interface ExecutionHistory {
  id: string;
  project_name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  started_at: string;
  completed_at?: string;
  duration_seconds?: number;
  cost_usd?: number;
  agents_completed: number;
  agents_total: number;
}

// === Workflow Editor Types (from Gemini) ===
export type Phase = 'Discovery' | 'Design' | 'Build' | 'QA' | 'Release';

export interface WorkflowStage {
  phase: Phase;
  agents: string[]; // Agent IDs
}

// === Additional Types ===
export interface LoginResponse {
  access_token: string;
  token_type: string;
  username: string;
}

export interface Task {
  id: string;
  agent_name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  logs: LogEntry[];
  updated_at: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  agent_name: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

export interface ExecutionStatus {
  project_id: string;
  status: string;
  progress: number;
  current_stage: string;
  active_agents: string[];
  logs: LogEntry[];
  tasks?: Task[];
}

export interface User {
  id: string;
  email: string;
  username: string;
  token: string;
}

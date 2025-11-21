import axios from 'axios';
import { API_BASE_URL } from '../lib/constants';

// Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/#/login';
    }
    return Promise.reject(error);
  }
);

/* --- AUTH --- */
export const login = async (email: string, password: string) => {
  const response = await api.post('/api/auth/login', { email, password });
  return response.data; // { access_token, username }
};

export const getMe = async () => {
  const response = await api.get('/api/auth/me');
  return response.data;
};

/* --- PROJECTS --- */
export interface Project {
  id: number;
  name: string;
  description: string;
  status: string;
  created_at: string;
  selected_agents: string[];
}

export const createProject = async (name: string, description: string, agents: string[]) => {
  const response = await api.post('/api/pm-orchestrator/projects', {
    name,
    description,
    selected_agents: agents,
  });
  return response.data;
};

export const getProjects = async (skip = 0, limit = 100) => {
  const response = await api.get(`/api/pm-orchestrator/projects?skip=${skip}&limit=${limit}`);
  return response.data; // { projects: [], total: number }
};

export const getProject = async (id: number | string) => {
  const response = await api.get(`/api/pm-orchestrator/projects/${id}`);
  return response.data;
};

/* --- EXECUTIONS --- */
export interface ExecutionResponse {
  execution_id: number;
  status: string;
}

export interface ExecutionProgress {
  execution_id: number;
  status: 'running' | 'completed' | 'failed' | 'pending';
  progress: number;
  current_agent: string | null;
  completed_agents: string[];
  agent_outputs: Record<string, any>;
}

export const startExecution = async (projectId: number, agents: string[]) => {
  const response = await api.post('/api/pm-orchestrator/execute', {
    project_id: projectId,
    selected_agents: agents,
  });
  return response.data as ExecutionResponse;
};

export const getExecutionProgress = async (executionId: number) => {
  const response = await api.get(`/api/pm-orchestrator/execute/${executionId}/progress`);
  return response.data as ExecutionProgress;
};

/* --- ANALYTICS --- */
export const getAnalytics = async () => {
  try {
    const response = await api.get('/api/analytics');
    return response.data;
  } catch (error) {
    console.warn("Analytics endpoint not found, using placeholder or empty state.");
    // Fallback if backend isn't ready yet, to avoid app crash
    return null;
  }
};

export const getDownloadUrl = (executionId: number) => {
  return `${API_BASE_URL}/api/pm-orchestrator/execute/${executionId}/download`;
};

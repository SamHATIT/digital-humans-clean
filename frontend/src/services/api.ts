/**
 * API Service - Centralized API calls using Axios with interceptors
 * ENHANCED VERSION: Axios interceptors for better auth handling
 */

import axios, { AxiosError } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// REQUEST INTERCEPTOR - Add token to all requests
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR - Handle 401 globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (!window.location.hash.includes('login')) {
        console.warn('Session expired or invalid. Redirecting to login.');
        localStorage.removeItem('token');
        window.location.hash = '#/login';
      }
    }
    return Promise.reject(error);
  }
);

// Helper to extract error message
const getErrorMessage = (error: any): string => {
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }
  if (error.message) {
    return error.message;
  }
  return 'Request failed';
};

// ==================== AUTH ====================

export const auth = {
  login: async (email: string, password: string) => {
    try {
      const response = await axiosInstance.post('/api/auth/login', { email, password });
      const data = response.data;
      
      if (data.access_token) {
        localStorage.setItem('token', data.access_token);
      }
      return data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    window.location.hash = '#/login';
  },

  getCurrentUser: async () => {
    try {
      const response = await axiosInstance.get('/api/auth/me');
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  register: async (email: string, name: string, password: string) => {
    try {
      const response = await axiosInstance.post('/api/auth/register', { email, name, password });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
};

// ==================== PROJECTS ====================

export const projects = {
  create: async (data: any) => {
    try {
      const response = await axiosInstance.post('/api/pm-orchestrator/projects', data);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  list: async (skip = 0, limit = 50, status?: string) => {
    try {
      const params: any = { skip, limit };
      if (status) params.status = status;
      const response = await axiosInstance.get('/api/pm-orchestrator/projects', { params });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  get: async (projectId: number) => {
    try {
      const response = await axiosInstance.get(`/api/pm-orchestrator/projects/${projectId}`);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  update: async (projectId: number, data: any) => {
    try {
      const response = await axiosInstance.put(`/api/pm-orchestrator/projects/${projectId}`, data);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  delete: async (projectId: number) => {
    try {
      const response = await axiosInstance.delete(`/api/pm-orchestrator/projects/${projectId}`);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  getDashboardStats: async () => {
    try {
      const response = await axiosInstance.get('/api/pm-orchestrator/dashboard/stats');
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  updateStatus: async (projectId: number, status: string) => {
    try {
      const response = await axiosInstance.patch(`/api/projects/${projectId}/status`, { status });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
};

// ==================== EXECUTIONS ====================

export const executions = {
  start: async (projectId: number, selectedAgents: string[]) => {
    try {
      const response = await axiosInstance.post('/api/pm-orchestrator/execute', { 
        project_id: projectId, 
        selected_agents: selectedAgents 
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  getProgress: async (executionId: number) => {
    try {
      const response = await axiosInstance.get(`/api/pm-orchestrator/execute/${executionId}/progress`);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  getDetailedProgress: async (executionId: number) => {
    try {
      const response = await axiosInstance.get(`/api/pm-orchestrator/execute/${executionId}/detailed-progress`);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  getResult: async (executionId: number) => {
    try {
      const response = await axiosInstance.get(`/api/pm-orchestrator/execute/${executionId}/result`);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  getResultFile: (executionId: number) => {
    const token = localStorage.getItem('token');
    return `${API_URL}/api/pm-orchestrator/execute/${executionId}/download?token=${token}`;
  },

  chatWithPM: async (executionId: number, message: string) => {
    try {
      const response = await axiosInstance.post(`/api/pm-orchestrator/chat/${executionId}`, { message });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },
};

// ==================== ANALYTICS ====================

export const analytics = {
  getStats: async () => {
    try {
      const response = await axiosInstance.get('/api/analytics');
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  },

  getHistory: async (limit = 10) => {
    try {
      const response = await axiosInstance.get('/api/analytics/history', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }
};

// ==================== COMPATIBILITY EXPORTS ====================

// For Gemini components compatibility
export const authService = auth;
export const projectService = projects;

// For History.tsx
export const apiService = {
  getAnalytics: analytics.getStats,
  ...analytics
};

// Default export
export default { auth, projects, executions, analytics };

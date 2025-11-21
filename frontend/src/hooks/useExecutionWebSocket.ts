/**
 * Custom hook for execution progress via WebSocket with polling fallback
 */
import { useState, useEffect, useRef } from 'react';
import { socketService } from '../services/socketService';
import { executions } from '../services/api';

interface UseExecutionWebSocketOptions {
  executionId: number | null;
  enableWebSocket?: boolean;
  pollingInterval?: number;
}

interface ExecutionProgress {
  execution_id: number;
  status: string;
  progress: number;
  current_agent?: string;
  agent_execution_status?: Record<string, any>;
  message?: string;
}

export const useExecutionWebSocket = ({
  executionId,
  enableWebSocket = true,
  pollingInterval = 3000
}: UseExecutionWebSocketOptions) => {
  const [progress, setProgress] = useState<ExecutionProgress | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectionType, setConnectionType] = useState<'websocket' | 'polling' | 'none'>('none');
  
  const pollingIntervalRef = useRef<number | null>(null);
  const wsFailedRef = useRef(false);

  // WebSocket handlers
  const handleWSProgress = (data: any) => {
    console.log('[useExecutionWebSocket] WebSocket progress:', data);
    setProgress(data);
  };

  const handleWSConnected = () => {
    console.log('[useExecutionWebSocket] WebSocket connected');
    setIsConnected(true);
    setConnectionType('websocket');
    setError(null);
    
    // Stop polling if it was running
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  const handleWSDisconnected = () => {
    console.log('[useExecutionWebSocket] WebSocket disconnected');
    setIsConnected(false);
    
    // Start polling fallback if WebSocket failed
    if (!wsFailedRef.current && executionId) {
      console.log('[useExecutionWebSocket] Starting polling fallback...');
      wsFailedRef.current = true;
      startPolling();
    }
  };

  const handleWSError = (data: any) => {
    console.error('[useExecutionWebSocket] WebSocket error:', data);
    setError(data.error || 'WebSocket connection error');
    
    // Fallback to polling
    if (executionId) {
      console.log('[useExecutionWebSocket] Falling back to polling...');
      wsFailedRef.current = true;
      startPolling();
    }
  };

  const handleWSCompleted = (data: any) => {
    console.log('[useExecutionWebSocket] Execution completed:', data);
    setProgress(data);
    socketService.disconnect();
  };

  // Polling fallback
  const startPolling = () => {
    if (!executionId) return;
    
    setConnectionType('polling');
    
    // Clear existing interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    
    // Initial fetch
    fetchProgress();
    
    // Start interval
    pollingIntervalRef.current = window.setInterval(fetchProgress, pollingInterval);
  };

  const fetchProgress = async () => {
    if (!executionId) return;
    
    try {
      const data = await executions.getProgress(executionId);
      setProgress({
        execution_id: executionId,
        status: data.status,
        progress: data.progress || 0,
        current_agent: data.current_agent,
        agent_execution_status: data.agent_execution_status,
        message: data.message
      });
      
      // Stop polling if execution finished
      if (data.status === 'COMPLETED' || data.status === 'FAILED') {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      }
    } catch (error: any) {
      console.error('[useExecutionWebSocket] Polling error:', error);
      setError(error.message);
    }
  };

  // Initialize connection
  useEffect(() => {
    if (!executionId) return;

    console.log('[useExecutionWebSocket] Initializing for execution:', executionId);
    wsFailedRef.current = false;

    if (enableWebSocket) {
      // Try WebSocket first
      console.log('[useExecutionWebSocket] Attempting WebSocket connection...');
      
      socketService.on('progress', handleWSProgress);
      socketService.on('connected', handleWSConnected);
      socketService.on('disconnected', handleWSDisconnected);
      socketService.on('error', handleWSError);
      socketService.on('completed', handleWSCompleted);
      
      socketService.connect(executionId);
      
      // Fallback to polling after 5 seconds if WebSocket doesn't connect
      const fallbackTimeout = setTimeout(() => {
        if (!isConnected && !wsFailedRef.current) {
          console.log('[useExecutionWebSocket] WebSocket timeout, falling back to polling...');
          wsFailedRef.current = true;
          startPolling();
        }
      }, 5000);
      
      return () => {
        clearTimeout(fallbackTimeout);
        socketService.off('progress', handleWSProgress);
        socketService.off('connected', handleWSConnected);
        socketService.off('disconnected', handleWSDisconnected);
        socketService.off('error', handleWSError);
        socketService.off('completed', handleWSCompleted);
        socketService.disconnect();
        
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
      };
    } else {
      // WebSocket disabled, use polling only
      console.log('[useExecutionWebSocket] WebSocket disabled, using polling only');
      startPolling();
      
      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
      };
    }
  }, [executionId, enableWebSocket]);

  return {
    progress,
    isConnected,
    error,
    connectionType
  };
};

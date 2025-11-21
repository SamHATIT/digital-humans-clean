import { useState, useEffect, useCallback, useRef } from 'react';
import { projects } from '../services/api';
import { ExecutionStatus } from '../types';

export const useExecutionProgress = (projectId: string | null) => {
  const [status, setStatus] = useState<ExecutionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  
  // Use a ref to track if component is mounted to prevent state updates after unmount
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchStatus = useCallback(async () => {
    if (!projectId) return;

    try {
      // Don't set global loading true on polling to avoid UI flicker
      const data = await projects.getStatus(projectId);
      
      if (isMounted.current) {
        setStatus(data);
        setError(null); // Clear previous errors on success
        
        // Stop polling if failed or completed
        if (data.status === 'completed' || data.status === 'failed') {
           return true; // Signal to stop
        }
      }
    } catch (err: any) {
      if (isMounted.current) {
        console.error("Polling error:", err);
        // Handle generic Network Error or API specific error details
        const msg = err.response?.data?.detail || err.message || "Failed to fetch execution status";
        setError(msg);
      }
    }
    return false;
  }, [projectId]);

  useEffect(() => {
    if (!projectId) return;

    setLoading(true);
    // Initial fetch
    fetchStatus().then(() => {
      if(isMounted.current) setLoading(false);
    });

    // Polling Interval (2 seconds)
    const intervalId = setInterval(async () => {
      const shouldStop = await fetchStatus();
      if (shouldStop) {
        clearInterval(intervalId);
      }
    }, 2000);

    return () => clearInterval(intervalId);
  }, [projectId, fetchStatus]);

  return { status, loading, error };
};
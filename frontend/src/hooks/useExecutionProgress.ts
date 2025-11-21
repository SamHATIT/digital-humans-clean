import { useState, useEffect, useRef } from 'react';
import { getExecutionProgress, type ExecutionProgress } from '../services/api';

export const useExecutionProgress = (executionId: number | null) => {
  const [progress, setProgress] = useState<ExecutionProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollInterval = useRef<any>(null);

  useEffect(() => {
    if (!executionId) return;

    const fetchProgress = async () => {
      try {
        const data = await getExecutionProgress(executionId);
        setProgress(data);

        // Stop polling if terminal state reached
        if (data.status === 'completed' || data.status === 'failed') {
            if (pollInterval.current) {
                clearInterval(pollInterval.current);
                pollInterval.current = null;
            }
            setLoading(false);
        }
      } catch (err: any) {
        console.error("Polling error:", err);
        setError(err.message || 'Failed to fetch progress');
        // Optional: Stop polling on repeated errors to avoid spamming
        if (pollInterval.current) {
            clearInterval(pollInterval.current);
            pollInterval.current = null;
        }
        setLoading(false);
      }
    };

    setLoading(true);
    fetchProgress(); // Initial fetch

    // Poll every 3 seconds
    pollInterval.current = setInterval(fetchProgress, 3000);

    // Cleanup
    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [executionId]);

  return { progress, loading, error };
};
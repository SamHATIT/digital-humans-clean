import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProject, startExecution, type Project } from '../services/api';
import { AGENTS } from '../lib/constants';

const ExecutionPage: React.FC = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      if (!projectId) return;
      try {
        const data = await getProject(projectId);
        setProject(data);
        // Pre-select agents from project definition or default to required
        if (data.selected_agents && data.selected_agents.length > 0) {
            setSelectedAgents(data.selected_agents);
        } else {
            setSelectedAgents(['pm', 'ba', 'architect']);
        }
      } catch (error) {
        console.error("Error fetching project:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProject();
  }, [projectId]);

  const handleStart = async () => {
    if (!project) return;
    setIsStarting(true);
    try {
      const response = await startExecution(project.id, selectedAgents);
      navigate(`/execution/${response.execution_id}`);
    } catch (error) {
      console.error("Failed to start execution:", error);
      alert("Failed to start execution. Check console.");
      setIsStarting(false);
    }
  };

  const toggleAgent = (agentId: string) => {
    // Prevent deselecting required agents if strict logic is needed, 
    // but for flexibility allow user to choose
    if (selectedAgents.includes(agentId)) {
      setSelectedAgents(selectedAgents.filter(id => id !== agentId));
    } else {
      setSelectedAgents([...selectedAgents, agentId]);
    }
  };

  if (isLoading) return <div className="text-white text-center mt-20">Loading project configuration...</div>;
  if (!project) return <div className="text-red-400 text-center mt-20">Project not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-white mb-2">{project.name}</h1>
            <p className="text-slate-400">Configure your agent team before launch.</p>
        </div>
        <button 
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white"
        >
            ← Back
        </button>
      </div>

      {/* Agent Selection Grid */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 backdrop-blur-sm">
        <h2 className="text-xl font-semibold text-white mb-6">Team Composition</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AGENTS.map((agent) => {
            const isSelected = selectedAgents.includes(agent.id);
            return (
              <div
                key={agent.id}
                onClick={() => toggleAgent(agent.id)}
                className={`relative flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'bg-cyan-900/20 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.1)]'
                    : 'bg-slate-900/50 border-slate-700 hover:bg-slate-800'
                }`}
              >
                <div className="relative">
                    <img src={agent.avatar} alt={agent.name} className="w-14 h-14 rounded-full object-cover" />
                    {isSelected && (
                        <div className="absolute -bottom-1 -right-1 bg-cyan-500 text-black rounded-full p-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                    )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`font-semibold ${isSelected ? 'text-cyan-400' : 'text-slate-300'}`}>
                        {agent.name}
                    </h3>
                    {agent.required && <span className="text-[10px] uppercase tracking-wider text-slate-500 bg-slate-800 px-2 py-0.5 rounded">Required</span>}
                  </div>
                  <p className="text-sm text-slate-500 mt-1 leading-relaxed">{agent.description}</p>
                  <div className="mt-2 text-xs text-slate-600 flex items-center gap-1">
                    <span>⏱ ~{agent.estimatedTime} min</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="sticky bottom-8">
        <button
          onClick={handleStart}
          disabled={isStarting || selectedAgents.length === 0}
          className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-lg font-bold py-4 rounded-xl shadow-xl shadow-cyan-500/20 hover:shadow-cyan-500/40 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {isStarting ? (
            <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Initializing Workflow...
            </>
          ) : (
            <>
                Start Execution ({selectedAgents.length} Agents)
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ExecutionPage;

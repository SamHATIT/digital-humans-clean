import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useExecutionProgress } from '../hooks/useExecutionProgress';
import { AGENTS, type Agent } from '../lib/constants';
import { getDownloadUrl } from '../services/api';

const ExecutionMonitoringPage: React.FC = () => {
  const { executionId } = useParams();
  const { progress, loading, error } = useExecutionProgress(Number(executionId));

  if (loading && !progress) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 animate-pulse">Connecting to Neural Link...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center max-w-2xl mx-auto mt-10">
        <h3 className="text-red-500 font-bold text-xl mb-2">Connection Error</h3>
        <p className="text-red-400 mb-4">{error}</p>
        <Link to="/dashboard" className="text-white underline">Return to Dashboard</Link>
      </div>
    );
  }

  if (!progress) return null;

  const isComplete = progress.status === 'completed';
  const isFailed = progress.status === 'failed';

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Status Header */}
      <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-white">Execution #{progress.execution_id}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide ${
                isComplete ? 'bg-green-500/20 text-green-400' :
                isFailed ? 'bg-red-500/20 text-red-400' :
                'bg-cyan-500/20 text-cyan-400 animate-pulse'
            }`}>
              {progress.status}
            </span>
          </div>
          <p className="text-slate-400">Real-time agent orchestration monitoring</p>
        </div>
        
        {/* Global Progress Bar */}
        <div className="w-full md:w-1/2">
            <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Total Progress</span>
                <span className="text-white font-mono">{Math.round(progress.progress)}%</span>
            </div>
            <div className="w-full bg-slate-700/50 rounded-full h-4 overflow-hidden border border-slate-600/50">
                <div 
                    className={`h-full transition-all duration-1000 ease-out relative ${
                        isFailed ? 'bg-red-500' : 'bg-gradient-to-r from-cyan-500 to-purple-600'
                    }`}
                    style={{ width: `${progress.progress}%` }}
                >
                    {!isComplete && !isFailed && (
                        <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite] w-full"></div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* Agents Flow */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {/* Render Completed Agents */}
        {progress.completed_agents.map(agentId => {
            const agent = AGENTS.find(a => a.id === agentId);
            if (!agent) return null;
            return <AgentCard key={agentId} agent={agent} status="completed" />;
        })}

        {/* Render Current Agent */}
        {progress.current_agent && (
            (() => {
                const agent = AGENTS.find(a => a.id === progress.current_agent);
                return agent ? <AgentCard key={agent.id} agent={agent} status="working" /> : null;
            })()
        )}

        {/* Determine pending agents is hard without knowing the full list passed to execute initially. 
            However, the prompt focuses on monitoring what IS happening. 
            We can infer strictly from the context of "completed" and "current". 
            Future/pending agents might not be in the API response structure provided in prompt 
            (it only lists current and completed). 
            So we only show what the API gives us to be safe and strictly adhere to "No Mocks".
        */}
      </div>

      {/* Terminal / Output Log Preview (Optional Enhancement based on 'agent_outputs') */}
      {Object.keys(progress.agent_outputs).length > 0 && (
        <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-4 font-mono text-sm text-slate-300 overflow-hidden">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="ml-2 text-slate-500">System Logs</span>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {Object.entries(progress.agent_outputs).map(([agentId, _output]) => (
                    <div key={agentId} className="border-l-2 border-slate-700 pl-3 py-1">
                        <span className="text-cyan-500">[{agentId.toUpperCase()}]</span>: <span className="text-slate-400">Output generated successfully.</span>
                        {/* We assume output is large so we don't dump it all, just indication */}
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* Download Action */}
      {isComplete && (
        <div className="flex justify-center pt-8 pb-20">
            <a 
                href={getDownloadUrl(progress.execution_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white text-lg font-bold py-4 px-12 rounded-xl shadow-lg shadow-green-500/20 transform hover:scale-105 transition-all flex items-center gap-3"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                Download SDS Document
            </a>
        </div>
      )}
    </div>
  );
};

const AgentCard: React.FC<{ agent: Agent; status: 'completed' | 'working' | 'pending' }> = ({ agent, status }) => {
    return (
        <div className={`relative p-4 rounded-xl border transition-all duration-500 ${
            status === 'working' 
                ? 'bg-cyan-900/10 border-cyan-500 ring-1 ring-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.15)] scale-105 z-10' 
                : status === 'completed'
                ? 'bg-slate-800/50 border-green-500/30 opacity-80'
                : 'bg-slate-900 border-slate-800 opacity-50'
        }`}>
            <div className="flex flex-col items-center text-center">
                <div className="relative">
                    <img 
                        src={agent.avatar} 
                        alt={agent.name} 
                        className={`w-16 h-16 rounded-full mb-3 border-2 ${
                            status === 'working' ? 'border-cyan-400 animate-pulse' : 
                            status === 'completed' ? 'border-green-500' : 'border-slate-700'
                        }`} 
                    />
                    {status === 'completed' && (
                        <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-1">
                             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                    )}
                </div>
                <h3 className="text-white font-medium text-sm mb-1">{agent.name.split('(')[0]}</h3>
                <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                    status === 'working' ? 'bg-cyan-500/20 text-cyan-400' : 
                    status === 'completed' ? 'bg-green-500/10 text-green-400' : 'text-slate-500'
                }`}>
                    {status === 'working' ? 'PROCESSING' : status === 'completed' ? 'DONE' : 'WAITING'}
                </span>
            </div>
        </div>
    );
}

export default ExecutionMonitoringPage;

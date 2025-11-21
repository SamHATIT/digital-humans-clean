import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import Avatar from '../components/ui/Avatar';
import AgentThoughtModal from '../components/AgentThoughtModal';
import { projectService } from '../services/api';
import { socketService } from '../services/socketService';
import { AGENTS } from '../lib/constants';
import { ExecutionStatus, LogEntry } from '../types';
import { Agent } from '../lib/constants';

interface ExecutionProps {
  projectId: string;
}

const Execution: React.FC<ExecutionProps> = ({ projectId }) => {
  const [status, setStatus] = useState<ExecutionStatus | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Connect Socket on Mount
  useEffect(() => {
    socketService.connect(projectId);

    // Listen for real-time logs
    socketService.on('log', (log: LogEntry) => {
        setLogs(prev => [...prev, log]);
        // Auto-scroll
        if (logContainerRef.current) {
            logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
    });

    // Listen for status updates (progress, active agents)
    socketService.on('status', (newStatus: ExecutionStatus) => {
        setStatus(prev => ({ ...prev, ...newStatus }));
    });

    return () => {
        socketService.disconnect();
    };
  }, [projectId]);

  const getAgentByName = (name: string) => AGENTS.find(a => a.name.includes(name.split(' ')[0])) || AGENTS[0];
  const sophie = getAgentByName("Sophie");
  const isComplete = status?.status === 'completed';

  const handleAgentClick = (agent: Agent) => {
      setSelectedAgent(agent);
  };

  return (
    <div className="min-h-screen bg-[#0B1120]">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Status Bar with Progress */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 mb-8 shadow-lg backdrop-blur-md">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-white mb-2 md:mb-0 flex items-center gap-2">
                    <span>Status:</span>
                    <span className={`capitalize px-3 py-1 rounded-full text-sm ${isComplete ? 'bg-green-900/50 text-green-400 border border-green-800' : 'bg-blue-900/50 text-blue-400 border border-blue-800'}`}>
                        {status?.status || 'Initializing'}
                    </span>
                </h2>
                <div className="flex gap-4 items-center">
                    <div className="text-slate-400 text-sm font-mono bg-slate-900 px-3 py-1 rounded border border-slate-800">
                        Connection: <span className="text-green-400">● Live Socket</span>
                    </div>
                    <div className="text-slate-400 text-sm font-mono bg-slate-900 px-3 py-1 rounded border border-slate-800">
                        Stage: <span className="text-white">{status?.current_stage || 'Handshake'}</span>
                    </div>
                </div>
            </div>
            
            <div className="relative h-4 bg-slate-900 rounded-full overflow-hidden shadow-inner">
                <div 
                    className={`absolute top-0 left-0 h-full transition-all duration-500 ease-linear ${isComplete ? 'bg-green-500' : 'bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600'}`}
                    style={{ width: `${status?.progress || 0}%` }}
                />
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Orchestration Visualizer */}
            <div className="lg:col-span-1 flex flex-col h-full">
                <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6 flex-1 relative overflow-hidden min-h-[500px]">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                    
                    <h3 className="text-xl font-semibold text-white flex items-center mb-8 relative z-10">
                        <span className="w-2 h-2 bg-purple-500 rounded-full mr-3 animate-pulse"></span>
                        Active Neural Net
                    </h3>

                    <div className="flex flex-col items-center relative z-10 space-y-8">
                        
                        {/* Sophie (Root) */}
                        <div className="cursor-pointer hover:scale-105 transition-transform" onClick={() => handleAgentClick(sophie)}>
                            <Avatar 
                                src={sophie.avatar} 
                                alt={sophie.name} 
                                size="xl" 
                                className="border-4 border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.4)]" 
                                isActive={true}
                            />
                        </div>

                        {/* Active Agents Grid */}
                        <div className="grid grid-cols-2 gap-8 w-full px-4">
                             {status?.active_agents?.filter(id => id !== 'sophie').map((agentId) => {
                                 const agent = getAgentByName(agentId);
                                 return (
                                     <div key={agentId} className="flex flex-col items-center cursor-pointer group" onClick={() => handleAgentClick(agent)}>
                                         <div className="relative">
                                             <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-8 w-0.5 h-8 bg-gradient-to-b from-purple-500 to-cyan-500 opacity-50"></div>
                                             <Avatar src={agent.avatar} alt={agent.name} size="lg" isActive={true} className="group-hover:ring-2 ring-white transition-all" />
                                             {/* "Click me" hint */}
                                             <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping"></div>
                                         </div>
                                         <p className="text-white font-bold mt-2 text-sm">{agent.name}</p>
                                         <p className="text-[10px] text-cyan-400">Thinking...</p>
                                     </div>
                                 )
                             })}
                        </div>

                        {isComplete && (
                            <div className="mt-12 text-green-400 font-bold text-xl animate-bounce">
                                Process Complete
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Real-time Terminal */}
            <div className="lg:col-span-2 flex flex-col gap-8">
                <div className="bg-[#0c0c0c] rounded-xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col h-[500px]">
                    <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex items-center justify-between">
                         <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="ml-2 text-xs text-slate-400 font-mono">/var/log/digital_humans/stream.log</span>
                        </div>
                        <div className="text-[10px] text-slate-500">WS: Connected</div>
                    </div>
                    
                    <div ref={logContainerRef} className="p-4 overflow-y-auto flex-1 font-mono text-sm space-y-2 custom-scrollbar">
                        {logs.length === 0 && <span className="text-slate-600 animate-pulse">_ Waiting for datastream...</span>}
                        
                        {logs.map((log, idx) => (
                            <div key={idx} className="animate-fade-in flex gap-3 group hover:bg-white/5 p-1">
                                <span className="text-slate-600 shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                <span className={`font-bold shrink-0 w-20 uppercase text-right ${
                                    log.agent_name === 'Sophie' ? 'text-purple-500' : 'text-cyan-500'
                                }`}>{log.agent_name}:</span>
                                <span className="text-slate-300 break-all">{log.message}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

        </div>
      </main>

      {/* Thought Bubble Modal */}
      {selectedAgent && (
          <AgentThoughtModal 
            agent={selectedAgent} 
            isOpen={!!selectedAgent} 
            onClose={() => setSelectedAgent(null)} 
          />
      )}

    </div>
  );
};

export default Execution;
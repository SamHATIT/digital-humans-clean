import React from 'react';
import Avatar from './ui/Avatar';
import { Agent } from '../lib/constants';

interface AgentThoughtModalProps {
  agent: Agent;
  isOpen: boolean;
  onClose: () => void;
}

const AgentThoughtModal: React.FC<AgentThoughtModalProps> = ({ agent, isOpen, onClose }) => {
  if (!isOpen) return null;

  // Mock data based on role
  const getMockContext = () => {
    switch(agent.role) {
      case 'Project Manager': 
        return { task: "Reviewing timeline variance", files: ["Schedule.xml", "Risks.csv"], thought: "Velocity is stable, but QA phase might need buffer." };
      case 'Apex Developer':
        return { task: "Writing AccountTriggerHandler", files: ["AccountTrigger.trigger", "AccountService.cls"], thought: "Need to bulkify this query to avoid governor limits." };
      case 'Business Analyst':
        return { task: "Mapping User Stories", files: ["Requirements.doc"], thought: "The client's requirement for 'automatic joy' is ambiguous." };
      default:
        return { task: "Processing data...", files: ["system_core.log"], thought: "Optimizing internal weights for next token prediction." };
    }
  };

  const context = getMockContext();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 border border-slate-600 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up">
        
        {/* Header */}
        <div className="bg-slate-900/50 p-6 border-b border-slate-700 flex items-center gap-4">
           <Avatar src={agent.avatar} alt={agent.name} size="lg" isActive={true} />
           <div>
             <h3 className="text-xl font-bold text-white">{agent.name}</h3>
             <p className="text-cyan-400 text-sm uppercase tracking-wider">{agent.role}</p>
           </div>
           <button onClick={onClose} className="ml-auto text-slate-400 hover:text-white">
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
             </svg>
           </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Thought Bubble UI */}
          <div className="relative bg-white/5 rounded-xl p-5 border border-cyan-500/30">
             <div className="absolute -top-3 left-6 bg-cyan-900 text-cyan-300 text-xs font-bold px-2 py-1 rounded uppercase">Current Thought Chain</div>
             <p className="text-lg text-slate-200 font-serif italic leading-relaxed">
               "{context.thought}"
             </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
               <h4 className="text-slate-500 text-xs uppercase font-bold mb-2">Current Task</h4>
               <p className="text-white text-sm">{context.task}</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
               <h4 className="text-slate-500 text-xs uppercase font-bold mb-2">Context / Files</h4>
               <ul className="text-cyan-400 text-sm font-mono space-y-1">
                 {context.files.map((f, i) => <li key={i}>📄 {f}</li>)}
               </ul>
            </div>
          </div>
          
          {/* Memory Usage Mock */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
               <span>Context Window Usage</span>
               <span>4,092 / 128,000 tokens</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
               <div className="h-full bg-gradient-to-r from-green-400 to-cyan-500 w-[12%]"></div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default AgentThoughtModal;
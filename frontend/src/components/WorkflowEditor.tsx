import React, { useState } from 'react';
import { AGENTS } from '../lib/constants';
import { Agent } from '../lib/constants';
import { Phase, WorkflowStage } from '../types';
import Avatar from './ui/Avatar';

interface WorkflowEditorProps {
  selectedAgents: string[];
  onWorkflowChange: (workflow: WorkflowStage[]) => void;
}

const PHASES: Phase[] = ['Discovery', 'Design', 'Build', 'QA', 'Release'];

const WorkflowEditor: React.FC<WorkflowEditorProps> = ({ onWorkflowChange }) => {
  const [assignments, setAssignments] = useState<Record<Phase, string[]>>({
    'Discovery': ['pm', 'ba'],
    'Design': ['architect'],
    'Build': ['apex', 'lwc'],
    'QA': ['qa'],
    'Release': ['devops']
  });

  const [draggedAgent, setDraggedAgent] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, agentId: string) => {
    setDraggedAgent(agentId);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDrop = (e: React.DragEvent, phase: Phase) => {
    e.preventDefault();
    if (!draggedAgent) return;

    setAssignments(prev => {
      const currentPhaseAgents = prev[phase];
      if (!currentPhaseAgents.includes(draggedAgent)) {
        const newAssignments = {
          ...prev,
          [phase]: [...currentPhaseAgents, draggedAgent]
        };
        updateParent(newAssignments);
        return newAssignments;
      }
      return prev;
    });
    setDraggedAgent(null);
  };

  const removeAgentFromPhase = (phase: Phase, agentId: string) => {
    if (phase === 'Discovery' && (agentId === 'pm' || agentId === 'ba')) return;

    setAssignments(prev => {
      const newAssignments = {
        ...prev,
        [phase]: prev[phase].filter(id => id !== agentId)
      };
      updateParent(newAssignments);
      return newAssignments;
    });
  };

  const updateParent = (newAssignments: Record<Phase, string[]>) => {
    const workflow: WorkflowStage[] = Object.entries(newAssignments).map(([phase, agents]) => ({
      phase: phase as Phase,
      agents
    }));
    onWorkflowChange(workflow);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          Available Agents
        </h3>
        <div className="flex flex-wrap gap-3 p-4 bg-slate-900/50 rounded-lg min-h-[100px] border border-slate-800 border-dashed">
          {AGENTS.map(agent => (
            <div 
              key={agent.id}
              draggable
              onDragStart={(e) => handleDragStart(e, agent.id)}
              className="flex items-center gap-2 bg-slate-800 border border-slate-600 hover:border-cyan-500 rounded-full px-3 py-1.5 cursor-grab active:cursor-grabbing transition-all hover:scale-105"
            >
              <Avatar src={agent.avatar} alt={agent.name} size="sm" />
              <div>
                <p className="text-xs font-bold text-white">{agent.name}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-slate-500 text-xs mt-2 italic text-center">Drag agents into the phases below</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {PHASES.map((phase, index) => (
          <div 
            key={phase}
            onDrop={(e) => handleDrop(e, phase)}
            onDragOver={handleDragOver}
            className="bg-slate-800/30 border border-slate-700 rounded-xl flex flex-col min-h-[300px] relative group hover:bg-slate-800/60 transition-colors"
          >
            <div className="p-3 border-b border-slate-700/50 bg-slate-900/30 rounded-t-xl">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs font-mono">0{index + 1}</span>
                <span className="text-xs bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full">{assignments[phase].length}</span>
              </div>
              <h4 className="text-cyan-400 font-bold mt-1">{phase}</h4>
            </div>

            <div className="flex-1 p-2 space-y-2">
              {assignments[phase].length === 0 && (
                <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-800 rounded-lg">
                  <span className="text-slate-600 text-xs">Drop Here</span>
                </div>
              )}
              {assignments[phase].map(agentId => {
                const agent = AGENTS.find(a => a.id === agentId);
                if (!agent) return null;
                return (
                  <div key={agentId} className="flex items-center gap-2 bg-slate-700/50 p-2 rounded-lg border border-slate-600 group/card relative">
                    <Avatar src={agent.avatar} alt={agent.name} size="sm" />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-200 truncate">{agent.name}</p>
                    </div>
                    <button 
                      onClick={() => removeAgentFromPhase(phase, agent.id)}
                      className="absolute top-1 right-1 text-slate-500 hover:text-red-400 opacity-0 group-hover/card:opacity-100 transition-opacity"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WorkflowEditor;

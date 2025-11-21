import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import WorkflowEditor from '../components/WorkflowEditor';
import { projects } from '../services/api';
import { WorkflowStage } from '../types';

const Dashboard: React.FC = () => {
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [workflow, setWorkflow] = useState<WorkflowStage[]>([]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName || !description) return;

    setLoading(true);
    try {
      // We now pass the workflow structure too, though the mock API might just look at the agents
      const allAgents = workflow.flatMap(w => w.agents);
      const uniqueAgents = Array.from(new Set(allAgents)) as string[];

      const project = await projects.create(projectName, description, uniqueAgents);
      window.location.hash = `#/execution/${project.id}`;
    } catch (err) {
      console.error("Failed to create project", err);
      alert("Failed to create project. Please check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120]">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
            Orchestrate your Vision
          </h1>
          <p className="mt-2 text-slate-400">
            Design the workflow. Drag agents into phases. Launch the swarm.
          </p>
        </div>

        <form onSubmit={handleCreateProject} className="space-y-8">
            {/* Project Basics */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 shadow-lg backdrop-blur-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-2">Project Name</label>
                        <input
                            type="text"
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                            placeholder="e.g. CRM Migration 2024"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-2">Requirements</label>
                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                            placeholder="Describe your goal..."
                            required
                        />
                    </div>
                </div>
            </div>

            {/* New Drag and Drop Workflow Editor */}
            <WorkflowEditor 
                selectedAgents={[]} 
                onWorkflowChange={setWorkflow} 
            />

            <div className="flex justify-end pt-6">
                <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 text-white font-bold text-lg shadow-lg shadow-cyan-900/40 hover:shadow-cyan-500/40 transform hover:-translate-y-1 transition-all duration-200 disabled:opacity-50"
                >
                    {loading ? 'Initializing Squad...' : 'Launch Orchestration'}
                </button>
            </div>
        </form>

      </main>
    </div>
  );
};

export default Dashboard;
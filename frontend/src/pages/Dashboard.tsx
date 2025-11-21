import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjects, createProject, type Project } from '../services/api';
import { AGENTS } from '../lib/constants';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<string[]>(['pm', 'ba', 'architect']); // Default required agents

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const data = await getProjects();
      // Handle response structure { projects: [], total: number }
      if (data && Array.isArray(data.projects)) {
        setProjects(data.projects);
      } else if (Array.isArray(data)) {
        // Fallback if API changes format
        setProjects(data);
      }
    } catch (error) {
      console.error("Failed to load projects", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProject(newName, newDesc, selectedAgents);
      setIsModalOpen(false);
      setNewName('');
      setNewDesc('');
      setSelectedAgents(['pm', 'ba', 'architect']);
      loadProjects();
    } catch (error) {
      console.error("Failed to create project", error);
      alert("Failed to create project");
    }
  };

  const toggleAgent = (agentId: string) => {
    if (selectedAgents.includes(agentId)) {
      setSelectedAgents(selectedAgents.filter(id => id !== agentId));
    } else {
      setSelectedAgents([...selectedAgents, agentId]);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-2">
            Dashboard
          </h1>
          <p className="text-slate-400">Manage your implementation projects and agents.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-white text-slate-900 px-6 py-3 rounded-lg font-semibold hover:bg-cyan-50 transition-colors flex items-center gap-2 shadow-lg shadow-white/10"
        >
          <span className="text-xl">+</span> New Project
        </button>
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-slate-800/50 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/30 rounded-3xl border border-slate-800 border-dashed">
          <p className="text-slate-400 text-lg">No projects found. Start by creating one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group bg-slate-800/50 hover:bg-slate-800/80 backdrop-blur-sm border border-slate-700 hover:border-cyan-500/50 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/10 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-white group-hover:text-cyan-400 transition-colors">
                    {project.name}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    project.status === 'completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                    project.status === 'active' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                    'bg-slate-700 text-slate-400 border-slate-600'
                  }`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mb-6 line-clamp-3">
                  {project.description}
                </p>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-700">
                <div className="flex -space-x-2">
                    {/* Use real agent avatars based on stored IDs if available, or generic logic */}
                    {project.selected_agents && project.selected_agents.slice(0, 3).map(agentId => {
                        const agent = AGENTS.find(a => a.id === agentId);
                        return agent ? (
                            <img key={agentId} src={agent.avatar} alt={agent.id} className="w-8 h-8 rounded-full border-2 border-slate-800" title={agent.name} />
                        ) : null;
                    })}
                    {project.selected_agents && project.selected_agents.length > 3 && (
                        <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-800 flex items-center justify-center text-xs text-white">
                            +{project.selected_agents.length - 3}
                        </div>
                    )}
                </div>
                <button
                  onClick={() => navigate(`/project/${project.id}/execute`)}
                  className="text-sm font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  Open Project →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1E293B] border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-700 bg-slate-800/50">
              <h2 className="text-2xl font-bold text-white">New Project</h2>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Project Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  placeholder="e.g., Sales Cloud Migration"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent h-24"
                  placeholder="Describe the implementation goals..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-4">Select Agents</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {AGENTS.map(agent => (
                    <div
                      key={agent.id}
                      onClick={() => toggleAgent(agent.id)}
                      className={`cursor-pointer p-3 rounded-xl border transition-all flex items-center gap-3 ${
                        selectedAgents.includes(agent.id)
                          ? 'bg-cyan-500/10 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                          : 'bg-slate-800 border-slate-700 hover:border-slate-600 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={agent.avatar} alt={agent.id} className="w-8 h-8 rounded-full" />
                      <span className={`text-sm font-medium ${selectedAgents.includes(agent.id) ? 'text-cyan-400' : 'text-slate-400'}`}>
                        {agent.name.split('(')[0]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

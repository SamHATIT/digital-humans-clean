import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import WorkflowEditor from '../components/WorkflowEditor';
import type { WorkflowStage } from '../components/WorkflowEditor';
import { projects } from '../services/api';

export default function WorkflowConfig() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [workflow, setWorkflow] = useState<WorkflowStage[]>([]);
  const [projectName, setProjectName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadProject();
  }, [projectId]);

  const loadProject = async () => {
    if (!projectId) return;
    
    try {
      setIsLoading(true);
      const project = await projects.get(parseInt(projectId));
      setProjectName(project.name);
      
      if (project.workflow_config) {
        setWorkflow(project.workflow_config);
      }
    } catch (error) {
      console.error('Failed to load project:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveWorkflow = async () => {
    if (!projectId) return;
    
    try {
      setIsSaving(true);
      await projects.update(parseInt(projectId), {
        workflow_config: workflow
      });
      alert('Workflow configuration saved!');
      navigate(`/execution/${projectId}`);
    } catch (error: any) {
      console.error('Failed to save workflow:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] p-8">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate(`/execution/${projectId}`)}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-2">
            Workflow Configuration
          </h1>
          <p className="text-slate-400">Project: {projectName}</p>
        </div>

        <WorkflowEditor 
          selectedAgents={[]}
          onWorkflowChange={setWorkflow}
        />

        <div className="flex justify-end gap-4 mt-8">
          <button
            onClick={() => navigate(`/execution/${projectId}`)}
            className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveWorkflow}
            disabled={isSaving}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            <Save size={20} />
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

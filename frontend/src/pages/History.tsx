import React from 'react';
import Navbar from '../components/Navbar';

const History: React.FC = () => {
  // Mock Data
  const stats = [
    { label: 'Projects Completed', value: '14', change: '+2 this week', color: 'cyan' },
    { label: 'Lines of Code', value: '84,209', change: '+12.5% efficiency', color: 'purple' },
    { label: 'Time Saved', value: '420h', change: 'vs Manual Dev', color: 'green' },
    { label: 'Bugs Caught', value: '89', change: 'by Elena (QA)', color: 'red' },
  ];

  const projects = [
    { id: 'PROJ-001', name: 'CRM Migration', date: '2023-10-24', status: 'Completed', impact: 'High' },
    { id: 'PROJ-002', name: 'Loyalty Portal', date: '2023-11-02', status: 'Completed', impact: 'Medium' },
    { id: 'PROJ-003', name: 'Partner API', date: '2023-11-15', status: 'Failed', impact: 'Low' },
    { id: 'PROJ-004', name: 'Q4 Sales Dashboard', date: '2023-12-01', status: 'In Progress', impact: 'High' },
  ];

  return (
    <div className="min-h-screen bg-[#0B1120]">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
            <h1 className="text-3xl font-bold text-white">Performance Analytics</h1>
            <p className="text-slate-400 mt-2">Metrics across your Digital Humans workforce.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {stats.map((stat, idx) => (
                <div key={idx} className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl relative overflow-hidden group hover:bg-slate-800 transition-colors">
                    <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity bg-${stat.color}-500 blur-2xl w-24 h-24 rounded-full`}></div>
                    <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
                    <h3 className="text-3xl font-bold text-white mt-2">{stat.value}</h3>
                    <p className={`text-xs mt-2 font-mono text-${stat.color}-400`}>{stat.change}</p>
                </div>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Chart Area (Visual Mock) */}
            <div className="lg:col-span-2 bg-slate-800/30 border border-slate-700 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">Velocity Trend</h3>
                <div className="h-64 flex items-end justify-between gap-2">
                    {[40, 65, 55, 80, 70, 90, 100].map((h, i) => (
                        <div key={i} className="w-full bg-slate-700/30 rounded-t-lg relative group">
                            <div 
                                style={{ height: `${h}%` }} 
                                className="absolute bottom-0 w-full bg-gradient-to-t from-cyan-900 to-cyan-500 rounded-t-lg transition-all duration-500 group-hover:opacity-80"
                            ></div>
                            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-slate-500">W{i+1}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Projects */}
            <div className="bg-slate-800/30 border border-slate-700 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Recent Projects</h3>
                <div className="space-y-4">
                    {projects.map(p => (
                        <div key={p.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-800 hover:border-slate-600 transition-colors">
                            <div>
                                <div className="text-white text-sm font-bold">{p.name}</div>
                                <div className="text-slate-500 text-xs">{p.date}</div>
                            </div>
                            <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold 
                                ${p.status === 'Completed' ? 'bg-green-900/30 text-green-400' : 
                                  p.status === 'Failed' ? 'bg-red-900/30 text-red-400' : 'bg-blue-900/30 text-blue-400'}`}>
                                {p.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>

      </main>
    </div>
  );
};

export default History;
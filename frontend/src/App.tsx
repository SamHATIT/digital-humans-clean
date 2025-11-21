import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ExecutionPage from './pages/ExecutionPage';
import ExecutionMonitoringPage from './pages/ExecutionMonitoringPage';
import Analytics from './pages/Analytics';
import Navbar from './components/Navbar';

// Layout component to wrap authenticated routes
const ProtectedLayout = () => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans selection:bg-cyan-500/30">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/project/:projectId/execute" element={<ExecutionPage />} />
          <Route path="/execution/:executionId" element={<ExecutionMonitoringPage />} />
          <Route path="/analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
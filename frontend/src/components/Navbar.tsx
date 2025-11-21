import React from 'react';
import { auth } from '../services/api';

const Navbar: React.FC = () => {
  const username = localStorage.getItem('username') || 'Guest User';

  return (
    <nav className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {/* Logo / Brand */}
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">DH</span>
                </div>
                <span className="text-white font-bold text-xl tracking-tight">Digital Humans</span>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <a href="#/" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Dashboard</a>
                <a href="#/history" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">History</a>
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6 gap-4">
              <span className="text-gray-400 text-sm">Hello, <span className="text-cyan-400">{username}</span></span>
              <button
                onClick={() => auth.logout()}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-md text-sm font-medium border border-slate-700 transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
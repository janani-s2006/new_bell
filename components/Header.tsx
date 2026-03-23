
import React from 'react';

interface HeaderProps {
  activeTab: 'dashboard' | 'config' | 'instructions';
  setActiveTab: (tab: 'dashboard' | 'config' | 'instructions') => void;
  onLogout: () => void;
  hasInstructionsTab?: boolean;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, onLogout, hasInstructionsTab }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200">
                <i className="fas fa-bell text-white text-xl"></i>
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Bell <span className="text-indigo-600">System</span></h1>
            </div>
            
            <div className="hidden lg:flex items-center space-x-2 px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-tight">Cloud Synced</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 sm:space-x-4">
            <nav className="flex space-x-1 sm:space-x-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  activeTab === 'dashboard' 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('config')}
                className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  activeTab === 'config' 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                Config
              </button>
              {hasInstructionsTab && (
                <button
                  onClick={() => setActiveTab('instructions')}
                  className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                    activeTab === 'instructions' 
                      ? 'bg-indigo-50 text-indigo-700' 
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Instructions
                </button>
              )}
            </nav>
            
            <div className="h-6 w-px bg-slate-200 mx-1"></div>
            
            <button
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all flex items-center space-x-2 group"
              title="Logout"
            >
              <i className="fas fa-sign-out-alt text-sm group-hover:translate-x-0.5 transition-transform"></i>
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-tight">Exit</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

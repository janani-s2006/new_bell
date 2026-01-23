
import React from 'react';
import { DatabaseState, ScheduleType, Department } from '../types';

interface DashboardProps {
  db: DatabaseState;
  onToggleMode: (type: ScheduleType) => void;
  onToggleAll: (val: boolean) => void;
  onTriggerBell: (deptId: string | 'all') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ db, onToggleMode, onToggleAll, onTriggerBell }) => {
  const lastUpdateDate = new Date(db.system.lastConfigUpdate).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Quick Controls</h2>
            <p className="text-sm text-slate-500">
              Cloud last synced at <span className="text-indigo-600 font-mono font-bold">{lastUpdateDate}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => onToggleMode(ScheduleType.NORMAL)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                db.system.activeScheduleType === ScheduleType.NORMAL 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Academic Mode
            </button>
            <button 
              onClick={() => onToggleMode(ScheduleType.EXAM)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                db.system.activeScheduleType === ScheduleType.EXAM 
                  ? 'bg-orange-600 text-white shadow-md' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Exam Mode
            </button>
            <button 
              onClick={() => onTriggerBell('all')}
              className="px-4 py-2 bg-rose-50 text-rose-600 rounded-lg text-sm font-bold border border-rose-100 hover:bg-rose-100 transition-colors"
            >
              <i className="fas fa-volume-up mr-2"></i> Trigger All
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-indigo-600 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider mb-1">Active Mode</p>
            <h3 className="text-2xl font-black capitalize">{db.system.activeScheduleType}</h3>
          </div>
          <i className="fas fa-clock absolute -bottom-4 -right-4 text-7xl text-indigo-500 opacity-30"></i>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Bells</p>
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-800">{db.departments.length}</h3>
            <span className="flex h-3 w-3 rounded-full bg-green-500 animate-pulse"></span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Central Sync</p>
          <div className="flex items-center space-x-3">
             <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={db.system.allDepartmentsMode} 
                onChange={(e) => onToggleAll(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
            <span className="text-sm font-medium text-slate-700">Broadcast</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Day Start</p>
          <h3 className="text-2xl font-bold text-indigo-600">
            {db.schedules[db.system.activeScheduleType].slots[0]?.startTime || '--:--'}
          </h3>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Connected Departments</h3>
          <span className="text-xs font-medium text-slate-500 uppercase">IoT Node Status</span>
        </div>
        <div className="divide-y divide-slate-100">
          {db.departments.map((dept) => (
            <div key={dept.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-xs">
                  {dept.name.slice(0, 2)}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">{dept.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">
                    {dept.lastBellTriggered ? `Last Bell: ${dept.lastBellTriggered}` : 'No activity logged'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${dept.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                  {dept.isActive ? 'Ready' : 'Offline'}
                </span>
                <button 
                  onClick={() => onTriggerBell(dept.id)}
                  className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all"
                  title="Test Bell"
                >
                  <i className="fas fa-bell"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

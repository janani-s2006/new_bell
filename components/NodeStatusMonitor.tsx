
import React from 'react';
import { Department } from '../types';

interface NodeStatusMonitorProps {
  departments: Department[];
}

const NodeStatusMonitor: React.FC<NodeStatusMonitorProps> = ({ departments }) => {
  const disconnectedDepts = departments.filter(d => !d.isActive);
  const totalCount = departments.length;
  const onlineCount = totalCount - disconnectedDepts.length;
  const allConnected = disconnectedDepts.length === 0;

  return (
    <div className={`rounded-xl shadow-sm border overflow-hidden transition-all duration-500 ${
      allConnected 
        ? 'bg-white border-emerald-100' 
        : 'bg-rose-50/30 border-rose-200 ring-1 ring-rose-100'
    }`}>
      {/* Header Bar */}
      <div className={`px-5 py-3 flex items-center justify-between border-b ${
        allConnected ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-100/50 border-rose-200'
      }`}>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${allConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]'}`}></div>
          <h3 className={`font-bold text-[11px] uppercase tracking-wider ${allConnected ? 'text-emerald-700' : 'text-rose-700'}`}>
            System Connectivity
          </h3>
        </div>
        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
          allConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-200 text-rose-800'
        }`}>
          {onlineCount}/{totalCount} ONLINE
        </span>
      </div>

      <div className="p-5">
        {allConnected ? (
          <div className="flex flex-col items-center text-center space-y-2 py-2">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-1">
              <i className="fas fa-satellite-dish text-xl"></i>
            </div>
            <h4 className="text-sm font-bold text-slate-800">All Nodes Synchronized</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-[200px]">
              Every department bell is correctly paired with the Firebase database.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-rose-100 text-rose-600 rounded-lg shrink-0">
                <i className="fas fa-exclamation-circle text-lg"></i>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">Connectivity Warning</h4>
                <p className="text-[11px] text-slate-500">
                  {disconnectedDepts.length} unit(s) failed to report a heartbeat.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Disconnected Units</p>
              {disconnectedDepts.map(dept => (
                <div key={dept.id} className="group relative overflow-hidden bg-white border border-rose-100 rounded-lg p-3 hover:border-rose-300 transition-all">
                  <div className="absolute top-0 left-0 w-1 h-full bg-rose-500"></div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-black text-rose-600 px-1.5 py-0.5 bg-rose-50 rounded">
                        {dept.id.toUpperCase()}
                      </span>
                      <h5 className="font-bold text-slate-800 text-xs">{dept.name}</h5>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-start space-x-2">
                    <span className="text-[9px] font-bold text-slate-400 mt-0.5 shrink-0 uppercase tracking-tighter">Issue:</span>
                    <p className="text-[10px] text-rose-600 font-medium italic leading-snug">
                      {dept.statusMessage || "The device is not responding to polling requests."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-slate-100">
          <button className="w-full py-2 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 hover:bg-slate-100 transition-all flex items-center justify-center space-x-2">
            <i className="fas fa-sync-alt text-[9px]"></i>
            <span>RE-SCAN NETWORK</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NodeStatusMonitor;


import React from 'react';
import { BellSlot } from '../types';

interface TimetablePreviewProps {
  slots: BellSlot[];
  days?: number[];
}

const TimetablePreview: React.FC<TimetablePreviewProps> = ({ slots, days = [] }) => {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const getTypeStyles = (type: string) => {
    switch(type) {
      case 'period': return 'bg-indigo-600';
      case 'interval': return 'bg-amber-500';
      case 'lunch': return 'bg-emerald-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4">
        <h3 className="font-bold text-slate-800">Visual Timeline</h3>
        <div className="flex flex-wrap gap-2">
           {days.length > 0 ? days.map(d => (
             <span key={d} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded uppercase">
               {dayNames[d]}
             </span>
           )) : (
             <span className="text-[10px] text-rose-500 font-bold uppercase italic">System Offline</span>
           )}
        </div>
      </div>
      
      <div className="p-6">
        <div className="space-y-4">
          {slots.map((slot, index) => {
            const isDisabled = slot.startTime === '00:00' && slot.endTime === '00:00';
            if (isDisabled) return null;

            return (
              <div key={index} className="flex items-center space-x-4 group">
                <div className="w-16 text-right">
                  <span className="text-[10px] font-mono font-bold text-indigo-600">{slot.startTime}</span>
                </div>
                
                <div className="flex-1 h-8 bg-slate-50 rounded-lg relative overflow-hidden border border-slate-100">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${getTypeStyles(slot.type)}`}></div>
                  <div className="flex items-center justify-between px-3 h-full">
                    <span className="text-[10px] font-bold text-slate-700">{slot.label}</span>
                    <span className="text-[9px] text-slate-400 italic">to</span>
                  </div>
                </div>

                <div className="w-16 text-left">
                  <span className="text-[10px] font-mono font-bold text-indigo-600">{slot.endTime}</span>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center space-x-6">
           <div className="flex items-center space-x-2">
             <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
             <span className="text-[9px] font-bold text-slate-400 uppercase">Period Bell</span>
           </div>
           <div className="flex items-center space-x-2">
             <div className="w-2 h-2 rounded-full bg-amber-500"></div>
             <span className="text-[9px] font-bold text-slate-400 uppercase">Short Break</span>
           </div>
           <div className="flex items-center space-x-2">
             <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
             <span className="text-[9px] font-bold text-slate-400 uppercase">Lunch</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default TimetablePreview;

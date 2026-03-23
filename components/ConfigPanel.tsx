
import React, { useState } from 'react';
import { DatabaseState, ScheduleType, ScheduleConfig, BellSlot } from '../types';

interface ConfigPanelProps {
  db: DatabaseState;
  onUpdate: (type: ScheduleType, config: ScheduleConfig) => void;
  onTypeChange: (type: ScheduleType) => void;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ db, onUpdate, onTypeChange }) => {
  const activeType = db.system.activeScheduleType;
  const config = db.schedules[activeType];
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDay());

  const handleDayToggle = (day: number) => {
    const newDays = config.daysEnabled.includes(day)
      ? config.daysEnabled.filter(d => d !== day)
      : [...config.daysEnabled, day].sort();
    onUpdate(activeType, { ...config, daysEnabled: newDays });
  };

  const handleSlotTimeChange = (index: number, field: 'startTime' | 'endTime', value: string) => {
    if (config.isDayWise) {
      const newDaily = { ...config.daySpecificSlots };
      const daySlots = [...(newDaily[selectedDay] || config.slots)];
      daySlots[index] = { ...daySlots[index], [field]: value };
      newDaily[selectedDay] = daySlots;
      onUpdate(activeType, { ...config, daySpecificSlots: newDaily });
    } else {
      const newSlots = [...config.slots];
      newSlots[index] = { ...newSlots[index], [field]: value };
      onUpdate(activeType, { ...config, slots: newSlots });
    }
  };

  const toggleDayWise = () => {
    onUpdate(activeType, { ...config, isDayWise: !config.isDayWise });
  };

  const resetSlots = () => {
    if (confirm("Reset all slots for this mode to 00:00?")) {
      if (config.isDayWise) {
        const newDaily = { ...config.daySpecificSlots };
        newDaily[selectedDay] = config.slots.map(s => ({ ...s, startTime: '00:00', endTime: '00:00' }));
        onUpdate(activeType, { ...config, daySpecificSlots: newDaily });
      } else {
        const reset = config.slots.map(s => ({ ...s, startTime: '00:00', endTime: '00:00' }));
        onUpdate(activeType, { ...config, slots: reset });
      }
    }
  };

  const days = [
    { label: 'S', val: 0 }, { label: 'M', val: 1 }, { label: 'T', val: 2 },
    { label: 'W', val: 3 }, { label: 'T', val: 4 }, { label: 'F', val: 5 }, { label: 'S', val: 6 },
  ];

  const currentSlots = config.isDayWise 
    ? (config.daySpecificSlots?.[selectedDay] || config.slots) 
    : config.slots;

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-6 bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold">Bell Configuration</h2>
            <div className="flex items-center space-x-2 mt-1">
              <p className="text-slate-400 text-sm">Mode: <span className="capitalize text-indigo-400 font-bold">{activeType}</span></p>
              <span className="text-slate-600">•</span>
              <p className="text-[10px] text-emerald-400 font-bold flex items-center">
                <i className="fas fa-check-circle mr-1"></i> Syncing to ESP32 Mesh
              </p>
            </div>
          </div>
          <div className="flex p-1 bg-slate-800 rounded-lg">
            {Object.values(ScheduleType).map((type) => (
              <button
                key={type}
                onClick={() => onTypeChange(type)}
                className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all capitalize ${
                  activeType === type ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="p-8 space-y-10">
          {/* Day Selection */}
          <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Operating Days</label>
              <div className="flex space-x-3">
                {days.map((day) => (
                  <button
                    key={day.val}
                    onClick={() => handleDayToggle(day.val)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all border ${
                      config.daysEnabled.includes(day.val)
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                        : 'bg-white text-slate-400 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={!!config.isDayWise} 
                    onChange={toggleDayWise}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">Day-wise Schedule</span>
              </div>
              <p className="text-[9px] text-slate-400 leading-tight max-w-[120px]">
                {config.isDayWise ? 'Each day has unique timings' : 'All days share one timing'}
              </p>
            </div>
          </section>

          {/* Day-specific Selector (Only if DayWise enabled) */}
          {config.isDayWise && (
            <section className="animate-in fade-in slide-in-from-top-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Configure Timing for:</label>
              <div className="flex flex-wrap gap-2">
                {days.map((day) => (
                  <button
                    key={day.val}
                    onClick={() => setSelectedDay(day.val)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                      selectedDay === day.val
                        ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200'
                        : 'bg-white text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {dayNames[day.val]}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Manual Entry Form */}
          <section>
            <div className="flex justify-between items-center mb-6">
               <h3 className="font-bold text-slate-800 flex items-center">
                 Timeline {config.isDayWise ? `for ${dayNames[selectedDay]}` : '(Global)'}
                 {config.isDayWise && <span className="ml-2 text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase">Active Edit</span>}
               </h3>
               <button 
                 onClick={resetSlots}
                 className="text-[10px] text-rose-500 font-bold uppercase hover:underline"
               >
                 Reset {config.isDayWise ? 'Daily' : 'All'} Timings
               </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {currentSlots.map((slot, idx) => {
                const isDisabled = slot.startTime === '00:00' && slot.endTime === '00:00';
                return (
                  <div key={idx} className={`group flex flex-col p-4 rounded-xl border transition-all ${
                    isDisabled ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200 shadow-sm hover:border-indigo-200'
                  }`}>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{slot.label}</span>
                      {isDisabled && <span className="text-[8px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold">Disabled</span>}
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <label className="block text-[9px] text-slate-400 uppercase font-bold mb-1">Start Bell</label>
                        <input 
                          type="time" 
                          value={slot.startTime} 
                          onChange={(e) => handleSlotTimeChange(idx, 'startTime', e.target.value)}
                          className="w-full bg-slate-50 border-none text-sm font-mono font-bold text-slate-700 rounded p-1 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="text-slate-300 self-end pb-2">
                        <i className="fas fa-arrow-right text-[10px]"></i>
                      </div>
                      <div className="flex-1">
                        <label className="block text-[9px] text-slate-400 uppercase font-bold mb-1">End Bell</label>
                        <input 
                          type="time" 
                          value={slot.endTime} 
                          onChange={(e) => handleSlotTimeChange(idx, 'endTime', e.target.value)}
                          className="w-full bg-slate-50 border-none text-sm font-mono font-bold text-slate-700 rounded p-1 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ConfigPanel;

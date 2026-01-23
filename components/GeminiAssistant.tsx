
import React, { useState } from 'react';
import { generateScheduleWithAI } from '../services/geminiService';
import { ScheduleConfig } from '../types';

interface GeminiAssistantProps {
  currentConfig: ScheduleConfig;
  onScheduleGenerated: (config: Partial<ScheduleConfig>) => void;
}

const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ currentConfig, onScheduleGenerated }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestions = [
    "Shift everything 15m later",
    "Set lunch to 1 hour",
    "Academic days are Mon-Fri",
    "Clear all afternoon periods"
  ];

  const handleAsk = async (textOverride?: string) => {
    const finalInput = textOverride || input;
    if (!finalInput.trim()) return;
    
    setLoading(true);
    setError(null);
    
    const result = await generateScheduleWithAI(finalInput, currentConfig);
    
    if (result && result.slots && result.slots.length === 11) {
      onScheduleGenerated(result);
      setInput('');
    } else {
      setError("The AI engine failed to return a valid schedule. Please refine your request.");
    }
    setLoading(false);
  };

  return (
    <div className={`relative bg-white p-6 rounded-xl shadow-sm border transition-all duration-500 ${loading ? 'border-orange-400 ring-4 ring-orange-50' : 'border-slate-100'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br from-orange-600 to-amber-600 flex items-center justify-center text-white shadow-lg ${loading ? 'animate-pulse' : ''}`}>
            <i className="fas fa-bolt text-xs"></i>
          </div>
          <h3 className="font-bold text-slate-800 text-sm">Groq AI Assistant</h3>
        </div>
        {loading && <span className="text-[10px] font-black text-orange-600 animate-pulse uppercase tracking-widest">Processing...</span>}
      </div>
      
      <p className="text-xs text-slate-500 mb-4 leading-relaxed">
        Describe changes naturally. Powered by Llama 3 on Groq for ultra-fast local environment execution.
      </p>

      <div className="space-y-4">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="e.g. Move the second interval to 3 PM..."
            className="w-full p-4 pr-12 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none h-24 resize-none transition-all placeholder:text-slate-400"
          />
          <button
            onClick={() => handleAsk()}
            disabled={loading || !input.trim()}
            className="absolute bottom-3 right-3 w-10 h-10 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-slate-200 transition-all shadow-md flex items-center justify-center"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-paper-plane"></i>}
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg flex items-center space-x-2 text-rose-600">
            <i className="fas fa-exclamation-circle text-xs"></i>
            <span className="text-[10px] font-bold">{error}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => handleAsk(s)}
              disabled={loading}
              className="text-[9px] font-bold text-slate-500 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 px-2.5 py-1.5 rounded-full border border-slate-200 transition-all uppercase tracking-tighter"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GeminiAssistant;

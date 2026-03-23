
import React, { useState, useEffect } from 'react';
// Fix: Standard modular imports from firebase packages
import { ref, onValue } from "firebase/database";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { db, auth } from './services/firebaseConfig';
import { ScheduleType, DatabaseState, ScheduleConfig, BellSlot, Department } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ConfigPanel from './components/ConfigPanel';
import TimetablePreview from './components/TimetablePreview';
import GeminiAssistant from './components/GeminiAssistant';
import NodeStatusMonitor from './components/NodeStatusMonitor';
import ProjectExplanation from './components/ProjectExplanation';
import LoginPage from './components/LoginPage';
import { updateActiveMode, toggleBroadcastMode, triggerManualBell, updateScheduleTimings, seedDatabase } from './services/databaseService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'config' | 'instructions'>('dashboard');
  const [dbState, setDbState] = useState<DatabaseState | null>(null);
  const [isEmpty, setIsEmpty] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [aiUpdateSuccess, setAiUpdateSuccess] = useState(false);

  // 1. Monitor Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Load Database Content (Only if Authenticated)
  useEffect(() => {
    if (!user || !db) return;

    const rootRef = ref(db, '/');
    const unsubscribe = onValue(rootRef, (snapshot) => {
      const data = snapshot.val();
      
      if (!data || !data.system) {
        setIsEmpty(true);
        return;
      }
      
      setIsEmpty(false);

      const keys = ['p1', 'p2', 'i1', 'p3', 'p4', 'l', 'p5', 'p6', 'i2', 'p7', 'p8'];
      const labels = ['Period 1', 'Period 2', 'Interval 1', 'Period 3', 'Period 4', 'Lunch Break', 'Period 5', 'Period 6', 'Interval 2', 'Period 7', 'Period 8'];
      
      const mapFlatToSlots = (flat: any, prefix: string = ''): BellSlot[] => {
        if (!flat) return labels.map(l => ({ label: l, startTime: "00:00", endTime: "00:00", type: 'period' }));
        return keys.map((k, i) => ({
          label: labels[i],
          startTime: flat[`${prefix}${k}_s`] || "00:00",
          endTime: flat[`${prefix}${k}_e`] || "00:00",
          type: labels[i].includes('Period') ? 'period' : (labels[i].includes('Lunch') ? 'lunch' : 'interval')
        }));
      };

      const parseConfig = (type: ScheduleType): ScheduleConfig => {
        const sched = data.schedules?.[type] || {};
        const config: ScheduleConfig = {
          daysEnabled: sched.daysEnabled !== undefined ? sched.daysEnabled : (type === ScheduleType.NORMAL ? [1,2,3,4,5] : [1,2,3,4,5,6]),
          slots: mapFlatToSlots(sched),
          isDayWise: !!sched.isDayWise
        };

        if (config.isDayWise) {
          config.daySpecificSlots = {};
          [0,1,2,3,4,5,6].forEach(day => {
            config.daySpecificSlots![day] = mapFlatToSlots(sched, `d${day}_`);
          });
        }
        return config;
      };

      const departments: Department[] = Object.entries(data.nodes || {}).map(([id, node]: [string, any]) => ({
        id,
        name: id.toUpperCase(),
        isActive: (Date.now() / 1000 - (node.lastSeen || 0)) < 120, // 2 minutes threshold
        lastBellTriggered: node.lastTriggerTime || 'Never',
        statusMessage: node.status || 'OK'
      }));

      setDbState({
        system: {
          activeScheduleType: (data.system.activeMode as ScheduleType) || ScheduleType.NORMAL,
          allDepartmentsMode: !!data.system.broadcastMode,
          lastConfigUpdate: data.system.lastUpdate || Date.now()
        },
        schedules: {
          [ScheduleType.NORMAL]: parseConfig(ScheduleType.NORMAL),
          [ScheduleType.EXAM]: parseConfig(ScheduleType.EXAM)
        },
        departments
      });
    }, (error) => {
      console.error("Firebase Subscription Error:", error);
      setLoadingError(`Unauthorized or Connection Lost: ${error.message}.`);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setDbState(null);
    } catch (err) {
      console.error("Logout Error:", err);
    }
  };

  const handleInitialize = async () => {
    setInitializing(true);
    try {
      await seedDatabase();
    } catch (err) {
      setLoadingError("Failed to seed database. Check rules.");
    }
    setInitializing(false);
  };

  const handleAIScheduleUpdate = (cfg: Partial<ScheduleConfig>) => {
    if (!dbState) return;
    const activeType = dbState.system.activeScheduleType;
    const currentConfig = dbState.schedules[activeType];
    
    const merged: ScheduleConfig = {
      daysEnabled: cfg.daysEnabled || currentConfig.daysEnabled,
      slots: (cfg.slots as BellSlot[]) || currentConfig.slots,
      isDayWise: cfg.isDayWise !== undefined ? cfg.isDayWise : currentConfig.isDayWise,
      daySpecificSlots: cfg.daySpecificSlots || currentConfig.daySpecificSlots
    };

    updateScheduleTimings(activeType, merged);
    setAiUpdateSuccess(true);
    setTimeout(() => setAiUpdateSuccess(false), 3000);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Securing Session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  if (loadingError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-50 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-rose-100">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-exclamation-triangle text-2xl"></i>
          </div>
          <h2 className="text-xl font-bold text-slate-900 text-center mb-2">Access Error</h2>
          <p className="text-slate-500 text-sm text-center mb-6">{loadingError}</p>
          <button 
            onClick={handleLogout}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
          >
            Go Back to Login
          </button>
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/20">
            <i className="fas fa-database text-3xl"></i>
          </div>
          <h2 className="text-2xl font-black">Authorized Access</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Firebase Auth successful. Database structure is missing. Initialize to start.
          </p>
          <button 
            onClick={handleInitialize}
            disabled={initializing}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-all flex items-center justify-center space-x-2 shadow-lg"
          >
            {initializing ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-rocket"></i>}
            <span>{initializing ? 'Initializng...' : 'Initialize Bell System'}</span>
          </button>
        </div>
      </div>
    );
  }

  if (!dbState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500 font-bold animate-pulse">Establishing IoT Link...</p>
        </div>
      </div>
    );
  }

  const activeConfig = dbState.schedules[dbState.system.activeScheduleType];

  return (
    <div className="min-h-screen pb-12">
      <Header 
        activeTab={activeTab} 
        setActiveTab={(tab) => setActiveTab(tab as any)} 
        onLogout={handleLogout}
        hasInstructionsTab={true}
      />
      
      {aiUpdateSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4">
          <div className="bg-orange-600 text-white px-6 py-2 rounded-full shadow-2xl flex items-center space-x-2">
            <i className="fas fa-bolt"></i>
            <span className="text-xs font-bold uppercase tracking-wider">Schedule updated by Groq AI</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <Dashboard 
                  db={dbState} 
                  onToggleMode={updateActiveMode} 
                  onToggleAll={toggleBroadcastMode} 
                  onTriggerBell={triggerManualBell}
                />
                <TimetablePreview 
                  slots={activeConfig.isDayWise ? (activeConfig.daySpecificSlots?.[new Date().getDay()] || activeConfig.slots) : activeConfig.slots} 
                  days={activeConfig.daysEnabled} 
                />
              </div>
              <div className="space-y-8">
                <GeminiAssistant 
                  currentConfig={activeConfig} 
                  onScheduleGenerated={handleAIScheduleUpdate} 
                />
                <NodeStatusMonitor departments={dbState.departments} />
              </div>
            </div>
          </div>
        )}
        {activeTab === 'config' && (
          <ConfigPanel 
            db={dbState} 
            onUpdate={updateScheduleTimings} 
            onTypeChange={updateActiveMode}
          />
        )}
        {activeTab === 'instructions' && (
          <ProjectExplanation />
        )}
      </main>
    </div>
  );
};

export default App;

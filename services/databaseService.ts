
// Fix: Use modular imports to resolve missing export errors
import { ref, update, set } from "firebase/database";
import { db } from "./firebaseConfig";
import { ScheduleType, ScheduleConfig } from "../types";

const SLOT_KEYS = ['p1', 'p2', 'i1', 'p3', 'p4', 'l', 'p5', 'p6', 'i2', 'p7', 'p8'];

export const updateActiveMode = (mode: ScheduleType) => {
  if (!db) return;
  update(ref(db, 'system'), { activeMode: mode, lastUpdate: Date.now() });
  // Sync mode change to ESP32 immediately
  update(ref(db, 'system'), { syncTrigger: Date.now() });
};

export const toggleBroadcastMode = (enabled: boolean) => {
  if (!db) return;
  update(ref(db, 'system'), { broadcastMode: enabled, lastUpdate: Date.now() });
};

export const triggerManualBell = (nodeId: string | 'all') => {
  if (!db) return;
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (nodeId === 'all') {
    update(ref(db, 'system'), { triggerAll: true, lastTriggerTime: time });
    setTimeout(() => update(ref(db, 'system'), { triggerAll: false }), 3000);
  } else {
    update(ref(db, `nodes/${nodeId}`), { trigger: true, lastTriggerTime: time });
    setTimeout(() => update(ref(db, `nodes/${nodeId}`), { trigger: false }), 3000);
  }
};

export const updateScheduleTimings = (mode: ScheduleType, config: ScheduleConfig) => {
  if (!db) return;
  const dataToSave: any = {
    daysEnabled: config.daysEnabled || [],
    isDayWise: !!config.isDayWise
  };
  
  // Save global slots
  config.slots.forEach((slot, i) => {
    const k = SLOT_KEYS[i];
    dataToSave[`${k}_s`] = slot.startTime || "00:00";
    dataToSave[`${k}_e`] = slot.endTime || "00:00";
  });

  // Save day-specific slots if they exist
  if (config.isDayWise && config.daySpecificSlots) {
    Object.entries(config.daySpecificSlots).forEach(([day, slots]) => {
      slots.forEach((slot, i) => {
        const k = SLOT_KEYS[i];
        dataToSave[`d${day}_${k}_s`] = slot.startTime || "00:00";
        dataToSave[`d${day}_${k}_e`] = slot.endTime || "00:00";
      });
    });
  }

  set(ref(db, `schedules/${mode}`), dataToSave);
  update(ref(db, 'system'), { lastUpdate: Date.now(), syncTrigger: Date.now() });
};

export const seedDatabase = async () => {
  if (!db) throw new Error("Database not connected");
  
  const depts = ['cse', 'eee', 'ece', 'it', 'aids', 'mech', 'civil'];
  const nodes: any = {};
  depts.forEach(d => nodes[d] = { trigger: false, lastSeen: 0, status: 'Provisioned' });
  
  // Register the main ESP32 bell controller node
  nodes['main_system'] = { 
    trigger: false, 
    lastSeen: 0, 
    status: 'Online',
    currentTime: '',
    lastBellTriggered: null,
    lastTriggerReason: ''
  };

  // Defining a realistic Engineering College schedule as the new default
  const defaultTimesNormal: any = {
    daysEnabled: [1, 2, 3, 4, 5], // Mon-Fri
    isDayWise: false,
    p1_s: "09:00", p1_e: "09:50",
    p2_s: "09:50", p2_e: "10:40",
    i1_s: "10:40", i1_e: "11:00",
    p3_s: "11:00", p3_e: "11:50",
    p4_s: "11:50", p4_e: "12:40",
    l_s: "12:40", l_e: "13:30",
    p5_s: "13:30", p5_e: "14:20",
    p6_s: "14:20", p6_e: "15:10",
    i2_s: "15:10", i2_e: "15:30",
    p7_s: "15:30", p7_e: "16:20",
    p8_s: "16:20", p8_e: "17:10"
  };

  // Defining a standard two-session Exam schedule
  const defaultTimesExam: any = {
    daysEnabled: [1, 2, 3, 4, 5, 6], // Mon-Sat
    isDayWise: false,
    p1_s: "10:00", p1_e: "13:00", // Morning Session
    p2_s: "00:00", p2_e: "00:00",
    i1_s: "00:00", i1_e: "00:00",
    p3_s: "00:00", p3_e: "00:00",
    p4_s: "14:00", p4_e: "17:00", // Afternoon Session
    l_s: "13:00", l_e: "14:00",   // Exam Lunch Break
    p5_s: "00:00", p5_e: "00:00",
    p6_s: "00:00", p6_e: "00:00",
    i2_s: "00:00", i2_e: "00:00",
    p7_s: "00:00", p7_e: "00:00",
    p8_s: "16:20", p8_e: "17:10"
  };

  await set(ref(db, '/'), {
    system: { 
      activeMode: 'normal', 
      broadcastMode: true, 
      lastUpdate: Date.now(), 
      triggerAll: false 
    },
    schedules: { 
      normal: defaultTimesNormal, 
      exam: defaultTimesExam 
    },
    nodes: nodes
  });
};

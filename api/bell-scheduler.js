import { getDatabase, ref, update, onValue } from 'firebase/database';
import { db } from '../services/firebaseConfig';

const SLOT_KEYS = ['p1', 'p2', 'i1', 'p3', 'p4', 'l', 'p5', 'p6', 'i2', 'p7', 'p8'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const now = new Date();
  const timeIST = now.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const day = now.getDay();

  try {
    // Listen to system/schedules for activeMode
    const systemSnap = await new Promise((resolve) => {
      const sysRef = ref(db, '/system');
      onValue(sysRef, resolve, { onlyOnce: true });
    });
    const activeMode = systemSnap.val()?.activeMode || 'normal';

    const schedSnap = await new Promise((resolve) => {
      const ref = ref(db, `/schedules/${activeMode}`);
      onValue(ref, resolve, { onlyOnce: true });
    });
    const schedule = schedSnap.val() || {};
    const daysEnabled = schedule.daysEnabled || [];

    if (daysEnabled.includes(day)) {
      for (let i = 0; i < SLOT_KEYS.length; i++) {
        const key = `${SLOT_KEYS[i]}_s`;
        if (schedule[key] === timeIST && schedule[key] !== '00:00') {
          // Trigger
          update(ref(db, '/system'), {
            triggerAll: true,
            lastAutoTrigger: timeIST,
            lastAutoReason: SLOT_KEYS[i]
          });
          setTimeout(() => update(ref(db, '/system'), { triggerAll: false }), 5000);
          return res.json({ triggered: SLOT_KEYS[i], time: timeIST });
        }
      }
    }
    res.json({ checked: timeIST, noMatch: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}


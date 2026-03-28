const { onSchedule } = require('firebase-functions/v2/scheduler');
const { getDatabase } = require('firebase-admin/database');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = getDatabase();

// Slot keys matching frontend/ESP32
const SLOT_KEYS = ['p1', 'p2', 'i1', 'p3', 'p4', 'l', 'p5', 'p6', 'i2', 'p7', 'p8'];

// Cron every minute: Check if current time matches any schedule slot
exports.bellScheduler = onSchedule('every 1 minutes', async (event) => {
  console.log('Checking bell schedule at:', new Date().toISOString());

  try {
    // IST timezone (Asia/Kolkata)
    const now = new Date();
    const currentTimeIST = now.toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }); // e.g., "09:00"
    
    const currentDay = now.getDay(); // 0=Sun,1=Mon,...,6=Sat

    // Get active mode and schedule
    const systemRef = db.ref('/system');
    const systemSnap = await systemRef.once('value');
    const activeMode = systemSnap.child('activeMode').val() || 'normal';
    
    console.log(`Active mode: ${activeMode}, Current IST: ${currentTimeIST}, Day: ${currentDay}`);

    const scheduleRef = db.ref(`/schedules/${activeMode}`);
    const schedSnap = await scheduleRef.once('value');
    if (!schedSnap.exists()) {
      console.log('No schedule found');
      return null;
    }

    const schedule = schedSnap.val();
    const daysEnabled = schedule.daysEnabled || [];
    const isDayWise = schedule.isDayWise || false;

    // Skip if day not enabled
    if (daysEnabled.includes(currentDay)) {
      // Check each slot start time
      for (let i = 0; i < SLOT_KEYS.length; i++) {
        const slotKey = SLOT_KEYS[i];
        const startTimeKey = `${slotKey}_s`;
        const scheduledTime = schedule[startTimeKey];
        
        if (scheduledTime && scheduledTime === currentTimeIST && scheduledTime !== '00:00') {
          console.log(`MATCH! Triggering ${slotKey} at ${currentTimeIST}`);
          
          // Set triggerAll for ESP32 nodes
          await systemRef.update({
            triggerAll: true,
            lastAutoTrigger: currentTimeIST,
            lastAutoReason: `${slotKey} match`
          });
          
          // Auto-reset after 5s (ESP32 polls fast)
          setTimeout(async () => {
            await systemRef.update({ triggerAll: false });
          }, 5000);
          
          return null; // One trigger per minute
        }
      }
    } else {
      console.log(`Day ${currentDay} not enabled`);
    }
    
    console.log('No match');
    return null;
  } catch (error) {
    console.error('Scheduler error:', error);
    return null;
  }
});


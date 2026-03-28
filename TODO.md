# Bell Auto-Trigger via Cloud Functions - Progress Tracker

## Completed
- [x] Analyzed codebase (ESP32 RTC issues identified)
- [x] Planned Cloud Functions scheduler (reliable alternative)

## Completed Steps
- [x] Created functions/package.json, index.js (Cloud cron scheduler every 1min)
- [x] firebase.json config
- [x] New esp32_cloud_listener.ino (simplified listener, no RTC deps)

## Pending Steps
1. **Deploy Cloud Functions:** 
   ```
   npm install -g firebase-tools
   firebase login
   firebase use bell-system-8dccf  (or firebase projects:list)
   cd functions && npm install
   firebase deploy --only functions
   ```
2. **Flash ESP32:** Upload esp32_cloud_listener.ino (Arduino IDE)
3. **Test:**
   - Dashboard → Set P1 to current time +1min (e.g., 14:35)
   - Check Firebase Console → Functions logs
   - Verify /system/triggerAll=true → ESP32 rings
   - Serial monitor confirms "Cloud Auto-Bell"

## Success Criteria
- Auto bells trigger exactly on schedule (Cloud accurate)
- Manual dashboard button works
- ESP32 stable, low power (no RTC/NTP polling)

Run deploy commands next!


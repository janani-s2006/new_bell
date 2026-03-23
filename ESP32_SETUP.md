# ESP32 Bell Controller Setup Guide

## Overview
This guide explains how to connect the ESP32 to the Bell Scheduler System. The ESP32 will:
1. Connect to WiFi and Firebase
2. Sync bell schedules from Firebase
3. Use the DS3231 RTC to track time
4. Trigger the LED at scheduled times

---

## Hardware Required
| Component | Quantity | Notes |
|-----------|----------|-------|
| ESP32 Dev Board | 1 | Any ESP32 variant |
| DS3231 RTC Module | 1 | Real-time clock |
| LED | 1 | For bell indication |
| Resistor | 1 | 220Ω (for LED) |
| Jumper Wires | Several | For connections |
| Micro USB Cable | 1 | For programming & power |

---

## Wiring Diagram

### DS3231 RTC Module
```
DS3231    →    ESP32
-------------------
VCC       →    3.3V (or 5V)
GND       →    GND
SDA       →    GPIO 21
SCL       →    GPIO 22
```

### LED Connection
```
LED       
-------------------
Long Leg  →    GPIO 4
Short Leg →    GND (through 220Ω resistor)
```

### Optional: Manual Button
```
Button    
-------------------
One leg   →    GPIO 0
Other leg →    GND
```

---

## Complete Pin Assignments
| Component | ESP32 Pin | Notes |
|-----------|-----------|-------|
| RTC SDA | GPIO 21 | I2C Data |
| RTC SCL | GPIO 22 | I2C Clock |
| LED | GPIO 4 | Bell indicator |
| Button | GPIO 0 | Manual trigger (optional) |

---

## Software Setup

### Step 1: Install Arduino IDE
Download from: https://www.arduino.cc/en/software

### Step 2: Install ESP32 Board Support
1. Open Arduino IDE
2. Go to File → Preferences
3. Add this URL to "Additional Board Manager URLs":
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
4. Go to Tools → Board → Board Manager
5. Search for "ESP32" and install "ESP32 by Espressif Systems"

### Step 3: Install Required Libraries
Go to Sketch → Include Library → Manage Libraries, then install:
- **Firebase ESP32** by Mobizt
- **RTClib** by Adafruit

### Step 4: Configure the Code
Open `esp32_bell_controller/esp32_bell_controller.ino` and update:

```cpp
// WIFI CONFIGURATION
const char* ssid = "YOUR_WIFI_SSID";          // Your WiFi name
const char* password = "YOUR_WIFI_PASSWORD";  // Your WiFi password

// FIREBASE CONFIGURATION
#define FIREBASE_HOST "your-project-id.firebaseio.com"
#define FIREBASE_AUTH "your-database_secret_token"
```

### Step 5: Upload the Code
1. Select your board: Tools → Board → ESP32 Dev Module
2. Select the correct port: Tools → Port → COMX (or /dev/ttyUSB0 on Linux)
3. Click Upload (arrow button)

### Step 6: Monitor
1. Open Tools → Serial Monitor
2. Set baud rate to 115200
3. You should see success messages

---

## Firebase Setup

### Create Firebase Project
1. Go to https://console.firebase.google.com
2. Create a new project
3. Enable Realtime Database
4. Choose "Start in test mode"

### Get Database URL
Your database URL will be: `https://YOUR-PROJECT-NAME.firebaseio.com`

### Get Authentication Token
1. Go to Project Settings (gear icon)
2. Go to "Service Accounts"
3. Click "Generate new private key"
4. Save the JSON file (the key is inside)

---

## How It Works

### Data Flow
```
Dashboard (Web) 
    ↓ (mode/time changes)
Firebase Realtime DB
    ↓ (syncTrigger flag)
ESP32 (polls Firebase)
    ↓ (reads schedule)
DS3231 RTC (time matching)
    ↓ (time matches)
LED Blink (bell rings)
```

### ESP32 Logic
1. **On Startup**: Connects to WiFi, syncs schedule from Firebase
2. **Every 5 minutes**: Re-syncs schedule to check for changes
3. **Every 30 seconds**: Sends heartbeat to Firebase (updates status)
4. **Continuous**: Checks if current time matches any bell time
5. **On Match**: LED blinks 3 times, logs to Firebase

### How to Test
1. After uploading, LED blinks twice (success)
2. In Firebase console, set `/schedules/normal/p1_s` to a time 2 minutes from now
3. Wait for the time, LED will blink
4. Try changing mode in the web dashboard - ESP32 will sync

---

## Troubleshooting

### LED doesn't blink on startup
- Check wiring connections
- Verify RTC is connected correctly

### Can't connect to WiFi
- Double-check SSID and password
- Make sure WiFi is 2.4GHz (ESP32 doesn't support 5GHz)

### Can't connect to Firebase
- Verify FIREBASE_HOST URL is correct
- Check FIREBASE_AUTH token is valid
- Ensure database rules allow read/write

### Bell doesn't trigger at scheduled time
- Check that the day is in `daysEnabled` (1,2,3,4,5 = Mon-Fri)
- Verify time format is HH:MM (24-hour)
- Check Serial Monitor for debug output

### RTC Time is wrong
- If RTC shows 2000/1/1, it lost power - code will auto-set to compile time
- For accurate time, the ESP32 needs internet on first boot to sync

---

## File Structure
```
bell-system_gruq_new/
├── esp32_bell_controller/
│   └── esp32_bell_controller.ino   # Main ESP32 code
├── services/
│   └── databaseService.ts           # Firebase integration (updated)
├── components/
│   ├── Dashboard.tsx               # Mode toggle UI
│   └── ConfigPanel.tsx             # Schedule config UI
└── ESP32_SETUP.md                  # This guide
```

---

## Future Enhancements
For a more advanced student project, consider:
- Add NTP time sync for automatic DST adjustment
- Add OTA (Over-the-Air) updates
- Add multiple bells for different buildings
- Add SMS/Email notifications
- Add web portal for ESP32 configuration (no code changes needed)


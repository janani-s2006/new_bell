//#include <WiFi.h>
//#include <FirebaseESP32.h>
//#include <Wire.h>
//#include <RTClib.h>
//#include <time.h>
//#include <EEPROM.h>
//
//// WiFi & Firebase
//const char* ssid = "qwerty";
//const char* password = "janu2006";
//#define FIREBASE_HOST "bell-system-8dccf-default-rtdb.firebaseio.com"
//#define FIREBASE_AUTH "AIzaSyDvTkp8Oo_pmoZUkBUbp7SPgBW16jFg98o"
//
//// NTP Server Configuration
//const char* ntpServer = "pool.ntp.org";
//const long gmtOffset_sec = 19800;  // IST offset: +5:30 = 19800 seconds
//const int daylightOffset_sec = 0;  // No DST in India
//
//FirebaseData fbdo;
//FirebaseAuth auth;
//FirebaseConfig config;
//
//// Pins
//#define LED_PIN 4
//#define RTC_SDA_PIN 21
//#define RTC_SCL_PIN 22
//#define BUTTON_PIN 0
//
//// Variables
//RTC_DS3231 rtc;
//bool rtcFound = false;
//const char* nodeId = "main_system";
//String currentMode = "normal";
//bool isDayWise = false;
//int daysEnabled[7] = {0, 0, 0, 0, 0, 0, 0};
//
//String slotStartTimes[11];
//String slotEndTimes[11];
//bool slotTriggered[11] = {false};
//
//unsigned long lastHeartbeat = 0;
//unsigned long lastScheduleSync = 0;
//unsigned long lastNTPSync = 0;
//bool systemTriggerAll = false;
//bool manualTrigger = false;\nbool needsSync = false;\n\nint lastDay = -1, lastMonth = -1, lastYear = -1;
//
//void setup() {
//Serial.begin(115200);
//  EEPROM.begin(512);
//  delay(1000);
//  
//  Serial.println("\n=== ESP32 Bell Controller v2 ===");
//  
//  pinMode(LED_PIN, OUTPUT);
//  digitalWrite(LED_PIN, LOW);
//  pinMode(BUTTON_PIN, INPUT_PULLUP);
//  
//  Wire.begin(RTC_SDA_PIN, RTC_SCL_PIN);
//  
//  rtcFound = rtc.begin();
//  if (rtcFound) {
//    Serial.println("RTC found!");\n    if (rtc.lostPower()) {\n      Serial.println("RTC lost power!");\n      if (loadRTCTime()) {\n        saveRTCTime();  // Update EEPROM after load\n      } else {\n        Serial.println("No valid EEPROM time backup");\n      }\n    } else {\n      printRTCTime();\n    }\n  } else {\n    Serial.println("RTC NOT found!");\n  }
//  
//  connectToWiFi();
//  
//  config.api_key = FIREBASE_AUTH;
//  config.database_url = FIREBASE_HOST;
//  Firebase.begin(&config, &auth);
//  Firebase.reconnectWiFi(true);
//  fbdo.setResponseSize(4096);
//  
//  Serial.println("Firebase ready!");
//  
//  syncScheduleFromFirebase();
//  registerNode();
//  
//  Serial.println("=== System Ready! ===\n");
//  blinkLED(500);
//  delay(200);
//  blinkLED(500);
//}
//
//void loop() {
//  DateTime now = rtc.now();
//  
//  // Debug time every 10 sec
//  static unsigned long lastDebug = 0;
//  if (millis() - lastDebug > 10000) {
//    Serial.print("Time: ");
//    Serial.print(now.hour());
//    Serial.print(":");
//    Serial.print(now.minute());
//    Serial.print(" Day: ");
//    Serial.println(now.dayOfTheWeek());
//    lastDebug = millis();
//  }
//  
//  // New day
//  if (now.day() != lastDay || now.month() != lastMonth || now.year() != lastYear) {
//    resetDailyFlags();
//    lastDay = now.day();
//    lastMonth = now.month();
//    lastYear = now.year();
//  }
//  
//  if (WiFi.status() != WL_CONNECTED) connectToWiFi();
//  
//  if (millis() - lastScheduleSync > 60000) {  // Sync every 60 sec for testing
//    syncScheduleFromFirebase();
//    lastScheduleSync = millis();
//  }
//  
//  if (millis() - lastHeartbeat > 30000) {
//    sendHeartbeat(now);
//    lastHeartbeat = millis();
//  }
//  
//  // Sync NTP every 30 minutes to keep RTC accurate
//  if (WiFi.status() == WL_CONNECTED && millis() - lastNTPSync > 1800000) {
//    syncTimeFromNTP();
//    lastNTPSync = millis();
//  }
//  
//  checkFirebaseTrigger();
//  
//  if (digitalRead(BUTTON_PIN) == LOW) {
//    triggerBell("Manual button");
//    delay(500);
//  }
//  
//  checkScheduleAndTrigger(now);
//  
//  delay(100);
//}
//
//void connectToWiFi() {
//  Serial.print("Connecting to WiFi...");
//  WiFi.begin(ssid, password);
//  int attempts = 0;
//  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
//    delay(500);
//    Serial.print(".");
//    attempts++;
//  }
//  if (WiFi.status() == WL_CONNECTED) {
//    Serial.println(" OK!");
//    // Sync NTP time after WiFi is connected
//    syncTimeFromNTP();
//  } else {
//    Serial.println(" FAILED!");
//  }
//}
//
//// Sync time from NTP server to RTC
//void syncTimeFromNTP() {
//  Serial.println("Configuring NTP...");
//  configTime(gmtOffset_sec, daylightOffset_sec, ntpServer);
//  
//  // Wait for time to be set
//  struct tm timeinfo;
//  int retry = 0;
//  while (retry < 10) {
//    if (getLocalTime(&timeinfo)) {
//      Serial.println("NTP time obtained!");
//      
//      // Create DateTime from tm structure
//      DateTime ntpTime(timeinfo.tm_year + 1900, timeinfo.tm_mon + 1, timeinfo.tm_mday,
//                       timeinfo.tm_hour, timeinfo.tm_min, timeinfo.tm_sec);
//      
//      // Update RTC with NTP time
//      rtc.adjust(ntpTime);
//      Serial.println("RTC synced with NTP!");
//      printRTCTime();
//      return;
//    }
//    Serial.print(".");
//    delay(1000);
//    retry++;
//  }
//  Serial.println("Failed to get NTP time!");
//}
//
//void syncScheduleFromFirebase() {
//  Serial.println("\n--- Syncing schedule ---");
//  
//  // Get mode
//  if (Firebase.getString(fbdo, "/system/activeMode")) {
//    currentMode = fbdo.stringData();
//    Serial.print("Mode: ");
//    Serial.println(currentMode);
//  }
//  
//  String path = "/schedules/" + currentMode;
//  
//  // Get isDayWise
//  if (Firebase.getBool(fbdo, path + "/isDayWise")) {
//    isDayWise = fbdo.boolData();
//    Serial.print("Day-wise: ");
//    Serial.println(isDayWise);
//  }
//  
//  // Get days enabled
//  if (Firebase.getString(fbdo, path + "/daysEnabled")) {
//    parseDaysEnabled(fbdo.stringData());
//  }
//  
//  // Slot keys
//  const char* keys[11] = {"p1", "p2", "i1", "p3", "p4", "l", "p5", "p6", "i2", "p7", "p8"};
//  
//  for (int i = 0; i < 11; i++) {
//    slotStartTimes[i] = "";
//    slotEndTimes[i] = "";
//    
//    String sk = String(keys[i]) + "_s";
//    String ek = String(keys[i]) + "_e";
//    
//    // Try different paths
//    if (Firebase.getString(fbdo, path + "/" + sk)) {
//      slotStartTimes[i] = fbdo.stringData();
//    }
//    if (Firebase.getString(fbdo, path + "/" + ek)) {
//      slotEndTimes[i] = fbdo.stringData();
//    }
//    
//    Serial.print(keys[i]);
//    Serial.print(": ");
//    Serial.print(slotStartTimes[i]);
//    Serial.print(" - ");
//    Serial.println(slotEndTimes[i]);
//  }
//  Serial.println("--- Done ---\n");
//}
//
//void parseDaysEnabled(String s) {
//  for (int i = 0; i < 7; i++) daysEnabled[i] = 0;
//  String t = "";
//  for (int i = 0; i <= s.length(); i++) {
//    if (i == s.length() || s[i] == ',') {
//      int d = t.toInt();
//      if (d >= 0 && d < 7) {
//        daysEnabled[d] = 1;
//        Serial.print(d);
//        Serial.print(" ");
//      }
//      t = "";
//    } else t += s[i];
//  }
//  Serial.println();
//}
//
//void checkFirebaseTrigger() {
//  if (Firebase.getBool(fbdo, "/system/triggerAll")) {
//    if (fbdo.boolData() && !systemTriggerAll) {
//      triggerBell("triggerAll");
//      systemTriggerAll = true;
//    } else if (!fbdo.boolData()) {
//      systemTriggerAll = false;
//    }
//  }
//  
//  String p = "/nodes/" + String(nodeId) + "/trigger";
//  if (Firebase.getBool(fbdo, p)) {
//    if (fbdo.boolData() && !manualTrigger) {
//      triggerBell("Node trigger");
//      manualTrigger = true;
//      Firebase.setBool(fbdo, p, false);
//    } else if (!fbdo.boolData()) {
//      manualTrigger = false;
//    }
//  }
//}
//
//void registerNode() {
//  String p = "/nodes/" + String(nodeId);
//  Firebase.setString(fbdo, p + "/status", "Online");
//  Firebase.setInt(fbdo, p + "/lastSeen", millis());
//}
//
//void sendHeartbeat(DateTime now) {
//  String p = "/nodes/" + String(nodeId);
//  Firebase.setInt(fbdo, p + "/lastSeen", millis());
//  String t = (now.hour() < 10 ? "0" : "") + String(now.hour()) + ":" + 
//             (now.minute() < 10 ? "0" : "") + String(now.minute());
//  Firebase.setString(fbdo, p + "/currentTime", t);
//}
//
//void checkScheduleAndTrigger(DateTime now) {
//  int dow = now.dayOfTheWeek();
//  
//  Serial.print("Checking - Day: ");
//  Serial.print(dow);
//  Serial.print(" Enabled: ");
//  Serial.print(daysEnabled[dow]);
//  
//  if (daysEnabled[dow] != 1) {
//    Serial.println(" (not enabled)");
//    return;
//  }
//  
//  // Format HH:MM
//  String ct = (now.hour() < 10 ? "0" : "") + String(now.hour()) + ":" + 
//              (now.minute() < 10 ? "0" : "") + String(now.minute());
//  
//  Serial.print(" Time: ");
//  Serial.println(ct);
//  
//  const char* names[11] = {"P1", "P2", "Break1", "P3", "P4", "Lunch", "P5", "P6", "Break2", "P7", "P8"};
//  
//  for (int i = 0; i < 11; i++) {
//    String st = slotStartTimes[i];
//    
//    if (st == "" || st == "00:00") continue;
//    
//    Serial.print("  Slot ");
//    Serial.print(names[i]);
//    Serial.print(": scheduled='");
//    Serial.print(st);
//    Serial.print("' current='");
//    Serial.print(ct);
//    Serial.print("' triggered=");
//    Serial.print(slotTriggered[i]);
//    
//    if (ct == st && !slotTriggered[i]) {
//      Serial.println(" -> MATCH! TRIGGERING!");
//      triggerBell(names[i]);
//      slotTriggered[i] = true;
//    } else {
//      Serial.println();
//    }
//  }
//}
//
//void triggerBell(String reason) {
//  Serial.print("=== TRIGGERING BELL: ");
//  Serial.println(reason);
//  
//  // Blink LED for 10 seconds
//  unsigned long startTime = millis();
//  while (millis() - startTime < 10000) {
//    digitalWrite(LED_PIN, HIGH);
//    delay(500);
//    digitalWrite(LED_PIN, LOW);
//    delay(500);
//  }
//  
//  // Update Firebase
//  DateTime now = rtc.now();
//  String t = (now.hour() < 10 ? "0" : "") + String(now.hour()) + ":" + 
//             (now.minute() < 10 ? "0" : "") + String(now.minute());
//  Firebase.setString(fbdo, String("/nodes/") + nodeId + "/lastBellTriggered", t);
//}
//
//void resetDailyFlags() {
//  for (int i = 0; i < 11; i++) slotTriggered[i] = false;
//  Serial.println("Daily flags reset");
//}
//
//void printRTCTime() {
//  if (!rtcFound) return;
//  DateTime now = rtc.now();
//  Serial.print("RTC: ");
//  Serial.print(now.year());
//  Serial.print('/');
//  Serial.print(now.month());
//  Serial.print('/');
//  Serial.print(now.day());
//  Serial.print(' ');
//  Serial.print(now.hour());
//  Serial.print(':');
//  Serial.println(now.minute());
//}
//
//// Save RTC time to EEPROM
//void saveRTCTime() {
//  DateTime now = rtc.now();
//  EEPROM.put(0, (uint16_t)now.year());
//  EEPROM.put(2, (uint8_t)now.month());
//  EEPROM.put(3, (uint8_t)now.day());
//  EEPROM.put(4, (uint8_t)now.hour());
//  EEPROM.put(5, (uint8_t)now.minute());
//  EEPROM.put(6, (uint8_t)now.second());
//  EEPROM.commit();
//  Serial.println("RTC time saved to EEPROM");
//}
//
//// Load RTC time from EEPROM
//bool loadRTCTime() {
//  uint16_t year;
//  uint8_t mon, day, hr, min, sec;
//  EEPROM.get(0, year);
//  EEPROM.get(2, mon);
//  EEPROM.get(3, day);
//  EEPROM.get(4, hr);
//  EEPROM.get(5, min);
//  EEPROM.get(6, sec);
//  
//  if (year >= 2020 && year <= 2100 && mon >=1 && mon <=12 && day >=1 && day <=31 &&
//      hr <=23 && min <=59 && sec <=59) {
//    rtc.adjust(DateTime(year, mon, day, hr, min, sec));
//    Serial.println("RTC time loaded from EEPROM");
//    printRTCTime();
//    return true;
//  }
//  return false; // Check if RTC time is valid\nbool isValidRTC() {\n  if (!rtcFound) return false;\n  DateTime now = rtc.now();\n  return now.year() >= 2024 && now.year() <= 2100 &&\n         now.month() >= 1 && now.month() <= 12 &&\n         now.day() >= 1 && now.day() <= 31 &&\n         now.hour() <= 23 && now.minute() <= 59 && now.second() <= 59;\n}\n\nvoid blinkLED(int d) {
//  digitalWrite(LED_PIN, HIGH);
//  delay(d);
//  digitalWrite(LED_PIN, LOW);
//}

#include <WiFi.h>
#include <FirebaseESP32.h>
#include <Wire.h>
#include <RTClib.h>
#include <time.h>
#include <EEPROM.h>

// WiFi & Firebase
const char* ssid = "qwerty";
const char* password = "janu2006";

#define FIREBASE_HOST "bell-system-8dccf-default-rtdb.firebaseio.com"
#define FIREBASE_AUTH "AIzaSyDvTkp8Oo_pmoZUkBUbp7SPgBW16jFg98o"

// NTP
const char* ntpServer = "pool.ntp.org";
const long gmtOffset_sec = 19800;
const int daylightOffset_sec = 0;

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Pins
#define LED_PIN 4
#define RTC_SDA_PIN 21
#define RTC_SCL_PIN 22
#define BUTTON_PIN 15   // ✅ FIXED

RTC_DS3231 rtc;
bool rtcFound = false;

const char* nodeId = "main_system";

String currentMode = "normal";
bool isDayWise = false;
int daysEnabled[7] = {0};

String slotStartTimes[11];
bool slotTriggered[11] = {false};

unsigned long lastHeartbeat = 0;
unsigned long lastScheduleSync = 0;
unsigned long lastNTPSync = 0;

bool systemTriggerAll = false;
bool manualTrigger = false;

int lastDay = -1, lastMonth = -1, lastYear = -1;

// ---------------- SETUP ----------------
void setup() {
  Serial.begin(115200);
  EEPROM.begin(512);

  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);

  Wire.begin(RTC_SDA_PIN, RTC_SCL_PIN);

  rtcFound = rtc.begin();
  if (rtcFound) {
    if (rtc.lostPower()) {
      loadRTCTime();
    }
  }

  connectToWiFi();

  config.api_key = FIREBASE_AUTH;
  config.database_url = FIREBASE_HOST;

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  syncScheduleFromFirebase();
}

// ---------------- LOOP ----------------
void loop() {
  if (!rtcFound) return;

  DateTime now = rtc.now();

  // Reset daily flags
  if (now.day() != lastDay) {
    resetDailyFlags();
    lastDay = now.day();
  }

  if (WiFi.status() != WL_CONNECTED) connectToWiFi();

  if (millis() - lastScheduleSync > 60000) {
    syncScheduleFromFirebase();
    lastScheduleSync = millis();
  }

  if (millis() - lastHeartbeat > 30000) {
    sendHeartbeat(now);
    lastHeartbeat = millis();
  }

  if (millis() - lastNTPSync > 1800000) {
    syncTimeFromNTP();
    lastNTPSync = millis();
  }

  checkFirebaseTrigger();

  if (digitalRead(BUTTON_PIN) == LOW) {
    triggerBell("Manual Button");
    delay(500);
  }

  checkScheduleAndTrigger(now);

  delay(100);
}

// ---------------- WIFI ----------------
void connectToWiFi() {
  WiFi.begin(ssid, password);
  int attempts = 0;

  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    syncTimeFromNTP();
  }
}

// ---------------- NTP ----------------
void syncTimeFromNTP() {
  configTime(gmtOffset_sec, daylightOffset_sec, ntpServer);

  struct tm timeinfo;
  if (getLocalTime(&timeinfo)) {
    rtc.adjust(DateTime(
      timeinfo.tm_year + 1900,
      timeinfo.tm_mon + 1,
      timeinfo.tm_mday,
      timeinfo.tm_hour,
      timeinfo.tm_min,
      timeinfo.tm_sec
    ));
  }
}

// ---------------- FIREBASE ----------------
void syncScheduleFromFirebase() {
  if (Firebase.getString(fbdo, "/system/activeMode")) {
    currentMode = fbdo.stringData();
  }

  String path = "/schedules/" + currentMode;

  Firebase.getBool(fbdo, path + "/isDayWise");
  isDayWise = fbdo.boolData();

  Firebase.getString(fbdo, path + "/daysEnabled");
  parseDaysEnabled(fbdo.stringData());

  const char* keys[11] = {"p1","p2","i1","p3","p4","l","p5","p6","i2","p7","p8"};

  for (int i = 0; i < 11; i++) {
    String sk = String(keys[i]) + "_s";

    if (Firebase.getString(fbdo, path + "/" + sk)) {
      slotStartTimes[i] = fbdo.stringData();
    }
  }
}

void parseDaysEnabled(String s) {
  for (int i = 0; i < 7; i++) daysEnabled[i] = 0;

  String t = "";
  for (int i = 0; i <= s.length(); i++) {
    if (i == s.length() || s[i] == ',') {
      int d = t.toInt();
      if (d >= 0 && d < 7) daysEnabled[d] = 1;
      t = "";
    } else t += s[i];
  }
}

void checkFirebaseTrigger() {
  if (Firebase.getBool(fbdo, "/system/triggerAll")) {
    if (fbdo.boolData() && !systemTriggerAll) {
      triggerBell("Firebase Trigger");
      systemTriggerAll = true;
    } else if (!fbdo.boolData()) {
      systemTriggerAll = false;
    }
  }
}

// ---------------- LOGIC ----------------
void checkScheduleAndTrigger(DateTime now) {
  int dow = now.dayOfTheWeek();

  if (daysEnabled[dow] != 1) return;

  String ct = String(now.hour()) + ":" + String(now.minute());

  for (int i = 0; i < 11; i++) {
    if (ct == slotStartTimes[i] && !slotTriggered[i]) {
      triggerBell("Scheduled");
      slotTriggered[i] = true;
    }
  }
}

// ---------------- ACTION ----------------
void triggerBell(String reason) {
  unsigned long start = millis();

  while (millis() - start < 10000) {
    digitalWrite(LED_PIN, HIGH);
    delay(500);
    digitalWrite(LED_PIN, LOW);
    delay(500);
  }
}

// ---------------- UTILS ----------------
void resetDailyFlags() {
  for (int i = 0; i < 11; i++) slotTriggered[i] = false;
}

void sendHeartbeat(DateTime now) {
  Firebase.setInt(fbdo, "/nodes/main_system/lastSeen", millis());
}

// ---------------- EEPROM ----------------
bool loadRTCTime() {
  uint16_t y; uint8_t m,d,h,mi,s;

  EEPROM.get(0,y);
  EEPROM.get(2,m);
  EEPROM.get(3,d);
  EEPROM.get(4,h);
  EEPROM.get(5,mi);
  EEPROM.get(6,s);

  if (y > 2020) {
    rtc.adjust(DateTime(y,m,d,h,mi,s));
    return true;
  }
  return false;
}

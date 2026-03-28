#include <WiFi.h>
#include <FirebaseESP32.h>

// WiFi & Firebase
const char* ssid = "qwerty";
const char* password = "janu2006";
#define FIREBASE_HOST "bell-system-8dccf-default-rtdb.firebaseio.com"
#define FIREBASE_AUTH "AIzaSyDvTkp8Oo_pmoZUkBUbp7SPgBW16jFg98o"

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Pins
#define LED_PIN 4
#define BUTTON_PIN 0

// Variables
const char* nodeId = "main_system";
bool systemTriggerAll = false;
bool manualTrigger = false;
unsigned long lastHeartbeat = 0;
unsigned long lastTriggerCheck = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  
  Serial.println("\n=== ESP32 Cloud Scheduler Bell Listener ===");
  
  connectToWiFi();
  
  config.api_key = FIREBASE_AUTH;
  config.database_url = FIREBASE_HOST;
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  fbdo.setResponseSize(4096);
  
  Serial.println("Firebase ready!");
  registerNode();
  
  Serial.println("=== Ready for auto bells from Cloud Functions! ===\n");
  blinkLED(500);
}

void loop() {
  // Fast poll triggerAll every 2s for Cloud Function triggers
  if (millis() - lastTriggerCheck > 2000) {
    checkFirebaseTrigger();
    lastTriggerCheck = millis();
  }
  
  // Manual button
  if (digitalRead(BUTTON_PIN) == LOW) {
    triggerBell("Manual button");
    delay(500);
  }
  
  // Heartbeat
  if (millis() - lastHeartbeat > 30000) {
    sendHeartbeat();
    lastHeartbeat = millis();
  }
  
  // WiFi reconnect
  if (WiFi.status() != WL_CONNECTED) {
    connectToWiFi();
  }
  
  delay(100);
}

void connectToWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("WiFi");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  Serial.println(WiFi.status() == WL_CONNECTED ? " OK!" : " FAILED!");
}

void checkFirebaseTrigger() {
  // Check system triggerAll (from Cloud Functions)
  if (Firebase.getBool(fbdo, "/system/triggerAll")) {
    if (fbdo.boolData() && !systemTriggerAll) {
      triggerBell("Cloud Auto-Bell");
      systemTriggerAll = true;
    } else if (!fbdo.boolData()) {
      systemTriggerAll = false;
    }
  }
  
  // Check node-specific manual
  String p = "/nodes/" + String(nodeId) + "/trigger";
  if (Firebase.getBool(fbdo, p)) {
    if (fbdo.boolData() && !manualTrigger) {
      triggerBell("Node manual");
      manualTrigger = true;
      Firebase.setBool(fbdo, p, false);
    } else if (!fbdo.boolData()) {
      manualTrigger = false;
    }
  }
}

void registerNode() {
  String p = "/nodes/" + String(nodeId);
  Firebase.setString(fbdo, p + "/status", "Online");
  Firebase.setInt(fbdo, p + "/lastSeen", millis());
}

void sendHeartbeat() {
  String p = "/nodes/" + String(nodeId);
  Firebase.setInt(fbdo, p + "/lastSeen", millis());
  Firebase.setString(fbdo, p + "/status", "Online");
}

void triggerBell(String reason) {
  Serial.print("=== RINGING BELL: ");
  Serial.println(reason);
  
  // 10s bell pattern (adapt for relay)
  unsigned long start = millis();
  while (millis() - start < 10000) {
    digitalWrite(LED_PIN, HIGH);
    delay(500);
    digitalWrite(LED_PIN, LOW);
    delay(500);
  }
  
  // Log to Firebase
  Firebase.setString(fbdo, String("/nodes/") + nodeId + "/lastBell", reason);
}

void blinkLED(int duration) {
  digitalWrite(LED_PIN, HIGH);
  delay(duration);
  digitalWrite(LED_PIN, LOW);
}


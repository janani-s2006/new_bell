
import React from 'react';

const ProjectExplanation: React.FC = () => {
  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-20 px-4">
      {/* Introduction */}
      <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <i className="fas fa-microchip text-8xl text-indigo-600"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-4">Hardware Integration Guide</h2>
        <p className="text-sm text-slate-500 leading-relaxed max-w-2xl">
          The ESP32 acts as a localized node that synchronizes with the Firebase Realtime Database. 
          It uses NTP for atomic time precision and stays in a low-power "Listening" state until a schedule match occurs.
        </p>
      </section>

      {/* PlatformIO Setup */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
            <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-4">PlatformIO Setup</h3>
            <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
              Create a new project in PlatformIO and replace your <code>platformio.ini</code> with this configuration.
            </p>
            <pre className="bg-slate-800 p-3 rounded-lg text-[10px] font-mono text-indigo-200 overflow-x-auto">
              {`[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
lib_deps =
  mobizt/Firebase ESP Client
  arduino-libraries/NTPClient`}
            </pre>
          </div>

          <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl">
            <h3 className="text-xs font-black uppercase tracking-widest text-amber-700 mb-3">Wiring Diagram</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-amber-200 rounded text-[10px] flex items-center justify-center font-bold text-amber-800 shrink-0">1</div>
                <p className="text-[10px] text-amber-800"><b>GPIO 5</b>: Connect to the Signal (S) pin of your Relay Module.</p>
              </li>
              <li className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-amber-200 rounded text-[10px] flex items-center justify-center font-bold text-amber-800 shrink-0">2</div>
                <p className="text-[10px] text-amber-800"><b>5V / VIN</b>: Power the relay coil separately if using high-voltage bells.</p>
              </li>
              <li className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-amber-200 rounded text-[10px] flex items-center justify-center font-bold text-amber-800 shrink-0">3</div>
                <p className="text-[10px] text-amber-800"><b>GND</b>: Ensure common ground between ESP32 and Relay.</p>
              </li>
            </ul>
          </div>
        </div>

        {/* Core Logic Section */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-6 flex items-center">
              <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mr-3">
                <i className="fas fa-code text-sm"></i>
              </span>
              Firmware Implementation Logic
            </h3>
            
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="shrink-0 w-px bg-slate-100 relative">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-600"></div>
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase mb-2">1. Real-time Subscription</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    The firmware uses <code>beginStream</code> to create a persistent WebSocket connection to Firebase. 
                    This allows the bell to trigger in <b>{`< 200ms`}</b> when you click "Trigger" on the dashboard.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="shrink-0 w-px bg-slate-100 relative">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-600"></div>
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase mb-2">2. NTP Synchronization</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Local time is maintained via Network Time Protocol. Even if Wi-Fi drops temporarily, 
                    the ESP32's internal clock continues to track time until the next sync.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="shrink-0 w-px bg-slate-100 relative">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-indigo-600"></div>
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase mb-2">3. Node Self-Reporting</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    The node writes its current Unix timestamp to <code>/nodes/[id]/lastSeen</code>. 
                    The dashboard marks the unit as <b>Offline</b> if the last update was more than 2 minutes ago.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <p className="text-[10px] font-medium text-indigo-800">
                <i className="fas fa-info-circle mr-2"></i>
                <b>Developer Note:</b> The full firmware code (esp32_firmware.cpp) is available in your project root. 
                Configure your <code>WIFI_SSID</code> and <code>NODE_ID</code> before flashing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectExplanation;

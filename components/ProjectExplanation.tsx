
import React from 'react';

const ProjectExplanation: React.FC = () => {
  return (
    <div className="space-y-10 max-w-4xl mx-auto pb-20">
      <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
          <i className="fas fa-microchip text-indigo-600 mr-3"></i> ESP32 Backend Logic
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">1. Data Consumption</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              The ESP32 does not "browse" the database. It sets a <b>Stream Listener</b> on <code>/schedules/[activeMode]</code>. Whenever you click "Save" on the dashboard, the ESP32 receives a tiny JSON payload instantly.
            </p>
            <div className="p-4 bg-slate-900 rounded-lg">
              <code className="text-xs text-indigo-300 block">
                {/* Fixed JSX parsing error: Wrapped pseudo-code in string literals to handle '//', '&&', and spaces safely */}
                {"// ESP32 Pseudo-code"}<br/>
                {"if (currentTime == p1_s && p1_s != \"00:00\") {"}<br/>
                {"  digitalWrite(RELAY_PIN, HIGH);"}<br/>
                {"}"}
              </code>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">2. Time Synchronization</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              The ESP32 uses <b>NTP (Network Time Protocol)</b> to get the current time from <code>pool.ntp.org</code>. It ignores the phone/laptop time of the admin, ensuring the bell is always accurate to the second.
            </p>
            <ul className="text-xs text-slate-500 space-y-1 list-disc pl-4">
              <li>Wi-Fi is only needed for the 1-second update.</li>
              <li>"00:00" entries are automatically ignored by the logic.</li>
              <li>A "Debounce" flag prevents the bell from ringing twice in the same minute.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-orange-50 p-8 rounded-2xl border border-orange-100 shadow-sm">
        <h2 className="text-xl font-black text-orange-900 mb-6">Internal Viva Prep (Q&A)</h2>
        <div className="space-y-4">
          <div className="bg-white/60 p-4 rounded-xl">
            <p className="font-bold text-sm text-orange-900">Q: Why use a "Seed" button?</p>
            <p className="text-xs text-orange-800">A: Firebase starts empty. Microcontrollers (ESP32) are prone to crashing if they attempt to read non-existent keys. Seeding ensures the structure is defined before the hardware connects.</p>
          </div>
          <div className="bg-white/60 p-4 rounded-xl">
            <p className="font-bold text-sm text-orange-900">Q: How do you handle network failure?</p>
            <p className="text-xs text-orange-800">A: The ESP32 code uses the <code>FirebaseData</code> object to check for connectivity. If offline, it continues to operate using the last "Cached" schedule saved in its Preferences memory.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProjectExplanation;

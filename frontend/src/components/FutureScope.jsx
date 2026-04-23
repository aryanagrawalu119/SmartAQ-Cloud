import React from "react";
import { Smartphone, Brain, Fan, Building2, Network, MapPin } from "lucide-react";

const items = [
  { title: "Mobile App",              desc: "Native iOS / Android companion with push alerts.",         Icon: Smartphone },
  { title: "ML Prediction",           desc: "LSTM forecasting of AQI 30–120 minutes ahead.",            Icon: Brain },
  { title: "Auto Fan / Purifier",     desc: "Closed-loop ventilation control based on AQI thresholds.", Icon: Fan },
  { title: "Smart Building Integration", desc: "BACnet / MQTT bridge to HVAC and BMS systems.",         Icon: Building2 },
  { title: "Multi-node Mesh",         desc: "Room-by-room sensor mesh with aggregated analytics.",      Icon: Network },
  { title: "GPS Mapping",             desc: "Geo-tagged AQI readings for outdoor deployments.",         Icon: MapPin },
];

export default function FutureScope() {
  return (
    <section id="future" className="relative py-24 md:py-32 border-t border-white/[0.05]" data-testid="future-section">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <span className="eyebrow">08 · FUTURE SCOPE</span>
        <h2 className="section-title text-4xl md:text-6xl mt-5 max-w-2xl mb-16">
          Roadmap to a connected air-quality ecosystem.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((f) => (
            <div key={f.title} className="glass p-6 relative overflow-hidden" data-testid={`future-${f.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}>
              <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-30"
                   style={{ background: "radial-gradient(circle, rgba(72, 240, 227, 0.12), transparent 70%)" }} />
              <div className="w-10 h-10 rounded-lg flex items-center justify-center border border-[#48F0E3]/25 bg-[#48F0E3]/08 mb-5 relative">
                <f.Icon size={18} className="text-[#48F0E3]" />
              </div>
              <h3 className="font-heading text-lg font-medium tracking-tight mb-2 relative">{f.title}</h3>
              <p className="text-white/55 text-sm leading-relaxed relative">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

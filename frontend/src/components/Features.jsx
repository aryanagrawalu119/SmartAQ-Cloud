import React from "react";
import { Zap, Database, ShieldCheck, BellRing, Globe, Layers, Rocket } from "lucide-react";

const items = [
  { title: "Real-time monitoring",   desc: "Sub-second on-device sampling with 15-second cloud sync.",  Icon: Zap },
  { title: "Cloud logging",          desc: "Persistent time-series on ThingSpeak, accessible via REST.", Icon: Database },
  { title: "Scientific AQI",         desc: "US EPA PM2.5 breakpoint formula with 6 health categories.",  Icon: ShieldCheck },
  { title: "Threshold alerts",       desc: "On-site buzzer + cloud events when AQI exceeds limits.",     Icon: BellRing },
  { title: "Website access",         desc: "Responsive web dashboard accessible from any device.",       Icon: Globe },
  { title: "Low-cost & scalable",    desc: "Off-the-shelf components, horizontally scalable architecture.", Icon: Layers },
  { title: "Future-ready",           desc: "Modular design ready for ML inference and multi-node mesh.", Icon: Rocket },
];

export default function Features() {
  return (
    <section id="features" className="relative py-24 md:py-32 border-t border-white/[0.05]" data-testid="features-section">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <span className="eyebrow">07 · KEY FEATURES</span>
        <h2 className="section-title text-4xl md:text-6xl mt-5 max-w-2xl mb-16">
          Built for deployment, not just a demo.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="features-grid">
          {items.map((f) => (
            <div key={f.title} className="glass p-6" data-testid={`feature-${f.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center border border-[#A8C7A3]/25 bg-[#A8C7A3]/08 mb-5">
                <f.Icon size={18} className="text-[#A8C7A3]" />
              </div>
              <h3 className="font-heading text-lg font-medium tracking-tight mb-2">{f.title}</h3>
              <p className="text-white/55 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

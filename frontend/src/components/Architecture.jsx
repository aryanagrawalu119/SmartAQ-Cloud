import React from "react";
import { Cpu, Gauge, Monitor, Bell, Wifi, Cloud, LayoutDashboard } from "lucide-react";

const modules = [
  { id: "01", title: "Sensor Module",        desc: "PMS5003 + MQ-135 + DHT11 (×3). Particulate, gas and environmental sensing at sub-second intervals.", Icon: Gauge },
  { id: "02", title: "Processing Module",    desc: "ESP32 microcontroller computing calibration, averaging and scientific AQI on-device.", Icon: Cpu },
  { id: "03", title: "Display Module",       desc: "0.96\" OLED rendering live readings, AQI category and system status for local viewing.", Icon: Monitor },
  { id: "04", title: "Alert Module",         desc: "Threshold-driven buzzer alerts for unhealthy AQI breaches with hysteresis control.", Icon: Bell },
  { id: "05", title: "Communication Module", desc: "Wi-Fi uplink over HTTPS with retry and buffering for flaky networks.", Icon: Wifi },
  { id: "06", title: "Cloud Module",         desc: "ThingSpeak channel logging time-series for 8 fields with REST API access.", Icon: Cloud },
  { id: "07", title: "Web Dashboard",        desc: "React dashboard consuming the cloud feed, recomputing AQI and plotting trends in real time.", Icon: LayoutDashboard },
];

export default function Architecture() {
  return (
    <section id="architecture" className="relative py-24 md:py-32 border-t border-white/[0.05]" data-testid="architecture-section">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <span className="eyebrow">05 · PROJECT ARCHITECTURE</span>
        <h2 className="section-title text-4xl md:text-6xl mt-5 max-w-3xl mb-16">
          Seven modules, one vertically integrated IoT pipeline.
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10">
          {modules.map((m, i) => (
            <div
              key={m.id}
              className="relative pl-8"
              data-testid={`arch-module-${m.id}`}
            >
              <div className="tl-dot absolute left-0 top-2" />
              {i !== modules.length - 1 && <div className="tl-line" />}
              <div className="flex items-center gap-3 mb-3">
                <m.Icon size={16} className="text-[#A8C7A3]" />
                <span className="label-mono">MODULE · {m.id}</span>
              </div>
              <h3 className="font-heading text-2xl font-medium tracking-tight mb-2">{m.title}</h3>
              <p className="text-white/60 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

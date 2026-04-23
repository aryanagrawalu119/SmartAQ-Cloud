import React from "react";
import { Cpu, Wind, Flame, Thermometer, Monitor, Volume2 } from "lucide-react";

const hw = [
  { name: "ESP32",   role: "Microcontroller",       spec: "Dual-core Xtensa LX6 · Wi-Fi + BLE · 240 MHz", Icon: Cpu,       accent: "#A8C7A3" },
  { name: "PMS5003", role: "Particulate Sensor",    spec: "Laser scattering · PM1.0 / PM2.5 / PM10 · UART", Icon: Wind,    accent: "#48F0E3" },
  { name: "MQ-135",  role: "Air Quality Gas Sensor", spec: "CO₂, NH₃, NOₓ, smoke, benzene · analog",        Icon: Flame,    accent: "#F5A623" },
  { name: "DHT11 ×3", role: "Temp & Humidity",      spec: "3 units, spatial averaging · 1-wire digital",   Icon: Thermometer, accent: "#EF4444" },
  { name: "OLED 0.96\"", role: "Local Display",     spec: "SSD1306 · 128×64 · I²C",                         Icon: Monitor,  accent: "#60A5FA" },
  { name: "Buzzer",  role: "Alert Indicator",       spec: "Active piezo · threshold-driven",              Icon: Volume2,  accent: "#8B5CF6" },
];

export default function Hardware() {
  return (
    <section id="hardware" className="relative py-24 md:py-32 border-t border-white/[0.05]" data-testid="hardware-section">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <span className="eyebrow">06 · HARDWARE STACK</span>
        <h2 className="section-title text-4xl md:text-6xl mt-5 max-w-3xl mb-16">
          Industrial-grade sensors, low-cost control plane.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hw.map((h) => (
            <div
              key={h.name}
              className="glass hardware-card p-6"
              data-testid={`hw-${h.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
            >
              <div className="flex items-start justify-between mb-8">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center border"
                  style={{ borderColor: `${h.accent}30`, background: `${h.accent}10` }}
                >
                  <h.Icon size={18} style={{ color: h.accent }} />
                </div>
                <span className="label-mono">{h.role}</span>
              </div>
              <div className="font-heading text-2xl font-semibold mb-2 tracking-tight">{h.name}</div>
              <div className="text-white/55 text-sm font-mono leading-relaxed">{h.spec}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

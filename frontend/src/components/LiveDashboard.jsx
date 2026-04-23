import React from "react";
import { useLatestReading } from "@/lib/api";
import { Wind, Droplets, Thermometer, Gauge, Cloud, Factory, Activity, Cpu } from "lucide-react";

function fmt(v, dp = 1) {
  if (v === null || v === undefined) return "—";
  if (typeof v === "string") return v;
  return Number(v).toFixed(dp);
}

const cards = [
  { key: "pm1",   label: "PM 1.0",    unit: "µg/m³", icon: Wind,       accent: "#A8C7A3" },
  { key: "pm25",  label: "PM 2.5",    unit: "µg/m³", icon: Wind,       accent: "#48F0E3" },
  { key: "pm10",  label: "PM 10",     unit: "µg/m³", icon: Factory,    accent: "#F5A623" },
  { key: "aqi",   label: "AQI",       unit: "index", icon: Gauge,      accent: "#A8C7A3" },
  { key: "co2",   label: "CO₂",       unit: "ppm",   icon: Cloud,      accent: "#EF4444" },
  { key: "temperature", label: "Temperature", unit: "°C", icon: Thermometer, accent: "#F5A623" },
  { key: "humidity", label: "Humidity", unit: "%RH", icon: Droplets,  accent: "#48F0E3" },
  { key: "status",  label: "Status",   unit: "",     icon: Activity,   accent: "#A8C7A3" },
];

export default function LiveDashboard() {
  const { data } = useLatestReading();
  const reading = data?.reading || {};
  const live = data?.source === "thingspeak";

  return (
    <section
      id="dashboard"
      className="relative py-24 md:py-32"
      data-testid="live-dashboard-section"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="eyebrow" data-testid="dashboard-eyebrow">
              <span className="live-pulse" /> 02 · LIVE DASHBOARD
            </span>
            <h2 className="section-title text-4xl md:text-6xl mt-5 max-w-2xl">
              Real-time sensor telemetry, streaming every 15 seconds.
            </h2>
          </div>
          <div className="glass px-4 py-3 flex items-center gap-3" data-testid="data-source-badge">
            <Cpu size={14} className="text-[#A8C7A3]" />
            <div className="text-[11px] font-mono uppercase tracking-widest text-white/60">
              SOURCE
            </div>
            <div className={`text-xs font-mono px-2 py-1 rounded-md ${
              live ? "bg-[#A8C7A3]/10 text-[#A8C7A3]" : "bg-[#F5A623]/10 text-[#F5A623]"
            }`}>
              {live ? "THINGSPEAK · LIVE" : "SIMULATED"}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5" data-testid="metric-grid">
          {cards.map((c) => (
            <MetricCard
              key={c.key}
              label={c.label}
              value={c.key === "status"
                ? (reading.status || (live ? "ONLINE" : "SIMULATED"))
                : fmt(reading[c.key], c.key === "co2" ? 0 : 1)}
              unit={c.unit}
              Icon={c.icon}
              accent={c.accent}
              testId={`metric-${c.key}`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3 text-[11px] font-mono uppercase tracking-widest text-white/40">
          <span className="live-pulse" />
          Last update · {reading.timestamp ? new Date(reading.timestamp).toLocaleString() : "—"}
        </div>
      </div>
    </section>
  );
}

function MetricCard({ label, value, unit, Icon, accent, testId }) {
  return (
    <div className="glass p-5 md:p-6 relative" data-testid={testId}>
      <div className="flex items-start justify-between mb-6">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center border"
             style={{ borderColor: `${accent}30`, background: `${accent}10` }}>
          <Icon size={16} style={{ color: accent }} />
        </div>
        <span className="label-mono">{label}</span>
      </div>
      <div className="flex items-baseline gap-2 flex-wrap">
        <div className="metric-value text-3xl md:text-4xl" style={{ color: accent }}>
          {value}
        </div>
        {unit && <div className="text-xs font-mono text-white/40">{unit}</div>}
      </div>
    </div>
  );
}

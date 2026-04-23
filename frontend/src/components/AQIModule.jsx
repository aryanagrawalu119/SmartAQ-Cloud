import React, { useMemo } from "react";
import { useLatestReading, calculateAQI } from "@/lib/api";
import { ShieldCheck, AlertTriangle, Heart } from "lucide-react";

const CATEGORIES = [
  { name: "Good", range: "0 – 50", color: "#10B981" },
  { name: "Moderate", range: "51 – 100", color: "#84CC16" },
  { name: "USG", range: "101 – 150", color: "#F59E0B" },
  { name: "Unhealthy", range: "151 – 200", color: "#EF4444" },
  { name: "Very Unhealthy", range: "201 – 300", color: "#8B5CF6" },
  { name: "Hazardous", range: "301 – 500", color: "#9F1239" },
];

export default function AQIModule() {
  const { data } = useLatestReading();
  const pm25 = data?.reading?.pm25;
  const result = useMemo(() => calculateAQI(pm25 ?? 0), [pm25]);
  const aqi = result.aqi || 0;
  const pct = Math.min(aqi / 500, 1);

  // SVG radial gauge
  const size = 280;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const startAngle = 135; // degrees
  const endAngle = 405;   // 270-degree arc
  const circumference = (Math.PI * r * (endAngle - startAngle)) / 180;
  const offset = circumference * (1 - pct);

  // Arc path helper
  const polar = (a) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };
  const A = polar(startAngle);
  const B = polar(endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  const arcPath = `M ${A.x} ${A.y} A ${r} ${r} 0 ${largeArc} 1 ${B.x} ${B.y}`;

  return (
    <section id="aqi" className="relative py-24 md:py-32 border-t border-white/[0.05]" data-testid="aqi-module-section">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <span className="eyebrow mb-6 inline-flex">03 · SCIENTIFIC AQI</span>
        <h2 className="section-title text-4xl md:text-6xl max-w-3xl mb-16">
          EPA breakpoint AQI<span className="text-white/30">,</span> computed from PM<sub>2.5</sub> in real time.
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Gauge */}
          <div className="lg:col-span-5 glass p-8 flex flex-col items-center justify-center" data-testid="aqi-gauge-card">
            <svg width={size} height={size}>
              <defs>
                <linearGradient id="aqiGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="25%" stopColor="#84CC16" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="75%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#9F1239" />
                </linearGradient>
              </defs>
              <path d={arcPath} fill="none" className="aqi-ring-bg" strokeWidth={stroke} strokeLinecap="round" />
              <path
                d={arcPath}
                fill="none"
                stroke="url(#aqiGrad)"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={offset}
                style={{ transition: "stroke-dashoffset 1s ease, stroke 0.6s ease" }}
              />
            </svg>
            <div className="-mt-[180px] text-center">
              <div className="label-mono mb-2">CURRENT AQI</div>
              <div className="metric-value text-6xl md:text-7xl" style={{ color: result.color }} data-testid="aqi-value">
                {Math.round(aqi)}
              </div>
              <div className="mt-2 text-sm font-medium tracking-wide" style={{ color: result.color }} data-testid="aqi-category">
                {result.category}
              </div>
            </div>
            <div className="mt-[90px] flex items-center gap-2 text-[11px] font-mono text-white/40">
              <span className="live-pulse" /> PM2.5 · {pm25 ?? "—"} µg/m³
            </div>
          </div>

          {/* Recommendations + scale */}
          <div className="lg:col-span-7 space-y-5">
            <div className="glass p-6 md:p-8" data-testid="aqi-health-card">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center border border-[#A8C7A3]/30 bg-[#A8C7A3]/10">
                  <Heart size={18} className="text-[#A8C7A3]" />
                </div>
                <div className="flex-1">
                  <div className="label-mono mb-2">HEALTH RECOMMENDATION</div>
                  <p className="text-white/85 text-lg leading-relaxed">
                    {result.health}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass p-6 md:p-8" data-testid="aqi-scale-card">
              <div className="flex items-center justify-between mb-4">
                <div className="label-mono">AQI SCALE · US EPA</div>
                <ShieldCheck size={14} className="text-white/40" />
              </div>
              <div className="space-y-2">
                {CATEGORIES.map((c) => {
                  const active = result.category === c.name
                    || (c.name === "USG" && result.category.startsWith("Unhealthy for"));
                  return (
                    <div
                      key={c.name}
                      className={`flex items-center gap-4 py-2 px-3 rounded-lg transition-all ${
                        active ? "bg-white/[0.04] border border-white/[0.08]" : ""
                      }`}
                      data-testid={`aqi-cat-${c.name.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ background: c.color, boxShadow: active ? `0 0 12px ${c.color}` : "none" }}
                      />
                      <div className="text-sm font-medium flex-1">{c.name}</div>
                      <div className="text-xs font-mono text-white/50">{c.range}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-widest text-white/40">
              <AlertTriangle size={12} />
              Formula: AQI = ((I_high − I_low) / (C_high − C_low)) × (C − C_low) + I_low
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import React from "react";
import { ArrowRight, Activity, Cloud } from "lucide-react";
import { useLatestReading } from "@/lib/api";

export default function Hero() {
  const { data } = useLatestReading();
  const live = !!data;

  return (
    <section
      id="top"
      className="relative pt-36 md:pt-44 pb-20 md:pb-32 overflow-hidden hatch-bg"
      data-testid="hero-section"
    >
      {/* Atmospheric background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] glow-sage blur-2xl" />
        <div className="absolute top-40 right-0 w-[420px] h-[420px] glow-amber blur-2xl opacity-60" />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-8 grid grid-cols-12 gap-8 items-end">
        <div className="col-span-12 lg:col-span-8">
          <div
            className="eyebrow mb-8 animate-[fadeIn_0.6s_ease]"
            data-testid="hero-eyebrow"
          >
            <span className="live-pulse" /> LIVE · IoT · FINAL YEAR PROJECT
          </div>

          <h1 className="hero-title text-[13vw] md:text-[96px] lg:text-[128px]" data-testid="hero-title">
            <span className="block">SmartAQ</span>
            <span className="block text-[#A8C7A3]">
              Cloud<span className="text-white/30 font-normal">.</span>
            </span>
          </h1>

          <p className="mt-8 text-white/65 text-lg md:text-xl max-w-2xl leading-relaxed" data-testid="hero-tagline">
            Real-time indoor air quality monitoring and cloud analytics.
            Engineered on ESP32 with PMS5003 particulate and MQ-135 gas sensing,
            streaming scientific AQI over ThingSpeak to a live web dashboard.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4" data-testid="hero-ctas">
            <a href="#dashboard" className="btn-primary group" data-testid="cta-view-dashboard">
              <Activity size={16} />
              View Live Dashboard
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="#architecture" className="btn-ghost" data-testid="cta-explore-project">
              <Cloud size={16} /> Explore Project
            </a>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <HeroStat label="CURRENT AQI" value={data?.reading?.aqi ?? "—"} unit="" accent="#A8C7A3" />
          <HeroStat label="PM2.5" value={data?.reading?.pm25 ?? "—"} unit="µg/m³" accent="#48F0E3" />
          <div className="glass p-5 flex items-center justify-between" data-testid="hero-status-card">
            <div>
              <div className="label-mono mb-1">CHANNEL</div>
              <div className="text-sm font-mono text-white/90">
                {data?.channel_name || "SmartAQ Cloud"}
              </div>
              <div className="text-[11px] text-white/40 font-mono mt-1">
                ID · {data?.channel_id || "—"}
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest">
                <span className={`live-pulse ${live ? "" : "opacity-40"}`} />
                {data?.source === "thingspeak" ? "LIVE" : "SIM"}
              </div>
              <div className="text-[10px] text-white/40 mt-1 font-mono">
                updates every 15s
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroStat({ label, value, unit, accent }) {
  return (
    <div className="glass p-5 flex items-end justify-between" data-testid={`hero-stat-${label.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}>
      <div>
        <div className="label-mono mb-2">{label}</div>
        <div className="metric-value text-4xl" style={{ color: accent }}>
          {value}
          <span className="text-sm text-white/50 ml-2 font-mono">{unit}</span>
        </div>
      </div>
    </div>
  );
}

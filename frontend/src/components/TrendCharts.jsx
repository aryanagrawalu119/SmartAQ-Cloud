import React, { useMemo } from "react";
import { useHistory } from "@/lib/api";
import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid,
} from "recharts";

const palette = {
  pm25: "#48F0E3",
  aqi: "#A8C7A3",
  temperature: "#F5A623",
  humidity: "#60A5FA",
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0B1015]/90 backdrop-blur-xl px-4 py-3 shadow-xl">
      <div className="text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1">
        {label}
      </div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-sm font-mono">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          {p.dataKey.toUpperCase()} · {Number(p.value).toFixed(1)}
        </div>
      ))}
    </div>
  );
}

export default function TrendCharts() {
  const { readings, source } = useHistory(60);

  const data = useMemo(
    () => readings.map((r) => ({
      t: r.timestamp ? new Date(r.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
      pm25: r.pm25 ?? 0,
      aqi: r.aqi ?? 0,
      temperature: r.temperature ?? 0,
      humidity: r.humidity ?? 0,
    })),
    [readings]
  );

  return (
    <section id="trends" className="relative py-24 md:py-32 border-t border-white/[0.05]" data-testid="trends-section">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <span className="eyebrow">04 · CHARTS & TRENDS</span>
            <h2 className="section-title text-4xl md:text-6xl mt-5 max-w-2xl">
              Historical trends, interactive.
            </h2>
          </div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-white/40">
            {source === "thingspeak" ? "LIVE FROM THINGSPEAK" : "SIMULATED SERIES"} · {data.length} POINTS
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="PM2.5 History" unit="µg/m³" color={palette.pm25} testId="chart-pm25">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="pm25Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.pm25} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={palette.pm25} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="pm25" stroke={palette.pm25} strokeWidth={2} fill="url(#pm25Grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="AQI Trend" unit="index" color={palette.aqi} testId="chart-aqi">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.aqi} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={palette.aqi} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="aqi" stroke={palette.aqi} strokeWidth={2} fill="url(#aqiGrad2)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Temperature" unit="°C" color={palette.temperature} testId="chart-temperature">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="temperature" stroke={palette.temperature} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Humidity" unit="%RH" color={palette.humidity} testId="chart-humidity">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.humidity} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={palette.humidity} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="humidity" stroke={palette.humidity} strokeWidth={2} fill="url(#humGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </section>
  );
}

function ChartCard({ title, unit, color, children, testId }) {
  return (
    <div className="glass p-6 h-[320px] flex flex-col" data-testid={testId}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-base font-medium">{title}</div>
          <div className="label-mono mt-1">{unit}</div>
        </div>
        <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

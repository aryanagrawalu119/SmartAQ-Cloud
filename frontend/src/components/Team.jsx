import React from "react";
import { GraduationCap, Users } from "lucide-react";

const team = [
  { name: "Aryan Agrawal",       role: "Team Member · Firmware & Cloud" },
  { name: "Vaishnavi Kumbalkar", role: "Team Member · Sensor Calibration" },
  { name: "Yash Parate",         role: "Team Member · Web Dashboard" },
];

const guide = { name: "Prof. Riddhi Doshi", role: "Project Guide" };

function initials(n) {
  return n.split(" ").map((p) => p[0]).slice(0, 2).join("");
}

export default function Team() {
  return (
    <section id="team" className="relative py-24 md:py-32 border-t border-white/[0.05]" data-testid="team-section">
      <div className="max-w-7xl mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <span className="eyebrow">09 · ABOUT THE PROJECT</span>
          <h2 className="section-title text-4xl md:text-5xl mt-5 mb-6">
            A final-year BTech engineering project on indoor air quality.
          </h2>
          <p className="text-white/60 leading-relaxed mb-4">
            SmartAQ Cloud addresses the growing health concern of indoor air pollution by combining
            precision particulate sensing, scientific AQI computation and cloud analytics into a
            single, affordable, deployable system.
          </p>
          <p className="text-white/55 leading-relaxed">
            The project is aimed at homes, classrooms, labs and small offices where continuous
            air-quality visibility has been historically cost-prohibitive.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="glass p-7" data-testid="team-card">
            <div className="flex items-center gap-3 mb-6">
              <Users size={16} className="text-[#A8C7A3]" />
              <span className="label-mono">TEAM</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {team.map((m) => (
                <div key={m.name} className="flex items-center gap-3" data-testid={`team-${m.name.split(" ")[0].toLowerCase()}`}>
                  <div className="avatar-initials">{initials(m.name)}</div>
                  <div className="min-w-0">
                    <div className="font-medium text-[15px] truncate">{m.name}</div>
                    <div className="text-[11px] font-mono text-white/45 truncate">{m.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass p-7" data-testid="guide-card">
            <div className="flex items-center gap-3 mb-5">
              <GraduationCap size={16} className="text-[#F5A623]" />
              <span className="label-mono">PROJECT GUIDE</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="avatar-initials" style={{ background: "linear-gradient(135deg, rgba(245,166,35,0.2), rgba(168,199,163,0.15))" }}>
                {initials(guide.name.replace("Prof. ", ""))}
              </div>
              <div>
                <div className="font-medium text-lg">{guide.name}</div>
                <div className="text-xs font-mono text-white/50">{guide.role}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

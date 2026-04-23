import React from "react";
import { Github, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] py-14" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 md:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-md relative flex items-center justify-center"
                 style={{ background: "linear-gradient(135deg, #A8C7A3, #48F0E3)" }}>
              <div className="w-2 h-2 rounded-full bg-[#05070A]" />
            </div>
            <div className="font-heading font-semibold tracking-tight text-lg">
              SmartAQ <span className="text-[#A8C7A3]">Cloud</span>
            </div>
          </div>
          <p className="text-white/50 text-sm leading-relaxed max-w-md">
            Real-time indoor air quality monitoring and cloud analytics — a BTech
            final-year engineering project.
          </p>
        </div>

        <div className="md:col-span-3">
          <div className="label-mono mb-4">NAVIGATE</div>
          <ul className="space-y-2 text-sm">
            <li><a href="#dashboard" className="text-white/65 hover:text-white">Live Dashboard</a></li>
            <li><a href="#aqi" className="text-white/65 hover:text-white">Scientific AQI</a></li>
            <li><a href="#architecture" className="text-white/65 hover:text-white">Architecture</a></li>
            <li><a href="#team" className="text-white/65 hover:text-white">Team</a></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="label-mono mb-4">CONNECT</div>
          <div className="flex flex-col gap-3">
            <a
              href="https://github.com/aryanagrawalu119"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 text-sm text-white/70 hover:text-white transition-colors"
              data-testid="footer-github"
            >
              <Github size={14} /> github.com/aryanagrawalu119
            </a>
            <a
              href="mailto:contact@example.com"
              className="inline-flex items-center gap-3 text-sm text-white/70 hover:text-white transition-colors"
              data-testid="footer-email"
            >
              <Mail size={14} /> contact@example.com
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-8 mt-10 pt-6 border-t border-white/[0.05] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono uppercase tracking-widest text-white/35">
        <div data-testid="footer-copyright">© {new Date().getFullYear()} SMARTAQ CLOUD · ALL RIGHTS RESERVED</div>
        <div>BUILT WITH ESP32 · REACT · FASTAPI · THINGSPEAK</div>
      </div>
    </footer>
  );
}

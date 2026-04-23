import React, { useState, useEffect } from "react";
import { Github, Menu, X } from "lucide-react";

const links = [
  { href: "#dashboard", label: "Dashboard" },
  { href: "#aqi", label: "AQI" },
  { href: "#trends", label: "Trends" },
  { href: "#architecture", label: "Architecture" },
  { href: "#hardware", label: "Hardware" },
  { href: "#team", label: "Team" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? "backdrop-blur-2xl bg-[#05070A]/70 border-b border-white/[0.06]" : ""
      }`}
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5" data-testid="brand-link">
          <div className="w-7 h-7 rounded-md relative flex items-center justify-center"
               style={{ background: "linear-gradient(135deg, #A8C7A3, #48F0E3)" }}>
            <div className="w-2 h-2 rounded-full bg-[#05070A]" />
          </div>
          <span className="font-heading font-semibold tracking-tight text-[17px]">
            SmartAQ <span className="text-[#A8C7A3]">Cloud</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-white/70 hover:text-white transition-colors"
              data-testid={`nav-${l.label.toLowerCase()}`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/aryanagrawalu119"
            target="_blank"
            rel="noreferrer"
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 text-sm text-white/80 hover:border-[#A8C7A3]/50 hover:text-white transition-all"
            data-testid="github-link"
          >
            <Github size={14} /> GitHub
          </a>
          <button
            className="md:hidden p-2 rounded-lg border border-white/10"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            data-testid="mobile-menu-toggle"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-white/[0.06] bg-[#05070A]/95 backdrop-blur-xl">
          <div className="flex flex-col p-6 gap-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-white/80"
                onClick={() => setOpen(false)}
                data-testid={`mobile-nav-${l.label.toLowerCase()}`}
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

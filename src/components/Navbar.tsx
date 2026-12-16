"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, Check, Copy, Menu, Moon, Sun, X } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";

export default function Navbar() {
  const [isDark, setIsDark] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    } else {
      document.documentElement.classList.remove("dark");
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("portfolio-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("portfolio-theme", "light");
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`;
    }
  };

  const navLinks = [
    { num: "01", label: "Work", href: "#work" },
    { num: "02", label: "Experience", href: "#experience" },
    { num: "03", label: "Credentials", href: "#skills" },
    { num: "04", label: "About", href: "#about" },
  ];

  return (
    <header
      className="sticky top-0 z-40 w-full border-b backdrop-blur-md"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-primary) 90%, transparent)",
        borderColor: "var(--border-muted)",
      }}
    >
      <div className="w-full px-6 md:px-12 h-14 flex items-center justify-between gap-6 text-xs tracking-wide">
        <div className="flex items-center gap-4">
          <a
            href="#"
            className="font-medium uppercase tracking-widest"
            style={{ color: "var(--text-primary)" }}
          >
            {SITE_CONFIG.location}
          </a>
          <span
            className="hidden sm:inline"
            style={{ color: "var(--text-secondary)" }}
          >
            · The Information Lab US
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group inline-flex items-baseline gap-1.5 transition-opacity hover:opacity-100 opacity-75"
              style={{ color: "var(--text-primary)" }}
            >
              <span
                className="text-[10px]"
                style={{ color: "var(--text-secondary)" }}
              >
                {item.num}
              </span>
              <span className="font-medium">{item.label}</span>
            </a>
          ))}

          <a
            href={SITE_CONFIG.links.blog}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4 transition-opacity hover:opacity-75"
            style={{ color: "var(--accent-highlight)" }}
          >
            <span>05 Between The Lines</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </nav>

        <div className="hidden lg:flex items-center gap-5">
          <button
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4 cursor-pointer transition-opacity hover:opacity-70"
            style={{ color: "var(--text-primary)" }}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{SITE_CONFIG.email}</span>
              </>
            )}
          </button>

          <button
            onClick={toggleTheme}
            aria-label="Invert paper and ink colors"
            className="p-1.5 transition-opacity hover:opacity-70 cursor-pointer"
            style={{ color: "var(--text-primary)" }}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex lg:hidden items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Invert theme"
            className="p-1.5"
            style={{ color: "var(--text-primary)" }}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="p-1.5"
            style={{ color: "var(--text-primary)" }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="lg:hidden border-b px-6 py-5 space-y-3 text-sm"
          style={{
            backgroundColor: "var(--bg-primary)",
            borderColor: "var(--border-muted)",
          }}
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-baseline gap-2 py-1"
              style={{ color: "var(--text-primary)" }}
            >
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {item.num}
              </span>
              <span className="font-medium">{item.label}</span>
            </a>
          ))}
          <a
            href={SITE_CONFIG.links.blog}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 py-1 font-medium underline underline-offset-4"
            style={{ color: "var(--accent-highlight)" }}
          >
            <span>05 Between The Lines</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <div className="pt-2 border-t" style={{ borderColor: "var(--border-muted)" }}>
            <button
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 text-xs underline underline-offset-4"
              style={{ color: "var(--text-primary)" }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied to clipboard" : SITE_CONFIG.email}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";

export function AboutSection() {
  return (
    <section
      id="about"
      className="w-full px-6 md:px-10 py-14 border-t"
      style={{ borderColor: "var(--border-muted)" }}
    >
      <div className="flex items-baseline gap-3 mb-6">
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--accent-primary)" }}
        >
          04
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight">
          About & Off the Clock
        </h2>
      </div>

      <div className="space-y-4">
        {SITE_CONFIG.aboutParagraphs.map((paragraph, idx) => (
          <p
            key={idx}
            className="text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {paragraph}
          </p>
        ))}
      </div>

      <div
        className="mt-6 pt-5 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
        style={{ borderColor: "var(--border-muted)" }}
      >
        <div>
          <p
            className="text-[11px] uppercase tracking-widest font-semibold"
            style={{ color: "var(--accent-highlight)" }}
          >
            Education
          </p>
          <p className="font-editorial text-xl mt-0.5">Carleton College</p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            B.A. in Statistics · 2025
          </p>
        </div>

        <div>
          <p
            className="text-[11px] uppercase tracking-widest font-semibold"
            style={{ color: "var(--accent-highlight)" }}
          >
            Music & Writing
          </p>
          <p className="font-editorial text-xl mt-0.5">Piano & Essays</p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Former piano teacher ·{" "}
            <a
              href={SITE_CONFIG.links.blog}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Between The Lines
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.email}`;
    }
  };

  return (
    <footer
      className="w-full px-6 md:px-12 py-10 border-t mt-auto"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-muted)",
      }}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p
            className="text-xs uppercase tracking-widest font-semibold"
            style={{ color: "var(--accent-highlight)" }}
          >
            Contact
          </p>
          <button
            onClick={handleCopyEmail}
            className="font-editorial text-2xl sm:text-3xl inline-flex items-center gap-3 underline decoration-1 underline-offset-4 cursor-pointer hover:opacity-75"
            style={{ color: "var(--text-primary)" }}
          >
            <span>{SITE_CONFIG.email}</span>
            {copied ? (
              <Check className="w-5 h-5" style={{ color: "var(--accent-primary)" }} />
            ) : (
              <Copy className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
            )}
          </button>
          {copied && (
            <p
              className="text-xs font-medium"
              style={{ color: "var(--accent-primary)" }}
            >
              Copied to clipboard
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-6 text-sm font-semibold">
          <a
            href={SITE_CONFIG.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href={SITE_CONFIG.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href={SITE_CONFIG.links.tableau}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
          >
            <span>Tableau Public</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href={SITE_CONFIG.links.blog}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
            style={{ color: "var(--accent-highlight)" }}
          >
            <span>Between The Lines</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div
        className="mt-8 pt-6 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
        style={{
          borderColor: "var(--border-muted)",
          color: "var(--text-secondary)",
        }}
      >
        <span>
          © {new Date().getFullYear()} {SITE_CONFIG.name}
        </span>
        <span>
          Static site — no cookies or personal tracking stored. External Tableau
          Public embeds follow their own privacy policies.
        </span>
      </div>
    </footer>
  );
}
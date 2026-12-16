"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ArrowUpRight, Eye, X } from "lucide-react";
import { DASHBOARDS, DashboardItem, SITE_CONFIG } from "@/data/portfolio";

const ADDITIONAL_WORK = [
  {
    title: "Enterprise Power BI to Tableau Next Migration",
    context: "ZRG · The Information Lab US",
    summary:
      "Parsed legacy BI models, rebuilt metrics in Salesforce Data360 / Tableau Next, and authored workflow embedding playbooks.",
    link: SITE_CONFIG.links.linkedin,
    linkLabel: "Role Details",
  },
  {
    title: "Geospatial ML Modeling of Deer Population Density",
    context: "North Carolina State University",
    summary:
      "Applied spatial statistics and machine learning to simulate wildlife population distributions across geographic regions.",
    link: SITE_CONFIG.links.github,
    linkLabel: "GitHub",
  },
  {
    title: "Scoring Rules for Interval-Based Estimation Games",
    context: "Carleton College Mathematics & Statistics",
    summary:
      "Researched mathematical scoring systems balancing intuitive player incentives with mirror accuracy constraints.",
    link: SITE_CONFIG.links.github,
    linkLabel: "GitHub",
  },
];

export default function DashboardGrid() {
  const [activeDashboard, setActiveDashboard] = useState<DashboardItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveDashboard(null);
    };
    if (activeDashboard) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeDashboard]);

  return (
    <section
      id="work"
      className="w-full px-6 md:px-12 py-14 border-b"
      style={{ borderColor: "var(--border-muted)" }}
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 mb-8">
        <div className="flex items-baseline gap-3">
          <span
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: "var(--accent-primary)" }}
          >
            01
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight">
            Selected Work & Visuals
          </h2>
        </div>

        <a
          href={SITE_CONFIG.links.tableau}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs uppercase tracking-wider font-semibold underline underline-offset-4 hover:opacity-75"
          style={{ color: "var(--accent-highlight)" }}
        >
          <span>Browse Full Tableau Public Library</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Featured Visuals Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b" style={{ borderColor: "var(--border-muted)" }}>
        {DASHBOARDS.map((item) => (
          <article key={item.id} className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div
                onClick={() => setActiveDashboard(item)}
                className="group relative aspect-[16/10] w-full overflow-hidden border cursor-pointer transition-colors"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-muted)",
                }}
              >
                <Image
                  src={item.imagePath}
                  alt={`Screenshot of ${item.title} dashboard`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div
                  className="absolute bottom-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: "var(--accent-primary)" }}
                />
              </div>

              <div className="pt-1 space-y-1">
                <p
                  className="text-[11px] uppercase tracking-wider font-semibold"
                  style={{ color: "var(--accent-highlight)" }}
                >
                  {item.category} · {item.subtitle}
                </p>
                <h3 className="font-editorial text-2xl font-normal tracking-tight">
                  {item.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.description}
                </p>
              </div>
            </div>

            <div
              className="pt-3 border-t flex items-center justify-between gap-4 text-xs font-semibold"
              style={{ borderColor: "var(--border-muted)" }}
            >
              <button
                onClick={() => setActiveDashboard(item)}
                className="hidden md:inline-flex items-center gap-1.5 underline underline-offset-4 cursor-pointer hover:opacity-75"
                style={{ color: "var(--text-primary)" }}
              >
                <Eye className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                <span>Interactive Preview</span>
              </button>

              <a
                href={item.tableauUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
                style={{ color: "var(--accent-highlight)" }}
              >
                <span>Tableau Public</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Broader Analytics & Statistical Research Index */}
      <div className="pt-8">
        <p
          className="text-xs uppercase tracking-widest font-semibold mb-4"
          style={{ color: "var(--text-secondary)" }}
        >
          Additional Consulting & Statistical Research
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ADDITIONAL_WORK.map((proj) => (
            <div
              key={proj.title}
              className="p-5 border flex flex-col justify-between space-y-3"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-muted)",
              }}
            >
              <div className="space-y-1.5">
                <p
                  className="text-[11px] uppercase tracking-wider font-semibold"
                  style={{ color: "var(--accent-highlight)" }}
                >
                  {proj.context}
                </p>
                <h3 className="font-editorial text-xl font-normal leading-snug">
                  {proj.title}
                </h3>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {proj.summary}
                </p>
              </div>

              <div className="pt-1">
                <a
                  href={proj.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4 hover:opacity-75"
                >
                  <span>{proj.linkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Desktop Interactive Tableau Modal */}
      {activeDashboard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeDashboard.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/75 backdrop-blur-xs"
          onClick={() => setActiveDashboard(null)}
        >
          <div
            className="w-full max-w-6xl h-[86vh] border-2 overflow-hidden flex flex-col"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderColor: "var(--text-primary)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-6 py-4 border-b flex items-center justify-between gap-4"
              style={{ borderColor: "var(--border-muted)" }}
            >
              <div>
                <h3 className="font-editorial text-2xl">{activeDashboard.title}</h3>
                <p
                  className="text-xs uppercase tracking-widest font-semibold"
                  style={{ color: "var(--accent-highlight)" }}
                >
                  Interactive Tableau Public Embed
                </p>
              </div>

              <div className="flex items-center gap-5 text-xs font-semibold">
                <a
                  href={activeDashboard.tableauUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-4"
                >
                  <span>Open Full Tab</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={() => setActiveDashboard(null)}
                  aria-label="Close modal"
                  className="p-1 cursor-pointer hover:opacity-70"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-white">
              <iframe
                src={`https://public.tableau.com/views/${activeDashboard.embedPath}?:showVizHome=no&:embed=true`}
                title={activeDashboard.title}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
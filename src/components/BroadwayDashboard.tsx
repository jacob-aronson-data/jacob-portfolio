"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { BroadwaySnapshot, BroadwayShowRow } from "@/lib/broadway";

interface Props {
  snapshots: BroadwaySnapshot[];
  picks: {
    blotter: { id: string; date: string; tag: string; text: string }[];
    picks: Record<string, { verdict: string; reviewTag: string; note: string }>;
  };
}

type MetricKey = "gross" | "avgTicket" | "attendance" | "capacityPct";

const NAVY = "#101b36";
const SLATE = "#24476e";
const MAROON = "#6e2336";
const MAROON_SOFT = "#f8f2f4";
const SURFACE = "#f4f7fa";

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatMetric(show: BroadwayShowRow, metric: MetricKey) {
  if (metric === "gross") return formatMoney(show.gross);
  if (metric === "avgTicket") return formatMoney(show.avgTicket);
  if (metric === "capacityPct") return `${show.capacityPct}% full`;
  return `${show.attendance.toLocaleString()} seats`;
}

function getMetricValue(show: BroadwayShowRow, metric: MetricKey) {
  return show[metric];
}

function getMonogram(title: string) {
  const cleaned = title.replace(/^(The|A|An)\s+/i, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function PlaybillArt({ show }: { show: BroadwayShowRow }) {
  const accent = show.type === "Play" ? SLATE : MAROON;
  return (
    <div
      className="h-20 w-16 shrink-0 overflow-hidden border border-[#101b36]/25 bg-white"
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 120" className="block h-full w-full">
        <rect x="0" y="0" width="96" height="120" fill="#fcf9fa" />
        <rect x="0" y="0" width="96" height="24" fill={NAVY} />
        <rect x="0" y="24" width="96" height="4" fill={accent} />
        <circle
          cx="48"
          cy="66"
          r="22"
          fill={SURFACE}
          stroke={accent}
          strokeWidth="2.5"
        />
        <text
          x="48"
          y="73"
          textAnchor="middle"
          fill={NAVY}
          fontSize="20"
          fontWeight="900"
        >
          {getMonogram(show.show)}
        </text>
        <text
          x="48"
          y="107"
          textAnchor="middle"
          fill={accent}
          fontSize="9"
          fontWeight="800"
          letterSpacing="1"
        >
          {show.type.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}

export default function BroadwayDashboard({ snapshots, picks }: Props) {
  const [selectedWeek, setSelectedWeek] = useState(snapshots[0]?.weekEnding ?? "");
  const [typeFilter, setTypeFilter] = useState<"All" | "Musical" | "Play" | "Special">("All");
  const [metric, setMetric] = useState<MetricKey>("gross");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCount, setShowCount] = useState<12 | 25 | "all">(12);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [showSpotlight, setShowSpotlight] = useState(false);

  const snapshot = useMemo(
    () => snapshots.find((s) => s.weekEnding === selectedWeek) ?? snapshots[0],
    [snapshots, selectedWeek]
  );

  const types = useMemo(() => {
    const set = new Set(snapshot.shows.map((s) => s.type));
    return ["All", ...Array.from(set)] as ("All" | "Musical" | "Play" | "Special")[];
  }, [snapshot]);

  const filteredShows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.shows
      .filter((s) => {
        if (typeFilter !== "All" && s.type !== typeFilter) return false;
        if (
          q &&
          !s.show.toLowerCase().includes(q) &&
          !s.theatre.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => getMetricValue(b, metric) - getMetricValue(a, metric));
  }, [snapshot, typeFilter, searchQuery, metric]);

  const visibleBars = useMemo(() => {
    if (showCount === "all") return filteredShows;
    return filteredShows.slice(0, showCount);
  }, [filteredShows, showCount]);

  const maxBarValue = useMemo(
    () => Math.max(1, ...visibleBars.map((s) => getMetricValue(s, metric))),
    [visibleBars, metric]
  );

  const weeklyTotals = useMemo(
    () =>
      [...snapshots]
        .reverse()
        .map((s) => ({
          weekEnding: s.weekEnding,
          weekNumber: s.weekNumber,
          gross: s.shows.reduce((sum, r) => sum + r.gross, 0),
          avgCap:
            s.shows.length > 0
              ? s.shows.reduce((sum, r) => sum + r.capacityPct, 0) / s.shows.length
              : 0,
        })),
    [snapshots]
  );

  const maxWeeklyGross = Math.max(1, ...weeklyTotals.map((w) => w.gross));

  const activeShow =
    snapshot.shows.find((s) => s.slug === selectedSlug) ?? filteredShows[0] ?? snapshot.shows[0];
  const activePick = activeShow ? picks.picks[activeShow.slug] : undefined;

  const totals = useMemo(() => {
    const gross = filteredShows.reduce((sum, s) => sum + s.gross, 0);
    const seats = filteredShows.reduce((sum, s) => sum + s.attendance, 0);
    const avgCap =
      filteredShows.length > 0
        ? filteredShows.reduce((sum, s) => sum + s.capacityPct, 0) / filteredShows.length
        : 0;
    const avgTicket = seats > 0 ? gross / seats : 0;
    return { gross, seats, avgCap, avgTicket };
  }, [filteredShows]);

  const metricLabel: Record<MetricKey, string> = {
    gross: "Weekly Gross",
    avgTicket: "Avg. Ticket Price",
    attendance: "Seats Sold",
    capacityPct: "Room Fill (%)",
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb + Top Interactive Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#101b36]/15 pb-3 text-sm">
        <div className="flex items-center gap-2 font-bold">
          <Link href="/" className="underline text-[#2b3bd6]">
            Home
          </Link>
          <span className="text-slate-400">/</span>
          <Link href="/projects" className="underline text-[#2b3bd6]">
            Data Projects
          </Link>
          <span className="text-slate-400">/</span>
          <span style={{ color: NAVY }}>Broadway</span>
        </div>
        <span className="text-xs font-semibold text-slate-600">
          Click any bar to inspect a show · Week ending {snapshot.weekEnding}
        </span>
      </div>

      {/* Control Strip (Spotify-style single bar, no cramped sidebar) */}
      <section
        className="border border-[#101b36]/20 border-t-4 p-4"
        style={{ borderTopColor: NAVY, backgroundColor: SURFACE }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-bold" style={{ color: NAVY }}>
            <span>Chart by</span>
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as MetricKey)}
              className="border border-[#101b36]/25 bg-white px-3 py-1.5 font-semibold text-[#101b36]"
            >
              <option value="gross">Weekly Gross ($)</option>
              <option value="avgTicket">Avg. Ticket ($)</option>
              <option value="capacityPct">Room Fill (%)</option>
              <option value="attendance">Seats Sold</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm font-bold" style={{ color: NAVY }}>
            <span>Week</span>
            <select
              value={snapshot.weekEnding}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="border border-[#101b36]/25 bg-white px-3 py-1.5 font-semibold text-[#101b36]"
            >
              {snapshots.map((s) => (
                <option key={s.weekEnding} value={s.weekEnding}>
                  {s.weekEnding} (Wk #{s.weekNumber})
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap gap-1.5">
            {types.map((t) => {
              const active = typeFilter === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className="border px-3 py-1.5 text-xs font-bold"
                  style={{
                    borderColor: active ? MAROON : "rgba(16,27,54,0.22)",
                    backgroundColor: active ? MAROON : "#ffffff",
                    color: active ? "#ffffff" : NAVY,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter show or theatre..."
            className="ml-auto w-full sm:w-56 border border-[#101b36]/25 bg-white px-3 py-1.5 text-sm text-[#101b36] placeholder:text-slate-400"
          />
        </div>

        {/* Simple Plain-English Summary Strip */}
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 border-t border-[#101b36]/15 pt-3.5">
          <SummaryPill label="Filtered Gross" value={formatMoney(totals.gross)} accent={NAVY} />
          <SummaryPill label="Typical Ticket" value={formatMoney(totals.avgTicket)} accent={MAROON} />
          <SummaryPill label="Seats Sold" value={totals.seats.toLocaleString()} accent={SLATE} />
          <SummaryPill label="Average Room Fill" value={`${totals.avgCap.toFixed(1)}%`} accent={NAVY} />
        </div>
      </section>

      {/* Main Stage: Big Horizontal Bars + Optional Side Drawer */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <section
          className={`${showSpotlight ? "lg:col-span-8" : "lg:col-span-12"} border border-[#101b36]/20 bg-white p-5 sm:p-6`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#101b36]/15 pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight" style={{ color: NAVY }}>
                {metricLabel[metric]} by Production
              </h2>
              <p className="text-sm text-slate-600">
                Showing {visibleBars.length} of {filteredShows.length} shows · Click any bar to open its playbill card
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold">
              {([12, 25, "all"] as const).map((n) => (
                <button
                  key={String(n)}
                  type="button"
                  onClick={() => setShowCount(n)}
                  className="border px-2.5 py-1"
                  style={{
                    borderColor: showCount === n ? NAVY : "rgba(16,27,54,0.2)",
                    backgroundColor: showCount === n ? NAVY : "#fff",
                    color: showCount === n ? "#fff" : NAVY,
                  }}
                >
                  {n === "all" ? "All" : `Top ${n}`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowSpotlight((v) => !v)}
                className="border px-3 py-1"
                style={{
                  borderColor: MAROON,
                  backgroundColor: showSpotlight ? MAROON : MAROON_SOFT,
                  color: showSpotlight ? "#fff" : MAROON,
                }}
              >
                {showSpotlight ? "Close card" : "Open show card"}
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {visibleBars.map((show, idx) => {
              const isSelected = activeShow?.slug === show.slug && showSpotlight;
              const ratio = Math.max(2, (getMetricValue(show, metric) / maxBarValue) * 100);
              const barColor =
                metric === "avgTicket"
                  ? MAROON
                  : metric === "capacityPct"
                  ? SLATE
                  : idx < 3
                  ? MAROON
                  : NAVY;

              return (
                <button
                  key={show.slug}
                  type="button"
                  onClick={() => {
                    setSelectedSlug(show.slug);
                    setShowSpotlight(true);
                  }}
                  className="group block w-full text-left"
                >
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate font-bold" style={{ color: NAVY }}>
                      <span className="mr-2 tabular-nums" style={{ color: MAROON }}>
                        {idx + 1}.
                      </span>
                      {show.show}
                      <span className="ml-2 font-normal text-xs text-slate-500">
                        {show.theatre}
                      </span>
                    </span>
                    <span className="shrink-0 font-black tabular-nums" style={{ color: barColor }}>
                      {formatMetric(show, metric)}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-6 w-full overflow-hidden border"
                    style={{
                      backgroundColor: SURFACE,
                      borderColor: isSelected ? MAROON : "rgba(16,27,54,0.12)",
                    }}
                  >
                    <div
                      className="h-full transition-all duration-200 group-hover:opacity-90"
                      style={{
                        width: `${Math.min(100, ratio)}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {showSpotlight && activeShow && (
          <aside className="lg:col-span-4 border border-[#101b36]/20 border-t-4 bg-white p-5 space-y-4" style={{ borderTopColor: MAROON }}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black" style={{ color: NAVY }}>
                Show Card
              </h3>
              <button
                type="button"
                onClick={() => setShowSpotlight(false)}
                className="text-xs font-bold underline"
                style={{ color: MAROON }}
              >
                Hide
              </button>
            </div>

            <div className="flex items-center gap-3.5 border border-[#101b36]/15 p-3" style={{ backgroundColor: MAROON_SOFT }}>
              <PlaybillArt show={activeShow} />
              <div className="min-w-0">
                <p className="text-lg font-black leading-tight" style={{ color: NAVY }}>
                  {activeShow.show}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {activeShow.theatre} · {activeShow.type}
                </p>
                {activePick?.reviewTag && (
                  <span
                    className="mt-1.5 inline-block border px-2 py-0.5 text-[11px] font-bold bg-white"
                    style={{ borderColor: MAROON, color: MAROON }}
                  >
                    {activePick.reviewTag}
                  </span>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-sm">
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: SURFACE }}>
                <dt className="text-xs text-slate-500">Weekly Gross</dt>
                <dd className="font-black tabular-nums" style={{ color: NAVY }}>
                  {formatMoney(activeShow.gross)}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: SURFACE }}>
                <dt className="text-xs text-slate-500">Avg. Ticket</dt>
                <dd className="font-black tabular-nums" style={{ color: MAROON }}>
                  {formatMoney(activeShow.avgTicket)}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: SURFACE }}>
                <dt className="text-xs text-slate-500">Seats Sold</dt>
                <dd className="font-black tabular-nums" style={{ color: NAVY }}>
                  {activeShow.attendance.toLocaleString()}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: MAROON_SOFT }}>
                <dt className="text-xs text-slate-500">Room Fill</dt>
                <dd className="font-black tabular-nums" style={{ color: SLATE }}>
                  {activeShow.capacityPct}%
                </dd>
              </div>
            </dl>

            {activePick?.note && (
              <p className="text-sm leading-relaxed text-slate-700">{activePick.note}</p>
            )}
          </aside>
        )}
      </div>

      {/* Bottom Row: Weekly Bars (when multiple snapshots exist) + Notes */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-[#101b36]/20 bg-white p-5">
          <h2 className="text-base font-black" style={{ color: NAVY }}>
            Gross by Reporting Week
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click a week to switch the main bar chart above.
          </p>
          <div className="mt-4 space-y-2.5">
            {weeklyTotals.map((w) => {
              const active = w.weekEnding === snapshot.weekEnding;
              const pct = Math.max(4, (w.gross / maxWeeklyGross) * 100);
              return (
                <button
                  key={w.weekEnding}
                  type="button"
                  onClick={() => setSelectedWeek(w.weekEnding)}
                  className="block w-full text-left"
                >
                  <div className="flex justify-between text-xs font-bold" style={{ color: NAVY }}>
                    <span>
                      Wk #{w.weekNumber} · {w.weekEnding}
                    </span>
                    <span className="tabular-nums">{formatMoney(w.gross)}</span>
                  </div>
                  <div className="mt-1 h-4 w-full bg-[#101b36]/10">
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: active ? MAROON : SLATE,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 border border-[#101b36]/20 bg-white p-5">
          <h2 className="text-base font-black" style={{ color: NAVY }}>
            Weekly Notes
          </h2>
          <ul className="mt-3 space-y-3">
            {picks.blotter.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-[#101b36]/12 pt-2.5 first:border-t-0 first:pt-0"
              >
                <div className="flex justify-between text-xs font-bold">
                  <span style={{ color: MAROON }}>{entry.tag}</span>
                  <span className="tabular-nums text-slate-500">{entry.date}</span>
                </div>
                <p className="mt-1 text-sm text-slate-700">{entry.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function SummaryPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div
      className="border border-[#101b36]/15 border-l-4 bg-white px-3.5 py-2.5"
      style={{ borderLeftColor: accent }}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="text-lg font-black tabular-nums" style={{ color: NAVY }}>
        {value}
      </p>
    </div>
  );
}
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

type MetricKey = "gross" | "avgTicket" | "capacityPct" | "attendance";

const INK = "#171a3d";
const BLUE = "#2b3bd6";
const BLUE_SOFT = "#eef1fc";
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

function getMonogram(title: string) {
  const cleaned = title.replace(/^(The|A|An)\s+/i, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function PlaybillArt({ show }: { show: BroadwayShowRow }) {
  const accent = show.type === "Play" ? INK : BLUE;
  return (
    <div
      className="h-20 w-16 shrink-0 overflow-hidden border border-[#171a3d]/25 bg-white"
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 120" className="block h-full w-full">
        <rect x="0" y="0" width="96" height="120" fill="#fcf9fa" />
        <rect x="0" y="0" width="96" height="24" fill={INK} />
        <rect x="0" y="24" width="96" height="4" fill={accent} />
        <circle
          cx="48"
          cy="66"
          r="22"
          fill={BLUE_SOFT}
          stroke={accent}
          strokeWidth="2.5"
        />
        <text
          x="48"
          y="73"
          textAnchor="middle"
          fill={INK}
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
  const [showCount, setShowCount] = useState<10 | 20 | "all">(10);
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
      .sort((a, b) => b[metric] - a[metric]);
  }, [snapshot, typeFilter, searchQuery, metric]);

  const visibleBars = useMemo(
    () => (showCount === "all" ? filteredShows : filteredShows.slice(0, showCount)),
    [filteredShows, showCount]
  );

  const maxBarValue = useMemo(
    () => Math.max(1, ...visibleBars.map((s) => s[metric])),
    [visibleBars, metric]
  );

  const extremes = useMemo(() => {
    const source = filteredShows.length > 0 ? filteredShows : snapshot.shows;
    const byGross = [...source].sort((a, b) => b.gross - a.gross);
    const byPrice = [...source].sort((a, b) => b.avgTicket - a.avgTicket);
    const byCap = [...source].sort((a, b) => b.capacityPct - a.capacityPct);
    const bySeats = [...source].sort((a, b) => b.attendance - a.attendance);
    return {
      grossHigh: byGross[0],
      grossLow: byGross[byGross.length - 1],
      priceHigh: byPrice[0],
      priceLow: byPrice[byPrice.length - 1],
      capHigh: byCap[0],
      capLow: byCap[byCap.length - 1],
      seatsHigh: bySeats[0],
      seatsLow: bySeats[bySeats.length - 1],
    };
  }, [filteredShows, snapshot.shows]);

  const weeklyTotals = useMemo(
    () =>
      [...snapshots].reverse().map((s) => ({
        weekEnding: s.weekEnding,
        weekNumber: s.weekNumber,
        gross: s.shows.reduce((sum, r) => sum + r.gross, 0),
      })),
    [snapshots]
  );

  const maxWeeklyGross = Math.max(1, ...weeklyTotals.map((w) => w.gross));

  const activeShow =
    snapshot.shows.find((s) => s.slug === selectedSlug) ?? filteredShows[0] ?? snapshot.shows[0];
  const activePick = activeShow ? picks.picks[activeShow.slug] : undefined;

  const metricLabel: Record<MetricKey, string> = {
    gross: "Weekly Gross",
    avgTicket: "Avg. Ticket Price",
    capacityPct: "Room Fill (%)",
    attendance: "Seats Sold",
  };

  return (
    <div className="w-full max-w-none space-y-4">
      {/* Breadcrumb + Compact Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171a3d]/15 pb-2.5 text-sm">
        <div className="flex items-center gap-2 font-bold">
          <Link href="/" className="underline" style={{ color: BLUE }}>
            Home
          </Link>
          <span className="text-slate-400">/</span>
          <Link href="/projects" className="underline" style={{ color: BLUE }}>
            Data Projects
          </Link>
          <span className="text-slate-400">/</span>
          <span style={{ color: INK }}>Broadway</span>
        </div>
        <span className="text-xs font-semibold text-slate-600">
          Week ending {snapshot.weekEnding} · {filteredShows.length} shows
        </span>
      </div>

      <section
        className="border border-[#171a3d]/15 border-t-4 p-3.5"
        style={{ borderTopColor: BLUE, backgroundColor: SURFACE }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 text-sm font-bold" style={{ color: INK }}>
            <span>Bar metric</span>
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as MetricKey)}
              className="border border-[#171a3d]/25 bg-white px-2.5 py-1.5 font-semibold"
            >
              <option value="gross">Weekly Gross ($)</option>
              <option value="avgTicket">Avg. Ticket ($)</option>
              <option value="capacityPct">Room Fill (%)</option>
              <option value="attendance">Seats Sold</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm font-bold" style={{ color: INK }}>
            <span>Week</span>
            <select
              value={snapshot.weekEnding}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="border border-[#171a3d]/25 bg-white px-2.5 py-1.5 font-semibold"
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
                    borderColor: active ? BLUE : "rgba(23,26,61,0.2)",
                    backgroundColor: active ? BLUE : "#ffffff",
                    color: active ? "#ffffff" : INK,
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
            className="ml-auto w-full sm:w-56 border border-[#171a3d]/25 bg-white px-3 py-1.5 text-sm placeholder:text-slate-400"
          />
        </div>
      </section>

      {/* Big-Number High / Low Cards (Blue = Best, Maroon = Lowest) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <BigExtremeCard
          label="Weekly Gross"
          highShow={extremes.grossHigh}
          lowShow={extremes.grossLow}
          formatVal={(s) => formatMoney(s.gross)}
          onSelect={(slug) => {
            setSelectedSlug(slug);
            setShowSpotlight(true);
          }}
        />
        <BigExtremeCard
          label="Avg. Ticket"
          highShow={extremes.priceHigh}
          lowShow={extremes.priceLow}
          formatVal={(s) => formatMoney(s.avgTicket)}
          onSelect={(slug) => {
            setSelectedSlug(slug);
            setShowSpotlight(true);
          }}
        />
        <BigExtremeCard
          label="Room Fill"
          highShow={extremes.capHigh}
          lowShow={extremes.capLow}
          formatVal={(s) => `${s.capacityPct}%`}
          onSelect={(slug) => {
            setSelectedSlug(slug);
            setShowSpotlight(true);
          }}
        />
        <BigExtremeCard
          label="Seats Sold"
          highShow={extremes.seatsHigh}
          lowShow={extremes.seatsLow}
          formatVal={(s) => s.attendance.toLocaleString()}
          onSelect={(slug) => {
            setSelectedSlug(slug);
            setShowSpotlight(true);
          }}
        />
      </section>

      {/* Main Stage: Big Horizontal Bars + Optional Show Card */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <section
          className={`${showSpotlight ? "lg:col-span-9" : "lg:col-span-12"} border border-[#171a3d]/15 bg-white p-5`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#171a3d]/12 pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight" style={{ color: INK }}>
                {metricLabel[metric]} by Production
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Blue bars show performance; click any bar to open its playbill card.
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-bold">
              {([10, 20, "all"] as const).map((n) => (
                <button
                  key={String(n)}
                  type="button"
                  onClick={() => setShowCount(n)}
                  className="border px-2.5 py-1"
                  style={{
                    borderColor: showCount === n ? BLUE : "rgba(23,26,61,0.2)",
                    backgroundColor: showCount === n ? BLUE : "#fff",
                    color: showCount === n ? "#fff" : INK,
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
                  borderColor: INK,
                  backgroundColor: showSpotlight ? INK : BLUE_SOFT,
                  color: showSpotlight ? "#fff" : INK,
                }}
              >
                {showSpotlight ? "Close card" : "Show card"}
              </button>
            </div>
          </div>

          <div className="mt-3.5 space-y-2">
            {visibleBars.map((show, idx) => {
              const isSelected = activeShow?.slug === show.slug && showSpotlight;
              const ratio = Math.max(2, (show[metric] / maxBarValue) * 100);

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
                    <span className="min-w-0 truncate font-bold" style={{ color: INK }}>
                      <span className="mr-2 tabular-nums" style={{ color: BLUE }}>
                        {idx + 1}.
                      </span>
                      {show.show}
                      <span className="ml-2 font-normal text-xs text-slate-500">
                        {show.theatre}
                      </span>
                    </span>
                    <span className="shrink-0 font-black tabular-nums" style={{ color: BLUE }}>
                      {formatMetric(show, metric)}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-5 w-full overflow-hidden border"
                    style={{
                      backgroundColor: SURFACE,
                      borderColor: isSelected ? BLUE : "rgba(23,26,61,0.12)",
                    }}
                  >
                    <div
                      className="h-full transition-all duration-200 group-hover:opacity-90"
                      style={{
                        width: `${Math.min(100, ratio)}%`,
                        backgroundColor: isSelected ? INK : BLUE,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {showSpotlight && activeShow && (
          <aside
            className="lg:col-span-3 border border-[#171a3d]/15 border-t-4 bg-white p-4 space-y-3.5"
            style={{ borderTopColor: BLUE }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black" style={{ color: INK }}>
                Show Card
              </h3>
              <button
                type="button"
                onClick={() => setShowSpotlight(false)}
                className="text-xs font-bold underline"
                style={{ color: BLUE }}
              >
                Hide
              </button>
            </div>

            <div
              className="flex items-center gap-3 border border-[#171a3d]/12 p-2.5"
              style={{ backgroundColor: BLUE_SOFT }}
            >
              <PlaybillArt show={activeShow} />
              <div className="min-w-0">
                <p className="text-base font-black leading-tight" style={{ color: INK }}>
                  {activeShow.show}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {activeShow.theatre} · {activeShow.type}
                </p>
                {activePick?.reviewTag && (
                  <span
                    className="mt-1 inline-block border px-1.5 py-0.5 text-[10px] font-bold bg-white"
                    style={{ borderColor: MAROON, color: MAROON }}
                  >
                    {activePick.reviewTag}
                  </span>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div className="border border-[#171a3d]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Weekly Gross</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: INK }}>
                  {formatMoney(activeShow.gross)}
                </dd>
              </div>
              <div className="border border-[#171a3d]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Avg. Ticket</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: BLUE }}>
                  {formatMoney(activeShow.avgTicket)}
                </dd>
              </div>
              <div className="border border-[#171a3d]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Seats Sold</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: INK }}>
                  {activeShow.attendance.toLocaleString()}
                </dd>
              </div>
              <div className="border border-[#171a3d]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Room Fill</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: BLUE }}>
                  {activeShow.capacityPct}%
                </dd>
              </div>
            </dl>

            {activePick?.note && (
              <p className="text-xs leading-relaxed text-slate-700">{activePick.note}</p>
            )}
          </aside>
        )}
      </div>

      {/* Compact Bottom Row: Weekly Trend Bars + Notes */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-[#171a3d]/15 bg-white p-4">
          <h2 className="text-sm font-black uppercase tracking-wider" style={{ color: INK }}>
            Gross by Reporting Week
          </h2>
          <div className="mt-3 space-y-2">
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
                  <div className="flex justify-between text-xs font-bold" style={{ color: INK }}>
                    <span>
                      Wk #{w.weekNumber} · {w.weekEnding}
                    </span>
                    <span className="tabular-nums">{formatMoney(w.gross)}</span>
                  </div>
                  <div className="mt-1 h-3 w-full bg-[#171a3d]/10">
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: active ? BLUE : "#94a3b8",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 border border-[#171a3d]/15 bg-white p-4">
          <h2 className="text-sm font-black uppercase tracking-wider" style={{ color: INK }}>
            Weekly Notes
          </h2>
          <ul className="mt-2.5 space-y-2.5">
            {picks.blotter.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-[#171a3d]/12 pt-2 first:border-t-0 first:pt-0"
              >
                <div className="flex justify-between text-xs font-bold">
                  <span style={{ color: BLUE }}>{entry.tag}</span>
                  <span className="tabular-nums text-slate-500">{entry.date}</span>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-slate-700">{entry.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function BigExtremeCard({
  label,
  highShow,
  lowShow,
  formatVal,
  onSelect,
}: {
  label: string;
  highShow?: BroadwayShowRow;
  lowShow?: BroadwayShowRow;
  formatVal: (row: BroadwayShowRow) => string;
  onSelect: (slug: string) => void;
}) {
  return (
    <div className="border border-[#171a3d]/15 bg-white p-4 space-y-2.5">
      <p className="text-xs font-black uppercase tracking-wider text-slate-500">
        {label}
      </p>

      {highShow && (
        <button
          type="button"
          onClick={() => onSelect(highShow.slug)}
          className="block w-full border-l-4 pl-2.5 text-left hover:opacity-85"
          style={{ borderLeftColor: BLUE }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-bold uppercase" style={{ color: BLUE }}>
              Best
            </span>
            <span className="text-xl font-black tabular-nums" style={{ color: INK }}>
              {formatVal(highShow)}
            </span>
          </div>
          <p className="truncate text-xs font-semibold text-slate-700">
            {highShow.show}
          </p>
        </button>
      )}

      {lowShow && (
        <button
          type="button"
          onClick={() => onSelect(lowShow.slug)}
          className="block w-full border-l-4 pl-2.5 text-left hover:opacity-85"
          style={{ borderLeftColor: MAROON, backgroundColor: MAROON_SOFT }}
        >
          <div className="flex items-baseline justify-between gap-2 py-0.5">
            <span className="text-[10px] font-bold uppercase" style={{ color: MAROON }}>
              Lowest
            </span>
            <span className="text-sm font-black tabular-nums" style={{ color: MAROON }}>
              {formatVal(lowShow)}
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-600 pr-1 pb-0.5">
            {lowShow.show}
          </p>
        </button>
      )}
    </div>
  );
}
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { BroadwaySnapshot, BroadwayShowRow } from "@/lib/broadway";
import { getBroadwayLogo } from "@/data/broadway-logos";

interface Props {
  snapshots: BroadwaySnapshot[];
  picks: {
    blotter: { id: string; date: string; tag: string; text: string }[];
    picks: Record<string, { verdict: string; reviewTag: string; note: string }>;
  };
}

const INK = "#101b36";
const MUTED_BAR = "#94a3b8";
const MUTED_BAR_SECONDARY = "#cbd5e1";
const HIGHLIGHT = "#6e2336";
const HIGHLIGHT_SOFT = "#f8f2f4";
const SURFACE = "#f4f5f7";

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function getMonogram(title: string) {
  const cleaned = title.replace(/^(The|A|An)\s+/i, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function PlaybillArt({ show }: { show: BroadwayShowRow }) {
  const logoSrc = getBroadwayLogo(show.show);
  const [imgFailed, setImgFailed] = useState(false);

  if (logoSrc && !imgFailed) {
    return (
      <div
        className="h-20 w-16 shrink-0 overflow-hidden border border-[#101b36]/20 bg-white"
        aria-hidden="true"
      >
        <img
          src={logoSrc}
          alt=""
          onError={() => setImgFailed(true)}
          className="block h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className="h-20 w-16 shrink-0 overflow-hidden border border-[#101b36]/20 bg-white"
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 120" className="block h-full w-full">
        <rect x="0" y="0" width="96" height="120" fill="#fcf9fa" />
        <rect x="0" y="0" width="96" height="24" fill={INK} />
        <rect x="0" y="24" width="96" height="4" fill={HIGHLIGHT} />
        <circle
          cx="48"
          cy="66"
          r="22"
          fill={SURFACE}
          stroke={INK}
          strokeWidth="2"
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
          fill={HIGHLIGHT}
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
  const [searchQuery, setSearchQuery] = useState("");
  const [showCount, setShowCount] = useState<10 | 20 | "all">(10);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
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
    return snapshot.shows.filter((s) => {
      if (typeFilter !== "All" && s.type !== typeFilter) return false;
      if (
        q &&
        !s.show.toLowerCase().includes(q) &&
        !s.theatre.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [snapshot, typeFilter, searchQuery]);

  const grossRows = useMemo(() => {
    const sorted = [...filteredShows].sort((a, b) => b.gross - a.gross);
    return showCount === "all" ? sorted : sorted.slice(0, showCount);
  }, [filteredShows, showCount]);

  const ticketRows = useMemo(() => {
    const sorted = [...filteredShows].sort((a, b) => b.avgTicket - a.avgTicket);
    return showCount === "all" ? sorted : sorted.slice(0, showCount);
  }, [filteredShows, showCount]);

  const maxGross = Math.max(1, ...grossRows.map((s) => s.gross));
  const maxTicket = Math.max(1, ...ticketRows.map((s) => s.avgTicket));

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

  const highlightedSlug = hoveredSlug ?? selectedSlug;
  const activeShow =
    snapshot.shows.find((s) => s.slug === (selectedSlug ?? hoveredSlug)) ??
    filteredShows[0] ??
    snapshot.shows[0];
  const activePick = activeShow ? picks.picks[activeShow.slug] : undefined;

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

  return (
    <div className="w-full max-w-none space-y-4">
      {/* Breadcrumb + Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101b36]/15 pb-2.5 text-sm">
        <div className="flex items-center gap-2 font-bold">
          <Link href="/" className="underline" style={{ color: INK }}>
            Home
          </Link>
          <span className="text-slate-400">/</span>
          <Link href="/projects" className="underline" style={{ color: INK }}>
            Data Projects
          </Link>
          <span className="text-slate-400">/</span>
          <span className="text-slate-600">Broadway</span>
        </div>
        <span className="text-xs font-semibold text-slate-600">
          Week ending {snapshot.weekEnding} · {filteredShows.length} shows
        </span>
      </div>

      <section
        className="border border-[#101b36]/15 border-t-4 p-3.5"
        style={{ borderTopColor: INK, backgroundColor: SURFACE }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 text-sm font-bold" style={{ color: INK }}>
            <span>Week</span>
            <select
              value={snapshot.weekEnding}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="border border-[#101b36]/20 bg-white px-2.5 py-1.5 font-semibold"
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
                    borderColor: active ? INK : "rgba(16,27,54,0.18)",
                    backgroundColor: active ? INK : "#ffffff",
                    color: active ? "#ffffff" : INK,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 text-xs font-bold">
            {([10, 20, "all"] as const).map((n) => (
              <button
                key={String(n)}
                type="button"
                onClick={() => setShowCount(n)}
                className="border px-2.5 py-1.5"
                style={{
                  borderColor: showCount === n ? HIGHLIGHT : "rgba(16,27,54,0.18)",
                  backgroundColor: showCount === n ? HIGHLIGHT_SOFT : "#ffffff",
                  color: showCount === n ? HIGHLIGHT : "#475569",
                }}
              >
                {n === "all" ? "All" : `Top ${n}`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowSpotlight((v) => !v)}
            className="border px-3 py-1.5 text-xs font-bold"
            style={{
              borderColor: INK,
              backgroundColor: showSpotlight ? INK : "#ffffff",
              color: showSpotlight ? "#ffffff" : INK,
            }}
          >
            {showSpotlight ? "Hide card" : "Show card"}
          </button>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter show or theatre..."
            className="ml-auto w-full sm:w-52 border border-[#101b36]/20 bg-white px-3 py-1.5 text-sm placeholder:text-slate-400"
          />
        </div>
      </section>

      {/* Big-Number High / Low Cards */}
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

      {/* Side-by-Side Linked Bar Charts + Optional Show Card */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <div className={`${showSpotlight ? "lg:col-span-9" : "lg:col-span-12"} grid gap-5 md:grid-cols-2`}>
          <LinkedBarChart
            title="Weekly Gross"
            subtitle="Hover or click to highlight across both charts."
            rows={grossRows}
            maxValue={maxGross}
            highlightedSlug={highlightedSlug}
            selectedSlug={selectedSlug}
            accentColor={INK}
            barNeutral={MUTED_BAR}
            formatValue={(s) => formatMoney(s.gross)}
            ratio={(s) => s.gross / maxGross}
            onHover={setHoveredSlug}
            onSelect={(slug) => {
              setSelectedSlug(slug);
              setShowSpotlight(true);
            }}
          />

          <LinkedBarChart
            title="Avg. Ticket Price"
            subtitle="Same show stays linked when selected."
            rows={ticketRows}
            maxValue={maxTicket}
            highlightedSlug={highlightedSlug}
            selectedSlug={selectedSlug}
            accentColor={HIGHLIGHT}
            barNeutral={MUTED_BAR_SECONDARY}
            formatValue={(s) => formatMoney(s.avgTicket)}
            ratio={(s) => s.avgTicket / maxTicket}
            onHover={setHoveredSlug}
            onSelect={(slug) => {
              setSelectedSlug(slug);
              setShowSpotlight(true);
            }}
          />
        </div>

        {showSpotlight && activeShow && (
          <aside
            className="lg:col-span-3 border border-[#101b36]/15 border-t-4 bg-white p-4 space-y-3.5"
            style={{ borderTopColor: HIGHLIGHT }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black" style={{ color: INK }}>
                Show Card
              </h3>
              <button
                type="button"
                onClick={() => setShowSpotlight(false)}
                className="text-xs font-bold underline text-slate-600"
              >
                Hide
              </button>
            </div>

            <div
              className="flex items-center gap-3 border border-[#101b36]/12 p-2.5"
              style={{ backgroundColor: SURFACE }}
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
                    style={{ borderColor: HIGHLIGHT, color: HIGHLIGHT }}
                  >
                    {activePick.reviewTag}
                  </span>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div className="border border-[#101b36]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Weekly Gross</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: INK }}>
                  {formatMoney(activeShow.gross)}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Avg. Ticket</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: HIGHLIGHT }}>
                  {formatMoney(activeShow.avgTicket)}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Seats Sold</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: INK }}>
                  {activeShow.attendance.toLocaleString()}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-2.5" style={{ backgroundColor: SURFACE }}>
                <dt className="text-slate-500">Room Fill</dt>
                <dd className="text-sm font-black tabular-nums" style={{ color: INK }}>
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

      {/* Bottom Row: Weekly Trend Bars + Notes */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-[#101b36]/15 bg-white p-4">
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
                  <div className="mt-1 h-3 w-full bg-[#101b36]/10">
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: active ? INK : MUTED_BAR,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 border border-[#101b36]/15 bg-white p-4">
          <h2 className="text-sm font-black uppercase tracking-wider" style={{ color: INK }}>
            Weekly Notes
          </h2>
          <ul className="mt-2.5 space-y-2.5">
            {picks.blotter.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-[#101b36]/12 pt-2 first:border-t-0 first:pt-0"
              >
                <div className="flex justify-between text-xs font-bold">
                  <span style={{ color: HIGHLIGHT }}>{entry.tag}</span>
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

function LinkedBarChart({
  title,
  subtitle,
  rows,
  highlightedSlug,
  selectedSlug,
  accentColor,
  barNeutral,
  formatValue,
  ratio,
  onHover,
  onSelect,
}: {
  title: string;
  subtitle: string;
  rows: BroadwayShowRow[];
  maxValue: number;
  highlightedSlug: string | null;
  selectedSlug: string | null;
  accentColor: string;
  barNeutral: string;
  formatValue: (row: BroadwayShowRow) => string;
  ratio: (row: BroadwayShowRow) => number;
  onHover: (slug: string | null) => void;
  onSelect: (slug: string) => void;
}) {
  return (
    <section
      className="border border-[#101b36]/15 bg-white p-5"
      onMouseLeave={() => onHover(null)}
    >
      <div className="border-b border-[#101b36]/12 pb-2.5">
        <h2 className="text-lg sm:text-xl font-black tracking-tight" style={{ color: INK }}>
          {title}
        </h2>
        <p className="text-xs text-slate-600">{subtitle}</p>
      </div>

      <div className="mt-3.5 space-y-2.5">
        {rows.map((show, idx) => {
          const isHighlighted = highlightedSlug === show.slug;
          const isSelected = selectedSlug === show.slug;
          const pct = Math.max(2, Math.min(100, ratio(show) * 100));

          return (
            <button
              key={show.slug}
              type="button"
              onMouseEnter={() => onHover(show.slug)}
              onClick={() => onSelect(show.slug)}
              className="block w-full text-left"
            >
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span
                  className="min-w-0 truncate font-bold"
                  style={{ color: isHighlighted || isSelected ? accentColor : INK }}
                >
                  <span className="mr-1.5 tabular-nums text-slate-500">{idx + 1}.</span>
                  {show.show}
                </span>
                <span
                  className="shrink-0 font-black tabular-nums"
                  style={{ color: isHighlighted || isSelected ? accentColor : "#334155" }}
                >
                  {formatValue(show)}
                </span>
              </div>
              <div
                className="mt-1 h-5 w-full overflow-hidden border"
                style={{
                  backgroundColor: isHighlighted || isSelected ? HIGHLIGHT_SOFT : SURFACE,
                  borderColor: isSelected ? accentColor : "rgba(16,27,54,0.12)",
                }}
              >
                <div
                  className="h-full transition-colors duration-150"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: isHighlighted || isSelected ? accentColor : barNeutral,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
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
    <div className="border border-[#101b36]/15 bg-white p-4 space-y-2.5">
      <p className="text-xs font-black uppercase tracking-wider text-slate-500">
        {label}
      </p>

      {highShow && (
        <button
          type="button"
          onClick={() => onSelect(highShow.slug)}
          className="block w-full border-l-4 pl-2.5 text-left hover:opacity-85"
          style={{ borderLeftColor: INK }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-bold uppercase text-slate-500">Best</span>
            <span className="text-xl font-black tabular-nums" style={{ color: INK }}>
              {formatVal(highShow)}
            </span>
          </div>
          <p className="truncate text-xs font-semibold text-slate-700">{highShow.show}</p>
        </button>
      )}

      {lowShow && (
        <button
          type="button"
          onClick={() => onSelect(lowShow.slug)}
          className="block w-full border-l-4 pl-2.5 text-left hover:opacity-85"
          style={{ borderLeftColor: HIGHLIGHT, backgroundColor: HIGHLIGHT_SOFT }}
        >
          <div className="flex items-baseline justify-between gap-2 py-0.5">
            <span className="text-[10px] font-bold uppercase" style={{ color: HIGHLIGHT }}>
              Lowest
            </span>
            <span className="text-sm font-black tabular-nums" style={{ color: HIGHLIGHT }}>
              {formatVal(lowShow)}
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-600 pr-1 pb-0.5">{lowShow.show}</p>
        </button>
      )}
    </div>
  );
}
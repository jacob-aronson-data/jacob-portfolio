"use client";

import { useMemo, useState } from "react";
import type { BroadwaySnapshot, BroadwayShowRow } from "@/lib/broadway";

interface Props {
  snapshots: BroadwaySnapshot[];
  picks: {
    blotter: { id: string; date: string; tag: string; text: string }[];
    picks: Record<string, { verdict: string; reviewTag: string; note: string }>;
  };
}

const NAVY = "#101b36";
const SLATE_BLUE = "#24476e";
const MAROON = "#6e2336";
const MAROON_SOFT = "#f8f2f4";
const SURFACE_BLUE = "#f4f7fa";

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatPctDelta(current: number, previous?: number) {
  if (previous === undefined || previous === 0) return null;
  const pct = ((current - previous) / previous) * 100;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}% vs prior wk`;
}

function formatPointDelta(current: number, previous?: number, unit = "") {
  if (previous === undefined || Number.isNaN(previous)) return null;
  const diff = current - previous;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff.toFixed(1)}${unit} vs prior wk`;
}

function getMonogram(title: string) {
  const cleaned = title.replace(/^(The|A|An)\s+/i, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

export default function BroadwayDashboard({ snapshots, picks }: Props) {
  const [selectedWeek, setSelectedWeek] = useState(snapshots[0]?.weekEnding ?? "");
  const [typeFilter, setTypeFilter] = useState<"All" | "Musical" | "Play" | "Special">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [showAllRows, setShowAllRows] = useState(false);
  const [showAllScatterLabels, setShowAllScatterLabels] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hovered, setHovered] = useState<{
    show: BroadwayShowRow;
    clientX: number;
    clientY: number;
  } | null>(null);

  const snapshotIndex = useMemo(() => {
    const idx = snapshots.findIndex((s) => s.weekEnding === selectedWeek);
    return idx >= 0 ? idx : 0;
  }, [snapshots, selectedWeek]);

  const snapshot = snapshots[snapshotIndex];
  const prevSnapshot = snapshots[snapshotIndex + 1];

  const availableTypes = useMemo(() => {
    const set = new Set(snapshot.shows.map((s) => s.type));
    return ["All", ...Array.from(set)] as ("All" | "Musical" | "Play" | "Special")[];
  }, [snapshot]);

  const filteredShows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.shows.filter((s) => {
      if (typeFilter !== "All" && s.type !== typeFilter) return false;
      if (s.capacityPct < minCapacity) return false;
      if (
        q &&
        !s.show.toLowerCase().includes(q) &&
        !s.theatre.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [snapshot, typeFilter, minCapacity, searchQuery]);

  const showsForSelector = useMemo(
    () => [...snapshot.shows].sort((a, b) => b.gross - a.gross),
    [snapshot]
  );

  const defaultSlug = showsForSelector[0]?.slug ?? null;

  const activeShow =
    snapshot.shows.find((s) => s.slug === (hovered?.show.slug ?? selectedSlug)) ??
    snapshot.shows.find((s) => s.slug === defaultSlug) ??
    filteredShows[0] ??
    snapshot.shows[0];

  const activePick = activeShow ? picks.picks[activeShow.slug] : undefined;

  const prevShowMap = useMemo(() => {
    const map = new Map<string, BroadwayShowRow>();
    for (const s of prevSnapshot?.shows ?? []) {
      map.set(s.slug, s);
    }
    return map;
  }, [prevSnapshot]);

  const activePrevShow = activeShow ? prevShowMap.get(activeShow.slug) : undefined;

  const kpis = useMemo(() => {
    const totalGross = filteredShows.reduce((acc, s) => acc + s.gross, 0);
    const totalAttendance = filteredShows.reduce((acc, s) => acc + s.attendance, 0);
    const avgCapacity =
      filteredShows.length > 0
        ? filteredShows.reduce((acc, s) => acc + s.capacityPct, 0) / filteredShows.length
        : 0;
    const avgTicket = totalAttendance > 0 ? totalGross / totalAttendance : 0;

    const prevFiltered = (prevSnapshot?.shows ?? []).filter((s) => {
      if (typeFilter !== "All" && s.type !== typeFilter) return false;
      if (s.capacityPct < minCapacity) return false;
      return true;
    });

    const hasPrev = prevFiltered.length > 0;
    const prevGross = hasPrev
      ? prevFiltered.reduce((acc, s) => acc + s.gross, 0)
      : undefined;
    const prevAttendance = hasPrev
      ? prevFiltered.reduce((acc, s) => acc + s.attendance, 0)
      : undefined;
    const prevCapacity = hasPrev
      ? prevFiltered.reduce((acc, s) => acc + s.capacityPct, 0) / prevFiltered.length
      : undefined;
    const prevTicket =
      hasPrev && prevAttendance && prevAttendance > 0
        ? (prevGross ?? 0) / prevAttendance
        : undefined;

    return {
      totalGross,
      grossDelta: formatPctDelta(totalGross, prevGross),
      totalAttendance,
      attendanceDelta: formatPctDelta(totalAttendance, prevAttendance),
      avgCapacity,
      capacityDelta: formatPointDelta(avgCapacity, prevCapacity, " pts"),
      avgTicket,
      ticketDelta: formatPctDelta(avgTicket, prevTicket),
      hasPrev,
    };
  }, [filteredShows, prevSnapshot, typeFilter, minCapacity]);

  const extremes = useMemo(() => {
    const source = filteredShows.length > 0 ? filteredShows : snapshot.shows;
    const byGross = [...source].sort((a, b) => b.gross - a.gross);
    const byAtt = [...source].sort((a, b) => b.attendance - a.attendance);
    const byCap = [...source].sort((a, b) => b.capacityPct - a.capacityPct);
    const byPrice = [...source].sort((a, b) => b.avgTicket - a.avgTicket);

    return {
      grossHigh: byGross[0],
      grossLow: byGross[byGross.length - 1],
      attHigh: byAtt[0],
      attLow: byAtt[byAtt.length - 1],
      capHigh: byCap[0],
      capLow: byCap[byCap.length - 1],
      priceHigh: byPrice[0],
      priceLow: byPrice[byPrice.length - 1],
    };
  }, [filteredShows, snapshot.shows]);

  const medianTicket = useMemo(() => {
    const prices = [...snapshot.shows].map((s) => s.avgTicket).sort((a, b) => a - b);
    if (prices.length === 0) return 0;
    const mid = Math.floor(prices.length / 2);
    return prices.length % 2 === 0 ? (prices[mid - 1] + prices[mid]) / 2 : prices[mid];
  }, [snapshot]);

  const attendanceRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) =>
      sortOrder === "desc" ? b.attendance - a.attendance : a.attendance - b.attendance
    );
    return showAllRows ? list : list.slice(0, 8);
  }, [filteredShows, sortOrder, showAllRows]);

  const priceRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) =>
      sortOrder === "desc" ? b.avgTicket - a.avgTicket : a.avgTicket - b.avgTicket
    );
    return showAllRows ? list : list.slice(0, 8);
  }, [filteredShows, sortOrder, showAllRows]);

  const scatter = useMemo(() => {
    const width = 1040;
    const height = 300;
    const padL = 82;
    const padR = 36;
    const padT = 24;
    const padB = 46;

    const source = filteredShows.length > 0 ? filteredShows : snapshot.shows;
    const attendees = source.map((s) => s.attendance);
    const prices = source.map((s) => s.avgTicket);

    const minAtt = Math.min(...attendees);
    const maxAtt = Math.max(...attendees);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    const attSpan = Math.max(1, maxAtt - minAtt);
    const priceSpan = Math.max(1, maxPrice - minPrice);

    const points = source.map((show) => {
      const x =
        padL + ((show.attendance - minAtt) / attSpan) * (width - padL - padR);
      const y =
        height -
        padB -
        ((show.avgTicket - minPrice) / priceSpan) * (height - padT - padB);
      return { show, x, y };
    });

    const priority = [...points].sort((a, b) => {
      const score = (p: typeof a) => {
        if (p.show.slug === hovered?.show.slug) return 1000000000;
        if (p.show.slug === activeShow?.slug) return 500000000;
        return p.show.gross;
      };
      return score(b) - score(a);
    });

    const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const labelMap = new Map<string, { x: number; y: number; anchor: "start" | "end" }>();

    const intersects = (
      a: { x1: number; y1: number; x2: number; y2: number },
      b: { x1: number; y1: number; x2: number; y2: number }
    ) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

    const maxAutoLabels = showAllScatterLabels ? points.length : 9;
    let placedCount = 0;

    for (const p of priority) {
      const isPinned =
        p.show.slug === hovered?.show.slug || p.show.slug === activeShow?.slug;
      if (!isPinned && placedCount >= maxAutoLabels) continue;

      const text = p.show.show.length > 24 ? `${p.show.show.slice(0, 23)}…` : p.show.show;
      const estW = Math.max(50, text.length * 6.8);
      const estH = 14;

      const candidates = [
        {
          x: p.x + 11,
          y: p.y - 6,
          anchor: "start" as const,
          box: { x1: p.x + 11, y1: p.y - 6 - estH, x2: p.x + 11 + estW, y2: p.y - 2 },
        },
        {
          x: p.x - 11,
          y: p.y - 6,
          anchor: "end" as const,
          box: { x1: p.x - 11 - estW, y1: p.y - 6 - estH, x2: p.x - 11, y2: p.y - 2 },
        },
        {
          x: p.x + 11,
          y: p.y + 16,
          anchor: "start" as const,
          box: { x1: p.x + 11, y1: p.y + 3, x2: p.x + 11 + estW, y2: p.y + 18 },
        },
      ];

      const valid = candidates.find(
        (c) =>
          c.box.x1 >= padL &&
          c.box.x2 <= width - padR &&
          c.box.y1 >= padT &&
          c.box.y2 <= height - padB &&
          !placedBoxes.some((b) => intersects(c.box, b))
      );

      if (valid) {
        placedBoxes.push(valid.box);
        labelMap.set(p.show.slug, { x: valid.x, y: valid.y, anchor: valid.anchor });
        placedCount += 1;
      }
    }

    const medianY =
      height -
      padB -
      ((medianTicket - minPrice) / priceSpan) * (height - padT - padB);

    const maxGross = Math.max(1, ...source.map((s) => s.gross));

    return {
      width,
      height,
      padL,
      padR,
      padT,
      padB,
      minAtt,
      maxAtt,
      minPrice,
      maxPrice,
      medianY,
      points,
      labelMap,
      maxGross,
    };
  }, [
    filteredShows,
    snapshot.shows,
    hovered?.show.slug,
    activeShow?.slug,
    showAllScatterLabels,
    medianTicket,
  ]);

  const maxAttendanceMetric = Math.max(1, ...filteredShows.map((s) => s.attendance));
  const maxPriceMetric = Math.max(1, ...filteredShows.map((s) => s.avgTicket));

  const storyLine = useMemo(() => {
    const topGross = extremes.grossHigh;
    const topPrice = extremes.priceHigh;
    if (!topGross || !topPrice) return "";
    return `In week ending ${snapshot.weekEnding}, ${filteredShows.length} filtered productions generated ${formatMoney(kpis.totalGross)}; ${topGross.show} led gross (${formatMoney(topGross.gross)}) while ${topPrice.show} commanded the highest average ticket (${formatMoney(topPrice.avgTicket)}).`;
  }, [snapshot.weekEnding, filteredShows.length, kpis.totalGross, extremes.grossHigh, extremes.priceHigh]);

  return (
    <div className="space-y-8">
      {/* 1. CONTROLS BAR (Full Width) */}
      <section
        className="border border-[#101b36]/20 border-t-4 p-5"
        style={{ borderTopColor: NAVY, backgroundColor: SURFACE_BLUE }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101b36]/15 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: MAROON }}>
              Step 1 · Scope the Week
            </p>
            <h2 className="text-lg font-bold" style={{ color: NAVY }}>
              Controls &amp; Filters
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setTypeFilter("All");
              setSearchQuery("");
              setMinCapacity(0);
              setSortOrder("desc");
              setSelectedSlug(defaultSlug);
            }}
            className="border border-[#6e2336]/40 bg-white px-3.5 py-1.5 text-sm font-semibold"
            style={{ color: MAROON }}
          >
            Reset filters
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5 items-end text-sm">
          <div>
            <label className="block font-semibold" style={{ color: NAVY }}>
              Reporting Week
            </label>
            <select
              value={snapshot.weekEnding}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="mt-1.5 w-full border border-[#101b36]/25 bg-white px-3 py-2 font-medium text-[#101b36]"
            >
              {snapshots.map((s) => (
                <option key={s.weekEnding} value={s.weekEnding}>
                  {s.weekEnding} (Wk #{s.weekNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold" style={{ color: NAVY }}>
              Search Show or Theatre
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Hamilton, Imperial, Wicked..."
              className="mt-1.5 w-full border border-[#101b36]/25 bg-white px-3 py-2 text-[#101b36] placeholder:text-slate-400"
            />
          </div>

          <div>
            <span className="block font-semibold" style={{ color: NAVY }}>
              Production Type
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {availableTypes.map((t) => {
                const active = typeFilter === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className="border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap"
                    style={{
                      borderColor: active ? NAVY : "rgba(16, 27, 54, 0.22)",
                      backgroundColor: active ? NAVY : "#ffffff",
                      color: active ? "#ffffff" : NAVY,
                    }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="cap-slider" className="font-semibold" style={{ color: NAVY }}>
                Min. Capacity
              </label>
              <span className="font-bold tabular-nums" style={{ color: MAROON }}>
                {minCapacity}%+
              </span>
            </div>
            <input
              id="cap-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={minCapacity}
              onChange={(e) => setMinCapacity(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#6e2336]"
            />
          </div>

          <div>
            <span className="block font-semibold" style={{ color: NAVY }}>
              Ranking Order
            </span>
            <button
              type="button"
              onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
              className="mt-1.5 w-full border border-[#101b36]/25 bg-white px-3 py-2 font-semibold"
              style={{ color: NAVY }}
            >
              {sortOrder === "desc" ? "Highest first" : "Lowest first"}
            </button>
          </div>
        </div>

        <p className="mt-4 border-t border-[#101b36]/15 pt-3 text-sm text-slate-700">
          {storyLine}
        </p>
      </section>

      {/* 2. MARKET TOTALS + PoP (Full Width 4-Col) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: MAROON }}>
              Step 2 · Market Totals
            </p>
            <h2 className="text-xl font-bold" style={{ color: NAVY }}>
              Weekly KPIs &amp; Period-over-Period
            </h2>
          </div>
          <span className="text-sm text-slate-500">
            {kpis.hasPrev
              ? `PoP baseline: ${prevSnapshot?.weekEnding}`
              : "Add a prior snapshot to unlock PoP deltas"}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total Box Office Gross"
            subtitle="Sum of weekly ticket revenue"
            value={formatMoney(kpis.totalGross)}
            delta={kpis.grossDelta}
            accent={NAVY}
          />
          <KpiCard
            title="Total Paid Attendance"
            subtitle="Seats filled across active runs"
            value={kpis.totalAttendance.toLocaleString()}
            delta={kpis.attendanceDelta}
            accent={SLATE_BLUE}
          />
          <KpiCard
            title="Mean Seat Utilization"
            subtitle="Unweighted % of capacity"
            value={`${kpis.avgCapacity.toFixed(1)}%`}
            delta={kpis.capacityDelta}
            accent={MAROON}
          />
          <KpiCard
            title="Implied Avg. Ticket"
            subtitle="Gross divided by attendance"
            value={formatMoney(kpis.avgTicket)}
            delta={kpis.ticketDelta}
            accent={NAVY}
          />
        </div>
      </section>

      {/* 3. PER-SHOW HIGHS & LOWS (Full Width 4-Col) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: MAROON }}>
              Step 3 · Extremes
            </p>
            <h2 className="text-xl font-bold" style={{ color: NAVY }}>
              Per-Show Highs &amp; Lows
            </h2>
          </div>
          <span className="text-sm text-slate-500">
            Click any show to jump to its spotlight below
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ExtremeCard
            metric="Gross High / Low"
            highShow={extremes.grossHigh}
            lowShow={extremes.grossLow}
            formatVal={(s) => formatMoney(s.gross)}
            onSelect={setSelectedSlug}
          />
          <ExtremeCard
            metric="Attendance High / Low"
            highShow={extremes.attHigh}
            lowShow={extremes.attLow}
            formatVal={(s) => s.attendance.toLocaleString()}
            onSelect={setSelectedSlug}
          />
          <ExtremeCard
            metric="Capacity High / Low"
            highShow={extremes.capHigh}
            lowShow={extremes.capLow}
            formatVal={(s) => `${s.capacityPct}%`}
            onSelect={setSelectedSlug}
          />
          <ExtremeCard
            metric="Avg. Ticket High / Low"
            highShow={extremes.priceHigh}
            lowShow={extremes.priceLow}
            formatVal={(s) => formatMoney(s.avgTicket)}
            onSelect={setSelectedSlug}
          />
        </div>
      </section>

      {/* 4. PRODUCTION SPOTLIGHT (Full Width) */}
      <section className="border border-[#101b36]/20 border-l-4 bg-white p-6" style={{ borderLeftColor: MAROON }}>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#101b36]/15 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: MAROON }}>
              Step 4 · Inspect One Production
            </p>
            <h2 className="text-xl font-bold" style={{ color: NAVY }}>
              Production Spotlight
            </h2>
          </div>

          <div className="w-full sm:w-96">
            <label htmlFor="show-selector" className="block text-xs font-semibold text-slate-500">
              Choose production (defaults to top grossing)
            </label>
            <select
              id="show-selector"
              value={activeShow?.slug ?? ""}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="mt-1 w-full border border-[#101b36]/25 bg-[#fcf9fa] px-3 py-2 text-sm font-semibold text-[#101b36]"
            >
              {showsForSelector.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.show} — {formatMoney(s.gross)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeShow ? (
          <div className="mt-5 grid gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 flex items-center gap-4 border border-[#101b36]/15 p-4" style={{ backgroundColor: MAROON_SOFT }}>
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#6e2336]/35 bg-white text-xl font-black tracking-tight"
                style={{ color: MAROON }}
                aria-hidden="true"
              >
                {getMonogram(activeShow.show)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-bold leading-snug" style={{ color: NAVY }}>
                    {activeShow.show}
                  </h3>
                  {activePick?.reviewTag && (
                    <span
                      className="border px-2 py-0.5 text-xs font-semibold"
                      style={{ borderColor: MAROON, color: MAROON, backgroundColor: "#ffffff" }}
                    >
                      {activePick.reviewTag}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-slate-600">
                  {activeShow.theatre} · {activeShow.type}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:col-span-4 text-sm">
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: SURFACE_BLUE }}>
                <dt className="text-xs text-slate-500">Weekly Gross</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums" style={{ color: NAVY }}>
                  {formatMoney(activeShow.gross)}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: SURFACE_BLUE }}>
                <dt className="text-xs text-slate-500">Avg. Ticket</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums" style={{ color: NAVY }}>
                  {formatMoney(activeShow.avgTicket)}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: SURFACE_BLUE }}>
                <dt className="text-xs text-slate-500">Attendance</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums" style={{ color: NAVY }}>
                  {activeShow.attendance.toLocaleString()}
                </dd>
              </div>
              <div className="border border-[#101b36]/12 p-3" style={{ backgroundColor: MAROON_SOFT }}>
                <dt className="text-xs text-slate-500">Capacity</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums" style={{ color: MAROON }}>
                  {activeShow.capacityPct}%
                </dd>
              </div>
            </dl>

            <div className="lg:col-span-3 space-y-1.5 text-sm">
              {activePrevShow && (
                <p className="font-semibold tabular-nums" style={{ color: SLATE_BLUE }}>
                  vs. {prevSnapshot?.weekEnding}:{" "}
                  {formatPctDelta(activeShow.gross, activePrevShow.gross) ?? "flat"} gross
                </p>
              )}
              <p className="leading-relaxed text-slate-700">
                {activePick?.note ?? "Select any row or dot to compare its pricing and seat fill."}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      {/* 5. SCATTER PLOT (Full Width) */}
      <section
        className="border border-[#101b36]/20 border-t-4 bg-white p-6"
        style={{ borderTopColor: SLATE_BLUE }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: MAROON }}>
              Step 5 · Cross-Show Tradeoff
            </p>
            <h2 className="text-xl font-bold" style={{ color: NAVY }}>
              Demand vs. Pricing Power
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Bubble area = weekly gross; dashed maroon line = median ticket ({formatMoney(medianTicket)}). Hover for details; click to pin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllScatterLabels((v) => !v)}
            className="border px-3.5 py-2 text-sm font-semibold whitespace-nowrap"
            style={{
              borderColor: "rgba(16, 27, 54, 0.25)",
              backgroundColor: SURFACE_BLUE,
              color: NAVY,
            }}
          >
            {showAllScatterLabels ? "Top labels only" : "Attempt all labels"}
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${scatter.width} ${scatter.height}`}
            className="h-auto w-full min-w-[680px] select-none"
            role="img"
            aria-label="Scatter plot comparing attendance and average ticket price"
            onMouseLeave={() => setHovered(null)}
          >
            <line
              x1={scatter.padL}
              y1={scatter.medianY}
              x2={scatter.width - scatter.padR}
              y2={scatter.medianY}
              stroke={MAROON}
              strokeOpacity={0.5}
              strokeDasharray="5 4"
            />
            <line
              x1={scatter.padL}
              y1={scatter.height - scatter.padB}
              x2={scatter.width - scatter.padR}
              y2={scatter.height - scatter.padB}
              stroke={NAVY}
              strokeOpacity={0.5}
            />
            <line
              x1={scatter.padL}
              y1={scatter.padT}
              x2={scatter.padL}
              y2={scatter.height - scatter.padB}
              stroke={NAVY}
              strokeOpacity={0.5}
            />

            <text x={scatter.padL} y={scatter.height - 12} className="fill-slate-600 text-xs tabular-nums">
              {scatter.minAtt.toLocaleString()} att
            </text>
            <text
              x={(scatter.padL + scatter.width - scatter.padR) / 2}
              y={scatter.height - 12}
              textAnchor="middle"
              className="text-xs font-semibold"
              fill={NAVY}
            >
              Weekly Attendance →
            </text>
            <text
              x={scatter.width - scatter.padR}
              y={scatter.height - 12}
              textAnchor="end"
              className="fill-slate-600 text-xs tabular-nums"
            >
              {scatter.maxAtt.toLocaleString()} att
            </text>

            <text x={scatter.padL - 10} y={scatter.padT + 8} textAnchor="end" className="fill-slate-600 text-xs tabular-nums">
              {formatMoney(scatter.maxPrice)}
            </text>
            <text
              x={scatter.padL - 10}
              y={scatter.height - scatter.padB}
              textAnchor="end"
              className="fill-slate-600 text-xs tabular-nums"
            >
              {formatMoney(scatter.minPrice)}
            </text>

            {scatter.points.map(({ show, x, y }) => {
              const isSelected = show.slug === activeShow?.slug;
              const isHovered = show.slug === hovered?.show.slug;
              const radius = 4.5 + Math.sqrt(show.gross / scatter.maxGross) * 6.5;
              const label = scatter.labelMap.get(show.slug);

              return (
                <g
                  key={show.slug}
                  className="cursor-pointer"
                  onMouseEnter={(e) =>
                    setHovered({ show, clientX: e.clientX, clientY: e.clientY })
                  }
                  onMouseMove={(e) =>
                    setHovered({ show, clientX: e.clientX, clientY: e.clientY })
                  }
                  onClick={() => setSelectedSlug(show.slug)}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered || isSelected ? radius + 2 : radius}
                    fill={isHovered || isSelected ? MAROON : SURFACE_BLUE}
                    stroke={isHovered || isSelected ? NAVY : SLATE_BLUE}
                    strokeWidth={isHovered || isSelected ? 2.2 : 1.5}
                  />
                  {label && (
                    <text
                      x={label.x}
                      y={label.y}
                      textAnchor={label.anchor}
                      className="text-xs tabular-nums"
                      fill={isHovered || isSelected ? MAROON : "#1e293b"}
                      fontWeight={isHovered || isSelected ? 700 : 500}
                    >
                      {show.show.length > 24 ? `${show.show.slice(0, 23)}…` : show.show}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* 6. RANKINGS + BLOTTER (Linear Bottom Section) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: MAROON }}>
              Step 6 · Full Rankings
            </p>
            <h2 className="text-xl font-bold" style={{ color: NAVY }}>
              Attendance &amp; Ticket Price Leaders
            </h2>
          </div>
          {filteredShows.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllRows((v) => !v)}
              className="border border-[#6e2336]/40 bg-white px-3.5 py-1.5 text-sm font-semibold"
              style={{ color: MAROON }}
            >
              {showAllRows ? "Show Top 8" : `Show all ${filteredShows.length}`}
            </button>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <RankingTable
            title="Attendance Ranking"
            subtitle="Click any row to update the spotlight above."
            rows={attendanceRanked}
            selectedSlug={activeShow?.slug ?? null}
            onSelect={setSelectedSlug}
            valueText={(s) => s.attendance.toLocaleString()}
            metaText={(s) => `${s.capacityPct}% cap · ${s.theatre}`}
            barRatio={(s) => s.attendance / maxAttendanceMetric}
            barColor={SLATE_BLUE}
          />
          <RankingTable
            title="Average Ticket Price"
            subtitle="Implied weekly yield per attendee."
            rows={priceRanked}
            selectedSlug={activeShow?.slug ?? null}
            onSelect={setSelectedSlug}
            valueText={(s) => formatMoney(s.avgTicket)}
            metaText={(s) => `Gross ${formatMoney(s.gross)}`}
            barRatio={(s) => s.avgTicket / maxPriceMetric}
            barColor={MAROON}
          />
        </div>
      </section>

      <section className="border border-[#101b36]/20 bg-white p-6">
        <h2 className="text-lg font-bold" style={{ color: NAVY }}>
          Notes &amp; Blotter
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {picks.blotter.map((entry) => (
            <article
              key={entry.id}
              className="border border-[#101b36]/15 p-4"
              style={{ backgroundColor: SURFACE_BLUE }}
            >
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider" style={{ color: MAROON }}>
                  {entry.tag}
                </span>
                <span className="tabular-nums text-slate-500">{entry.date}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{entry.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Hover Tooltip */}
      {hovered && (
        <div
          className="pointer-events-none fixed z-50 w-72 border bg-white p-3.5 text-sm shadow-lg"
          style={{
            borderColor: NAVY,
            left: Math.min(window.innerWidth - 304, hovered.clientX + 16),
            top: Math.min(window.innerHeight - 150, hovered.clientY + 16),
          }}
        >
          <p className="font-bold leading-snug" style={{ color: MAROON }}>
            {hovered.show.show}
          </p>
          <p className="text-xs text-slate-500">
            {hovered.show.theatre} · {hovered.show.type}
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-[#101b36]/15 pt-2.5 text-xs tabular-nums">
            <span>Gross: {formatMoney(hovered.show.gross)}</span>
            <span>Avg: {formatMoney(hovered.show.avgTicket)}</span>
            <span>Att: {hovered.show.attendance.toLocaleString()}</span>
            <span>Cap: {hovered.show.capacityPct}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  title,
  subtitle,
  value,
  delta,
  accent,
}: {
  title: string;
  subtitle: string;
  value: string;
  delta: string | null;
  accent: string;
}) {
  return (
    <div
      className="min-w-0 border border-[#101b36]/20 border-t-4 bg-white p-5"
      style={{ borderTopColor: accent }}
    >
      <p className="text-sm font-bold" style={{ color: accent }}>
        {title}
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums" style={{ color: NAVY }}>
        {value}
      </p>
      <p className="mt-1.5 text-sm font-medium tabular-nums text-slate-700">
        {delta ?? "No prior snapshot"}
      </p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function ExtremeCard({
  metric,
  highShow,
  lowShow,
  formatVal,
  onSelect,
}: {
  metric: string;
  highShow?: BroadwayShowRow;
  lowShow?: BroadwayShowRow;
  formatVal: (row: BroadwayShowRow) => string;
  onSelect: (slug: string) => void;
}) {
  return (
    <div
      className="min-w-0 border border-[#101b36]/15 p-4 text-sm"
      style={{ backgroundColor: SURFACE_BLUE }}
    >
      <p className="font-bold" style={{ color: NAVY }}>
        {metric}
      </p>
      <div className="mt-2.5 space-y-2">
        {highShow && (
          <button
            type="button"
            onClick={() => onSelect(highShow.slug)}
            className="flex w-full items-baseline justify-between gap-3 text-left hover:underline"
          >
            <span className="min-w-0 truncate font-semibold text-[#101b36]">
              High · {highShow.show}
            </span>
            <span className="shrink-0 font-bold tabular-nums" style={{ color: MAROON }}>
              {formatVal(highShow)}
            </span>
          </button>
        )}
        {lowShow && (
          <button
            type="button"
            onClick={() => onSelect(lowShow.slug)}
            className="flex w-full items-baseline justify-between gap-3 text-left hover:underline"
          >
            <span className="min-w-0 truncate text-slate-600">Low · {lowShow.show}</span>
            <span className="shrink-0 font-semibold tabular-nums text-slate-700">
              {formatVal(lowShow)}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

function RankingTable({
  title,
  subtitle,
  rows,
  selectedSlug,
  onSelect,
  valueText,
  metaText,
  barRatio,
  barColor,
}: {
  title: string;
  subtitle: string;
  rows: BroadwayShowRow[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  valueText: (row: BroadwayShowRow) => string;
  metaText: (row: BroadwayShowRow) => string;
  barRatio: (row: BroadwayShowRow) => number;
  barColor: string;
}) {
  return (
    <section className="min-w-0 border border-[#101b36]/20 bg-white p-5">
      <h3
        className="border-l-4 pl-3 text-lg font-bold"
        style={{ borderColor: barColor, color: NAVY }}
      >
        {title}
      </h3>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>

      <div className="mt-4 divide-y divide-[#101b36]/12">
        {rows.map((row, idx) => {
          const isSelected = row.slug === selectedSlug;
          return (
            <button
              key={row.slug}
              type="button"
              onClick={() => onSelect(row.slug)}
              className="block w-full py-3 text-left transition"
              style={{
                backgroundColor: isSelected ? MAROON_SOFT : "transparent",
                marginLeft: isSelected ? "-0.5rem" : undefined,
                marginRight: isSelected ? "-0.5rem" : undefined,
                paddingLeft: isSelected ? "0.5rem" : undefined,
                paddingRight: isSelected ? "0.5rem" : undefined,
              }}
            >
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-semibold" style={{ color: NAVY }}>
                  <span className="mr-2 font-bold tabular-nums" style={{ color: MAROON }}>
                    {idx + 1}.
                  </span>
                  {row.show}
                </span>
                <span className="shrink-0 font-bold tabular-nums" style={{ color: NAVY }}>
                  {valueText(row)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-slate-500">
                <span className="min-w-0 truncate">{metaText(row)}</span>
                <span className="h-2 w-20 shrink-0 bg-[#101b36]/10">
                  <span
                    className="block h-full"
                    style={{
                      width: `${Math.max(4, Math.min(100, barRatio(row) * 100))}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
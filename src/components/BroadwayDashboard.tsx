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

export default function BroadwayDashboard({ snapshots, picks }: Props) {
  const [selectedWeek, setSelectedWeek] = useState(snapshots[0]?.weekEnding ?? "");
  const [typeFilter, setTypeFilter] = useState<"All" | "Musical" | "Play" | "Special">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [showAllRows, setShowAllRows] = useState(false);
  const [showAllScatterLabels, setShowAllScatterLabels] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    snapshots[0]?.shows[0]?.slug ?? null
  );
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
      if (q && !s.show.toLowerCase().includes(q) && !s.theatre.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [snapshot, typeFilter, minCapacity, searchQuery]);

  const attendanceRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) =>
      sortOrder === "desc" ? b.attendance - a.attendance : a.attendance - b.attendance
    );
    return showAllRows ? list : list.slice(0, 10);
  }, [filteredShows, sortOrder, showAllRows]);

  const priceRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) =>
      sortOrder === "desc" ? b.avgTicket - a.avgTicket : a.avgTicket - b.avgTicket
    );
    return showAllRows ? list : list.slice(0, 10);
  }, [filteredShows, sortOrder, showAllRows]);

  const activeShow =
    snapshot.shows.find((s) => s.slug === (hovered?.show.slug ?? selectedSlug)) ??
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

  // Filtered KPI totals + PoP comparisons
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

  // Left-column breakdown by production type
  const typeBreakdown = useMemo(() => {
    const groups = new Map<string, { count: number; gross: number; attendance: number }>();
    for (const s of snapshot.shows) {
      const cur = groups.get(s.type) ?? { count: 0, gross: 0, attendance: 0 };
      cur.count += 1;
      cur.gross += s.gross;
      cur.attendance += s.attendance;
      groups.set(s.type, cur);
    }
    const totalGross = Math.max(1, snapshot.summary.totalGross);
    return Array.from(groups.entries())
      .map(([type, stats]) => ({
        type,
        ...stats,
        grossShare: (stats.gross / totalGross) * 100,
      }))
      .sort((a, b) => b.gross - a.gross);
  }, [snapshot]);

  // Scatter geometry + collision-aware label placement
  const scatter = useMemo(() => {
    const width = 680;
    const height = 310;
    const padL = 62;
    const padR = 24;
    const padT = 22;
    const padB = 42;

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

    // Priority order for labels: hovered -> selected -> top grossers -> remaining
    const priority = [...points].sort((a, b) => {
      const score = (p: typeof a) => {
        if (p.show.slug === hovered?.show.slug) return 1000000000;
        if (p.show.slug === selectedSlug) return 500000000;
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

    const maxAutoLabels = showAllScatterLabels ? points.length : 8;
    let placedCount = 0;

    for (const p of priority) {
      const isPinned =
        p.show.slug === hovered?.show.slug || p.show.slug === selectedSlug;
      if (!isPinned && placedCount >= maxAutoLabels) continue;

      const text = p.show.show.length > 20 ? `${p.show.show.slice(0, 19)}…` : p.show.show;
      const estW = Math.max(36, text.length * 5.6);
      const estH = 12;

      const candidates: { x: number; y: number; anchor: "start" | "end"; box: { x1: number; y1: number; x2: number; y2: number } }[] = [
        {
          x: p.x + 8,
          y: p.y - 6,
          anchor: "start",
          box: { x1: p.x + 8, y1: p.y - 6 - estH, x2: p.x + 8 + estW, y2: p.y - 2 },
        },
        {
          x: p.x - 8,
          y: p.y - 6,
          anchor: "end",
          box: { x1: p.x - 8 - estW, y1: p.y - 6 - estH, x2: p.x - 8, y2: p.y - 2 },
        },
        {
          x: p.x + 8,
          y: p.y + 14,
          anchor: "start",
          box: { x1: p.x + 8, y1: p.y + 2, x2: p.x + 8 + estW, y2: p.y + 16 },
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
      points,
      labelMap,
      maxGross,
    };
  }, [filteredShows, snapshot.shows, hovered?.show.slug, selectedSlug, showAllScatterLabels]);

  const maxAttendanceMetric = Math.max(1, ...filteredShows.map((s) => s.attendance));
  const maxPriceMetric = Math.max(1, ...filteredShows.map((s) => s.avgTicket));

  return (
    <div className="relative grid gap-6 lg:grid-cols-12">
      {/* FULL LEFT COLUMN: Controls, Filters, Breakdown, Briefing, Selection */}
      <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
        <section className="border border-neutral-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-600 dark:text-neutral-400">
              Controls &amp; Filters
            </h2>
            <button
              type="button"
              onClick={() => {
                setTypeFilter("All");
                setSearchQuery("");
                setMinCapacity(0);
                setSortOrder("desc");
              }}
              className="text-[11px] underline underline-offset-2 text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              Reset
            </button>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
            Scope KPIs, scatter plot, and rankings by week, production type, or capacity floor.
          </p>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                Reporting Week (PoP compares to prior snapshot)
              </label>
              <select
                value={snapshot.weekEnding}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="mt-1 w-full border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              >
                {snapshots.map((s) => (
                  <option key={s.weekEnding} value={s.weekEnding}>
                    Week ending {s.weekEnding} (Wk #{s.weekNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                Search Show or Theatre
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Hamilton, Imperial..."
                className="mt-1 w-full border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 placeholder:text-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              />
            </div>

            <div>
              <span className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                Production Type
              </span>
              <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2">
                {availableTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`border px-2 py-1 text-xs transition ${
                      typeFilter === t
                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950"
                        : "border-neutral-300 text-neutral-700 hover:border-neutral-500 dark:border-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px]">
                <label htmlFor="cap-slider" className="font-medium text-neutral-700 dark:text-neutral-300">
                  Minimum Capacity
                </label>
                <span className="tabular-nums text-neutral-600 dark:text-neutral-400">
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
                className="mt-1 w-full accent-neutral-900 dark:accent-neutral-100"
              />
            </div>

            <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-xs dark:border-neutral-800">
              <span className="text-neutral-600 dark:text-neutral-400">Ranking direction</span>
              <button
                type="button"
                onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
                className="border border-neutral-300 px-2.5 py-1 text-[11px] font-medium dark:border-neutral-700"
              >
                {sortOrder === "desc" ? "Highest first" : "Lowest first"}
              </button>
            </div>
          </div>
        </section>

        {/* Gross Share by Production Type */}
        <section className="border border-neutral-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-600 dark:text-neutral-400">
            Gross Share by Type
          </h2>
          <p className="mt-1 text-[11px] text-neutral-500">
            Unfiltered weekly mix across {snapshot.shows.length} active productions.
          </p>
          <div className="mt-3 space-y-2.5">
            {typeBreakdown.map((g) => (
              <div key={g.type} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {g.type}{" "}
                    <span className="font-normal text-neutral-500">({g.count})</span>
                  </span>
                  <span className="tabular-nums text-neutral-700 dark:text-neutral-300">
                    {formatMoney(g.gross)} · {g.grossShare.toFixed(0)}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className="h-full bg-neutral-900 dark:bg-neutral-200"
                    style={{ width: `${Math.min(100, g.grossShare)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Selected Show Inspector */}
        <section className="border border-neutral-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-600 dark:text-neutral-400">
              Selected Production
            </h2>
            {activePick?.reviewTag && (
              <span className="border border-neutral-400 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-neutral-700 dark:border-neutral-600 dark:text-neutral-300">
                {activePick.reviewTag}
              </span>
            )}
          </div>
          {activeShow ? (
            <div className="mt-3 space-y-2">
              <div>
                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
                  {activeShow.show}
                </h3>
                <p className="text-[11px] text-neutral-500">
                  {activeShow.theatre} · {activeShow.type}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-2 border-y border-neutral-200 py-2.5 text-xs dark:border-neutral-800">
                <div>
                  <dt className="text-[10px] uppercase text-neutral-500">Weekly Gross</dt>
                  <dd className="font-medium tabular-nums">{formatMoney(activeShow.gross)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase text-neutral-500">Avg. Ticket</dt>
                  <dd className="font-medium tabular-nums">{formatMoney(activeShow.avgTicket)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase text-neutral-500">Attendance</dt>
                  <dd className="font-medium tabular-nums">
                    {activeShow.attendance.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase text-neutral-500">Capacity</dt>
                  <dd className="font-medium tabular-nums">{activeShow.capacityPct}%</dd>
                </div>
              </dl>
              {activePrevShow && (
                <p className="text-[11px] tabular-nums text-neutral-600 dark:text-neutral-400">
                  vs. {prevSnapshot?.weekEnding}:{" "}
                  {formatPctDelta(activeShow.gross, activePrevShow.gross) ?? "flat"} gross,{" "}
                  {formatPctDelta(activeShow.avgTicket, activePrevShow.avgTicket) ?? "flat"} price
                </p>
              )}
              {activePick?.note && (
                <p className="text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {activePick.note}
                </p>
              )}
            </div>
          ) : null}
        </section>

        {/* Editorial Blotter */}
        <section className="border border-neutral-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-600 dark:text-neutral-400">
            Notes &amp; Blotter
          </h2>
          <p className="mt-1 text-[11px] text-neutral-500">
            Logged in <code className="text-[10px]">broadway-picks.json</code>.
          </p>
          <ul className="mt-3 space-y-3">
            {picks.blotter.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-neutral-200 pt-2.5 first:border-t-0 first:pt-0 dark:border-neutral-800"
              >
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-neutral-500">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                    {entry.tag}
                  </span>
                  <span className="tabular-nums">{entry.date}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {entry.text}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      {/* RIGHT WORKSPACE: KPIs, Scatter, Rankings */}
      <div className="min-w-0 space-y-6 lg:col-span-8">
        {/* 4 Informative KPI Cards with PoP */}
        <section aria-label="Key performance indicators">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
              Showing <strong className="font-semibold text-neutral-950 dark:text-white">{filteredShows.length}</strong>{" "}
              of {snapshot.shows.length} productions for week ending{" "}
              <strong className="font-semibold text-neutral-950 dark:text-white">{snapshot.weekEnding}</strong>.
            </p>
            <span className="text-[11px] text-neutral-500">
              {kpis.hasPrev
                ? `PoP baseline: ${prevSnapshot?.weekEnding}`
                : "PoP baseline: add a second weekly JSON snapshot to unlock WoW deltas"}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Total Box Office Gross"
              subtitle="Sum of weekly ticket revenue"
              value={formatMoney(kpis.totalGross)}
              delta={kpis.grossDelta}
            />
            <KpiCard
              title="Total Paid Attendance"
              subtitle="Seats filled across active runs"
              value={kpis.totalAttendance.toLocaleString()}
              delta={kpis.attendanceDelta}
            />
            <KpiCard
              title="Mean Seat Utilization"
              subtitle="Unweighted % of theatre capacity"
              value={`${kpis.avgCapacity.toFixed(1)}%`}
              delta={kpis.capacityDelta}
            />
            <KpiCard
              title="Implied Avg. Ticket"
              subtitle="Gross divided by attendance"
              value={formatMoney(kpis.avgTicket)}
              delta={kpis.ticketDelta}
            />
          </div>
        </section>

        {/* Scatter Plot: Monochrome, Collision-Aware Labels + Tooltip */}
        <section className="border border-neutral-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                Demand vs. Pricing Power (Attendance × Avg. Ticket)
              </h2>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                Circle area scales with weekly gross. Hover for full metrics; click to pin in the left inspector.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllScatterLabels((v) => !v)}
              className="border border-neutral-300 px-2.5 py-1 text-[11px] text-neutral-700 hover:border-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
            >
              {showAllScatterLabels ? "Top non-overlapping labels" : "Attempt all labels"}
            </button>
          </div>

          <div className="mt-3 overflow-x-auto">
            <svg
              viewBox={`0 0 ${scatter.width} ${scatter.height}`}
              className="h-auto w-full min-w-[520px] select-none"
              role="img"
              aria-label="Scatter plot comparing attendance and average ticket price"
              onMouseLeave={() => setHovered(null)}
            >
              {/* Grid & Axes */}
              <line
                x1={scatter.padL}
                y1={scatter.height - scatter.padB}
                x2={scatter.width - scatter.padR}
                y2={scatter.height - scatter.padB}
                stroke="currentColor"
                className="text-neutral-400 dark:text-neutral-600"
              />
              <line
                x1={scatter.padL}
                y1={scatter.padT}
                x2={scatter.padL}
                y2={scatter.height - scatter.padB}
                stroke="currentColor"
                className="text-neutral-400 dark:text-neutral-600"
              />

              {/* Axis Labels */}
              <text
                x={scatter.padL}
                y={scatter.height - 12}
                className="fill-neutral-500 text-[10px] tabular-nums"
              >
                {scatter.minAtt.toLocaleString()} att
              </text>
              <text
                x={(scatter.padL + scatter.width - scatter.padR) / 2}
                y={scatter.height - 12}
                textAnchor="middle"
                className="fill-neutral-600 text-[10px] font-medium dark:fill-neutral-400"
              >
                Weekly Attendance →
              </text>
              <text
                x={scatter.width - scatter.padR}
                y={scatter.height - 12}
                textAnchor="end"
                className="fill-neutral-500 text-[10px] tabular-nums"
              >
                {scatter.maxAtt.toLocaleString()} att
              </text>

              <text
                x={scatter.padL - 8}
                y={scatter.padT + 6}
                textAnchor="end"
                className="fill-neutral-500 text-[10px] tabular-nums"
              >
                {formatMoney(scatter.maxPrice)}
              </text>
              <text
                x={scatter.padL - 8}
                y={scatter.height - scatter.padB}
                textAnchor="end"
                className="fill-neutral-500 text-[10px] tabular-nums"
              >
                {formatMoney(scatter.minPrice)}
              </text>

              {/* Points (Monochrome ink hierarchy) */}
              {scatter.points.map(({ show, x, y }) => {
                const isSelected = show.slug === selectedSlug;
                const isHovered = show.slug === hovered?.show.slug;
                const radius = 3.5 + Math.sqrt(show.gross / scatter.maxGross) * 5.5;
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
                      r={isHovered || isSelected ? radius + 1.5 : radius}
                      fill={
                        isHovered || isSelected
                          ? "currentColor"
                          : "transparent"
                      }
                      stroke="currentColor"
                      strokeWidth={isHovered || isSelected ? 2 : 1.25}
                      fillOpacity={isHovered || isSelected ? 0.92 : 0}
                      className={
                        isHovered || isSelected
                          ? "text-neutral-950 dark:text-white"
                          : "text-neutral-700/80 dark:text-neutral-300/80"
                      }
                    />
                    {label && (
                      <text
                        x={label.x}
                        y={label.y}
                        textAnchor={label.anchor}
                        className={`text-[9.5px] tabular-nums ${
                          isHovered || isSelected
                            ? "fill-neutral-950 font-semibold dark:fill-white"
                            : "fill-neutral-600 dark:fill-neutral-400"
                        }`}
                      >
                        {show.show.length > 20 ? `${show.show.slice(0, 19)}…` : show.show}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Rankings: Attendance & Pricing */}
        <div className="grid gap-6 md:grid-cols-2">
          <RankingTable
            title="Attendance Ranking"
            subtitle="Click any row to inspect in the left column."
            rows={attendanceRanked}
            selectedSlug={activeShow?.slug ?? null}
            onSelect={setSelectedSlug}
            valueText={(s) => s.attendance.toLocaleString()}
            metaText={(s) => `${s.capacityPct}% cap · ${s.theatre}`}
            barRatio={(s) => s.attendance / maxAttendanceMetric}
          />
          <RankingTable
            title="Average Ticket Price Ranking"
            subtitle="Implied weekly yield per attendee."
            rows={priceRanked}
            selectedSlug={activeShow?.slug ?? null}
            onSelect={setSelectedSlug}
            valueText={(s) => formatMoney(s.avgTicket)}
            metaText={(s) => `Gross ${formatMoney(s.gross)}`}
            barRatio={(s) => s.avgTicket / maxPriceMetric}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
          <span>
            {showAllRows
              ? `Showing all ${filteredShows.length} matching productions.`
              : `Showing top ${Math.min(10, filteredShows.length)} of ${filteredShows.length} matching productions.`}
          </span>
          {filteredShows.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllRows((v) => !v)}
              className="font-medium text-neutral-900 underline underline-offset-2 dark:text-neutral-100"
            >
              {showAllRows ? "Collapse to Top 10" : `Expand all ${filteredShows.length} rows`}
            </button>
          )}
        </div>
      </div>

      {/* Floating Tooltip for Hover Overflow / Exact Readout */}
      {hovered && (
        <div
          className="pointer-events-none fixed z-50 w-60 border border-neutral-900 bg-white p-2.5 text-xs shadow-sm dark:border-neutral-100 dark:bg-neutral-950"
          style={{
            left: Math.min(window.innerWidth - 264, hovered.clientX + 14),
            top: Math.min(window.innerHeight - 130, hovered.clientY + 14),
          }}
        >
          <p className="font-semibold text-neutral-950 dark:text-white">
            {hovered.show.show}
          </p>
          <p className="text-[11px] text-neutral-500">
            {hovered.show.theatre} · {hovered.show.type}
          </p>
          <div className="mt-1.5 grid grid-cols-2 gap-1 border-t border-neutral-200 pt-1.5 tabular-nums dark:border-neutral-800">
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
}: {
  title: string;
  subtitle: string;
  value: string;
  delta: string | null;
}) {
  return (
    <div className="border border-neutral-300 bg-white p-3.5 dark:border-neutral-700 dark:bg-neutral-950">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-700 dark:text-neutral-300">
        {title}
      </p>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-[11px] tabular-nums text-neutral-600 dark:text-neutral-400">
        {delta ?? "No prior snapshot"}
      </p>
      <p className="mt-1 text-[10px] text-neutral-500">{subtitle}</p>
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
}: {
  title: string;
  subtitle: string;
  rows: BroadwayShowRow[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  valueText: (row: BroadwayShowRow) => string;
  metaText: (row: BroadwayShowRow) => string;
  barRatio: (row: BroadwayShowRow) => number;
}) {
  return (
    <section className="min-w-0 border border-neutral-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-800 dark:text-neutral-200">
        {title}
      </h2>
      <p className="mt-0.5 text-[11px] text-neutral-500">{subtitle}</p>

      <div className="mt-3 divide-y divide-neutral-200 dark:divide-neutral-800">
        {rows.map((row, idx) => {
          const isSelected = row.slug === selectedSlug;
          return (
            <button
              key={row.slug}
              type="button"
              onClick={() => onSelect(row.slug)}
              className={`block w-full py-2 text-left transition ${
                isSelected
                  ? "bg-neutral-100 px-2 -mx-2 dark:bg-neutral-900"
                  : "hover:bg-neutral-50 dark:hover:bg-neutral-900/50"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-xs font-medium text-neutral-950 dark:text-white">
                  <span className="mr-1.5 tabular-nums text-neutral-500">{idx + 1}.</span>
                  {row.show}
                </span>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                  {valueText(row)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-3 text-[10px] text-neutral-500">
                <span className="truncate">{metaText(row)}</span>
                <span className="h-1 w-14 shrink-0 bg-neutral-200 dark:bg-neutral-800">
                  <span
                    className="block h-full bg-neutral-800 dark:bg-neutral-300"
                    style={{ width: `${Math.max(4, Math.min(100, barRatio(row) * 100))}%` }}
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
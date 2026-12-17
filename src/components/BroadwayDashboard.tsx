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

  const marketStats = useMemo(() => {
    const sortedGross = [...snapshot.shows].sort((a, b) => b.gross - a.gross);
    const top5Gross = sortedGross.slice(0, 5).reduce((sum, s) => sum + s.gross, 0);
    const top5Share =
      snapshot.summary.totalGross > 0
        ? (top5Gross / snapshot.summary.totalGross) * 100
        : 0;
    const soldOutCount = snapshot.shows.filter((s) => s.capacityPct >= 98).length;
    const premiumCount = snapshot.shows.filter((s) => s.avgTicket >= 175).length;
    const medianTicket = (() => {
      const prices = [...snapshot.shows].map((s) => s.avgTicket).sort((a, b) => a - b);
      if (prices.length === 0) return 0;
      const mid = Math.floor(prices.length / 2);
      return prices.length % 2 === 0 ? (prices[mid - 1] + prices[mid]) / 2 : prices[mid];
    })();

    return { top5Share, soldOutCount, premiumCount, medianTicket };
  }, [snapshot]);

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

  const scatter = useMemo(() => {
    const width = 680;
    const height = 320;
    const padL = 64;
    const padR = 26;
    const padT = 24;
    const padB = 44;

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
      const estW = Math.max(36, text.length * 5.7);
      const estH = 12;

      const candidates = [
        {
          x: p.x + 8,
          y: p.y - 6,
          anchor: "start" as const,
          box: { x1: p.x + 8, y1: p.y - 6 - estH, x2: p.x + 8 + estW, y2: p.y - 2 },
        },
        {
          x: p.x - 8,
          y: p.y - 6,
          anchor: "end" as const,
          box: { x1: p.x - 8 - estW, y1: p.y - 6 - estH, x2: p.x - 8, y2: p.y - 2 },
        },
        {
          x: p.x + 8,
          y: p.y + 14,
          anchor: "start" as const,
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

    const medianY =
      height -
      padB -
      ((marketStats.medianTicket - minPrice) / priceSpan) * (height - padT - padB);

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
  }, [filteredShows, snapshot.shows, hovered?.show.slug, selectedSlug, showAllScatterLabels, marketStats.medianTicket]);

  const maxAttendanceMetric = Math.max(1, ...filteredShows.map((s) => s.attendance));
  const maxPriceMetric = Math.max(1, ...filteredShows.map((s) => s.avgTicket));

  return (
    <div className="relative grid gap-6 lg:grid-cols-12">
      {/* FULL MAROON-TRIMMED LEFT RAIL */}
      <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
        <section className="border border-[#6b1d2f]/35 border-t-4 border-t-[#6b1d2f] bg-[#fcf9f9] p-4 dark:border-[#9e354d]/40 dark:border-t-[#b8435d] dark:bg-neutral-950">
          <div className="flex items-center justify-between border-b border-[#6b1d2f]/15 pb-2">
            <h2 className="text-sm font-bold tracking-tight text-[#541423] dark:text-[#f3c6d0]">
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
              className="text-xs font-medium text-[#6b1d2f] underline underline-offset-2 hover:text-[#3d0d18] dark:text-[#e6a4b3]"
            >
              Reset all
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            Slice KPIs, scatter plot, and rankings by reporting week, genre, or seat-utilization floor.
          </p>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Reporting Week
              </label>
              <select
                value={snapshot.weekEnding}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="mt-1 w-full border border-[#6b1d2f]/30 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-900 focus:border-[#6b1d2f] focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              >
                {snapshots.map((s) => (
                  <option key={s.weekEnding} value={s.weekEnding}>
                    Week ending {s.weekEnding} (Wk #{s.weekNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Search Show or Theatre
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Hamilton, Imperial, Wicked..."
                className="mt-1 w-full border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-[#6b1d2f] focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Production Type
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {availableTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`border px-2.5 py-1.5 text-xs font-medium transition ${
                      typeFilter === t
                        ? "border-[#6b1d2f] bg-[#6b1d2f] text-white"
                        : "border-neutral-300 bg-white text-neutral-700 hover:border-[#6b1d2f]/60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="cap-slider" className="font-semibold text-neutral-800 dark:text-neutral-200">
                  Minimum Capacity
                </label>
                <span className="font-semibold tabular-nums text-[#6b1d2f] dark:text-[#e6a4b3]">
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
                className="mt-1.5 w-full accent-[#6b1d2f]"
              />
            </div>

            <div className="flex items-center justify-between border-t border-[#6b1d2f]/15 pt-3 text-xs">
              <span className="text-neutral-600 dark:text-neutral-400">Sort rankings</span>
              <button
                type="button"
                onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
                className="border border-[#6b1d2f]/40 bg-white px-2.5 py-1 text-xs font-medium text-[#541423] hover:bg-[#6b1d2f]/5 dark:bg-neutral-900 dark:text-[#f3c6d0]"
              >
                {sortOrder === "desc" ? "Highest first" : "Lowest first"}
              </button>
            </div>
          </div>
        </section>

        {/* Market Concentration & Breadth */}
        <section className="border border-[#6b1d2f]/25 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="border-l-2 border-[#6b1d2f] pl-2.5 text-sm font-bold text-neutral-950 dark:text-white">
            Market Breadth &amp; Concentration
          </h2>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="border border-neutral-200 bg-[#fcf9f9] p-2 dark:border-neutral-800 dark:bg-neutral-900/50">
              <dt className="text-[10px] font-medium text-neutral-500">Top 5 Share</dt>
              <dd className="mt-0.5 text-sm font-bold tabular-nums text-[#6b1d2f] dark:text-[#e6a4b3]">
                {marketStats.top5Share.toFixed(0)}%
              </dd>
            </div>
            <div className="border border-neutral-200 bg-[#fcf9f9] p-2 dark:border-neutral-800 dark:bg-neutral-900/50">
              <dt className="text-[10px] font-medium text-neutral-500">98%+ Cap</dt>
              <dd className="mt-0.5 text-sm font-bold tabular-nums text-neutral-900 dark:text-white">
                {marketStats.soldOutCount}
              </dd>
            </div>
            <div className="border border-neutral-200 bg-[#fcf9f9] p-2 dark:border-neutral-800 dark:bg-neutral-900/50">
              <dt className="text-[10px] font-medium text-neutral-500">Median Tix</dt>
              <dd className="mt-0.5 text-sm font-bold tabular-nums text-neutral-900 dark:text-white">
                {formatMoney(marketStats.medianTicket)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 space-y-2.5 border-t border-neutral-200 pt-3 dark:border-neutral-800">
            <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
              Gross Mix by Production Type
            </p>
            {typeBreakdown.map((g) => (
              <div key={g.type} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {g.type} <span className="text-neutral-500">({g.count})</span>
                  </span>
                  <span className="tabular-nums text-neutral-700 dark:text-neutral-300">
                    {formatMoney(g.gross)} · {g.grossShare.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-[#6b1d2f]/10 dark:bg-neutral-800">
                  <div
                    className="h-full bg-[#6b1d2f] dark:bg-[#b8435d]"
                    style={{ width: `${Math.min(100, g.grossShare)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Selected Show Inspector */}
        <section className="border border-[#6b1d2f]/25 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-center justify-between gap-2">
            <h2 className="border-l-2 border-[#6b1d2f] pl-2.5 text-sm font-bold text-neutral-950 dark:text-white">
              Selected Production
            </h2>
            {activePick?.reviewTag && (
              <span className="border border-[#6b1d2f]/40 bg-[#fcf9f9] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6b1d2f] dark:text-[#e6a4b3]">
                {activePick.reviewTag}
              </span>
            )}
          </div>
          {activeShow ? (
            <div className="mt-3 space-y-2.5">
              <div>
                <h3 className="text-base font-bold text-neutral-950 dark:text-white">
                  {activeShow.show}
                </h3>
                <p className="text-xs text-neutral-500">
                  {activeShow.theatre} · {activeShow.type}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-2 border-y border-neutral-200 py-2.5 text-xs dark:border-neutral-800">
                <div>
                  <dt className="text-[10px] font-medium text-neutral-500">Weekly Gross</dt>
                  <dd className="font-semibold tabular-nums">{formatMoney(activeShow.gross)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium text-neutral-500">Avg. Ticket</dt>
                  <dd className="font-semibold tabular-nums">{formatMoney(activeShow.avgTicket)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium text-neutral-500">Attendance</dt>
                  <dd className="font-semibold tabular-nums">
                    {activeShow.attendance.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-medium text-neutral-500">Capacity</dt>
                  <dd className="font-semibold tabular-nums">{activeShow.capacityPct}%</dd>
                </div>
              </dl>
              {activePrevShow && (
                <p className="text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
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
        <section className="border border-[#6b1d2f]/25 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
          <h2 className="border-l-2 border-[#6b1d2f] pl-2.5 text-sm font-bold text-neutral-950 dark:text-white">
            Notes &amp; Blotter
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Source: <code className="text-[11px] text-[#6b1d2f] dark:text-[#e6a4b3]">broadway-picks.json</code>
          </p>
          <ul className="mt-3 space-y-3">
            {picks.blotter.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-neutral-200 pt-2.5 first:border-t-0 first:pt-0 dark:border-neutral-800"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#6b1d2f] dark:text-[#e6a4b3]">
                    {entry.tag}
                  </span>
                  <span className="tabular-nums text-neutral-500">{entry.date}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {entry.text}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      {/* RIGHT WORKSPACE */}
      <div className="min-w-0 space-y-6 lg:col-span-8">
        {/* KPI Strip with PoP */}
        <section aria-label="Key performance indicators">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#6b1d2f]/25 pb-2">
            <p className="text-xs text-neutral-700 dark:text-neutral-300">
              Showing <strong className="font-bold text-[#541423] dark:text-[#f3c6d0]">{filteredShows.length}</strong>{" "}
              of {snapshot.shows.length} productions for week ending{" "}
              <strong className="font-bold text-neutral-950 dark:text-white">{snapshot.weekEnding}</strong>.
            </p>
            <span className="text-xs text-neutral-500">
              {kpis.hasPrev
                ? `PoP baseline: ${prevSnapshot?.weekEnding}`
                : "PoP baseline: add prior weekly snapshot for WoW deltas"}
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

        {/* Scatter Plot */}
        <section className="border border-[#6b1d2f]/25 border-t-2 border-t-[#6b1d2f] bg-white p-4 dark:border-neutral-800 dark:border-t-[#b8435d] dark:bg-neutral-950">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-neutral-950 dark:text-white">
                Demand vs. Pricing Power (Attendance × Avg. Ticket)
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                Bubble area reflects weekly gross; dashed line marks median ticket price ({formatMoney(marketStats.medianTicket)}). Hover for details; click to pin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllScatterLabels((v) => !v)}
              className="border border-[#6b1d2f]/40 bg-[#fcf9f9] px-3 py-1 text-xs font-medium text-[#541423] hover:bg-[#6b1d2f]/10 dark:bg-neutral-900 dark:text-[#f3c6d0]"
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
              {/* Median price reference */}
              <line
                x1={scatter.padL}
                y1={scatter.medianY}
                x2={scatter.width - scatter.padR}
                y2={scatter.medianY}
                stroke="#6b1d2f"
                strokeOpacity={0.35}
                strokeDasharray="4 4"
              />

              {/* Axes */}
              <line
                x1={scatter.padL}
                y1={scatter.height - scatter.padB}
                x2={scatter.width - scatter.padR}
                y2={scatter.height - scatter.padB}
                stroke="#6b1d2f"
                strokeOpacity={0.55}
              />
              <line
                x1={scatter.padL}
                y1={scatter.padT}
                x2={scatter.padL}
                y2={scatter.height - scatter.padB}
                stroke="#6b1d2f"
                strokeOpacity={0.55}
              />

              {/* Axis Labels */}
              <text x={scatter.padL} y={scatter.height - 12} className="fill-neutral-500 text-[10px] tabular-nums">
                {scatter.minAtt.toLocaleString()} att
              </text>
              <text
                x={(scatter.padL + scatter.width - scatter.padR) / 2}
                y={scatter.height - 12}
                textAnchor="middle"
                className="fill-[#6b1d2f] text-[10px] font-semibold dark:fill-[#e6a4b3]"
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

              <text x={scatter.padL - 8} y={scatter.padT + 6} textAnchor="end" className="fill-neutral-500 text-[10px] tabular-nums">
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

              {/* Points */}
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
                      fill={isHovered || isSelected ? "#6b1d2f" : "#fcf9f9"}
                      stroke={isHovered || isSelected ? "#3d0d18" : "#6b1d2f"}
                      strokeWidth={isHovered || isSelected ? 2 : 1.35}
                    />
                    {label && (
                      <text
                        x={label.x}
                        y={label.y}
                        textAnchor={label.anchor}
                        className={`text-[9.5px] tabular-nums ${
                          isHovered || isSelected
                            ? "fill-[#541423] font-bold dark:fill-[#f3c6d0]"
                            : "fill-neutral-700 dark:fill-neutral-300"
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

        {/* Rankings */}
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

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#6b1d2f]/20 pt-3 text-xs text-neutral-600 dark:text-neutral-400">
          <span>
            {showAllRows
              ? `Showing all ${filteredShows.length} matching productions.`
              : `Showing top ${Math.min(10, filteredShows.length)} of ${filteredShows.length} matching productions.`}
          </span>
          {filteredShows.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllRows((v) => !v)}
              className="font-semibold text-[#6b1d2f] underline underline-offset-2 dark:text-[#e6a4b3]"
            >
              {showAllRows ? "Collapse to Top 10" : `Expand all ${filteredShows.length} rows`}
            </button>
          )}
        </div>
      </div>

      {/* Floating Tooltip */}
      {hovered && (
        <div
          className="pointer-events-none fixed z-50 w-60 border border-[#6b1d2f] bg-white p-2.5 text-xs shadow-md dark:bg-neutral-950"
          style={{
            left: Math.min(window.innerWidth - 264, hovered.clientX + 14),
            top: Math.min(window.innerHeight - 130, hovered.clientY + 14),
          }}
        >
          <p className="font-bold text-[#541423] dark:text-[#f3c6d0]">
            {hovered.show.show}
          </p>
          <p className="text-[11px] text-neutral-500">
            {hovered.show.theatre} · {hovered.show.type}
          </p>
          <div className="mt-1.5 grid grid-cols-2 gap-1 border-t border-[#6b1d2f]/20 pt-1.5 tabular-nums">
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
    <div className="border border-[#6b1d2f]/25 border-t-2 border-t-[#6b1d2f] bg-white p-3.5 dark:border-neutral-800 dark:border-t-[#b8435d] dark:bg-neutral-950">
      <p className="text-xs font-bold text-[#541423] dark:text-[#f3c6d0]">
        {title}
      </p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-neutral-950 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-[11px] tabular-nums text-neutral-600 dark:text-neutral-400">
        {delta ?? "No prior snapshot"}
      </p>
      <p className="mt-1 text-[11px] text-neutral-500">{subtitle}</p>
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
    <section className="min-w-0 border border-[#6b1d2f]/25 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="border-l-2 border-[#6b1d2f] pl-2.5 text-sm font-bold text-neutral-950 dark:text-white">
        {title}
      </h2>
      <p className="mt-1 text-xs text-neutral-500">{subtitle}</p>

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
                  ? "-mx-2 bg-[#6b1d2f]/10 px-2 dark:bg-[#6b1d2f]/25"
                  : "hover:bg-[#fcf9f9] dark:hover:bg-neutral-900/50"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-xs font-semibold text-neutral-950 dark:text-white">
                  <span className="mr-1.5 font-bold tabular-nums text-[#6b1d2f] dark:text-[#e6a4b3]">
                    {idx + 1}.
                  </span>
                  {row.show}
                </span>
                <span className="shrink-0 text-xs font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
                  {valueText(row)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-3 text-[11px] text-neutral-500">
                <span className="truncate">{metaText(row)}</span>
                <span className="h-1.5 w-16 shrink-0 bg-[#6b1d2f]/10 dark:bg-neutral-800">
                  <span
                    className="block h-full bg-[#6b1d2f] dark:bg-[#b8435d]"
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
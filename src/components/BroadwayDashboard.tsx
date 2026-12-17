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

  const marketStats = useMemo(() => {
    const sortedGross = [...snapshot.shows].sort((a, b) => b.gross - a.gross);
    const top5Gross = sortedGross.slice(0, 5).reduce((sum, s) => sum + s.gross, 0);
    const top5Share =
      snapshot.summary.totalGross > 0
        ? (top5Gross / snapshot.summary.totalGross) * 100
        : 0;
    const soldOutCount = snapshot.shows.filter((s) => s.capacityPct >= 98).length;
    const medianTicket = (() => {
      const prices = [...snapshot.shows].map((s) => s.avgTicket).sort((a, b) => a - b);
      if (prices.length === 0) return 0;
      const mid = Math.floor(prices.length / 2);
      return prices.length % 2 === 0 ? (prices[mid - 1] + prices[mid]) / 2 : prices[mid];
    })();

    return { top5Share, soldOutCount, medianTicket };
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
    const height = 330;
    const padL = 66;
    const padR = 26;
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
      const estW = Math.max(40, text.length * 6.2);
      const estH = 13;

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
          y: p.y + 15,
          anchor: "start" as const,
          box: { x1: p.x + 8, y1: p.y + 2, x2: p.x + 8 + estW, y2: p.y + 17 },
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
      {/* LEFT COLUMN: Navy + Maroon Editorial Rail */}
      <aside className="flex flex-col gap-5 lg:col-span-4">
        <section
          className="border border-[#101b36]/20 border-t-4 p-5"
          style={{ borderTopColor: NAVY, backgroundColor: SURFACE_BLUE }}
        >
          <div className="flex items-center justify-between border-b border-[#101b36]/15 pb-2.5">
            <h2 className="text-base font-bold tracking-tight" style={{ color: NAVY }}>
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
              className="text-xs font-semibold underline underline-offset-2"
              style={{ color: MAROON }}
            >
              Reset all
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Slice KPIs, per-show highs/lows, scatter plot, and rankings by week, type, or capacity floor.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold" style={{ color: NAVY }}>
                Reporting Week
              </label>
              <select
                value={snapshot.weekEnding}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="mt-1.5 w-full border border-[#101b36]/25 bg-white px-3 py-2 text-xs font-medium text-[#101b36] focus:border-[#6e2336] focus:outline-none"
              >
                {snapshots.map((s) => (
                  <option key={s.weekEnding} value={s.weekEnding}>
                    Week ending {s.weekEnding} (Wk #{s.weekNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold" style={{ color: NAVY }}>
                Search Show or Theatre
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Hamilton, Imperial, Wicked..."
                className="mt-1.5 w-full border border-[#101b36]/25 bg-white px-3 py-2 text-xs text-[#101b36] placeholder:text-slate-400 focus:border-[#6e2336] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-bold" style={{ color: NAVY }}>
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
                      className="border px-2.5 py-2 text-xs font-semibold transition"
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
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="cap-slider" className="font-bold" style={{ color: NAVY }}>
                  Minimum Capacity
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
                className="mt-1.5 w-full accent-[#6e2336]"
              />
            </div>

            <div className="flex items-center justify-between border-t border-[#101b36]/15 pt-3 text-xs">
              <span className="font-medium text-slate-600">Sort rankings</span>
              <button
                type="button"
                onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
                className="border border-[#6e2336]/40 bg-white px-3 py-1.5 text-xs font-semibold"
                style={{ color: MAROON }}
              >
                {sortOrder === "desc" ? "Highest first" : "Lowest first"}
              </button>
            </div>
          </div>
        </section>

        <section className="border border-[#101b36]/20 bg-white p-5">
          <h2
            className="border-l-4 pl-3 text-base font-bold"
            style={{ borderColor: SLATE_BLUE, color: NAVY }}
          >
            Market Breadth &amp; Mix
          </h2>
          <dl className="mt-3.5 grid grid-cols-3 gap-2 text-center">
            <div className="border border-[#101b36]/15 p-2.5" style={{ backgroundColor: MAROON_SOFT }}>
              <dt className="text-xs font-medium text-slate-600">Top 5 Share</dt>
              <dd className="mt-1 text-base font-bold tabular-nums" style={{ color: MAROON }}>
                {marketStats.top5Share.toFixed(0)}%
              </dd>
            </div>
            <div className="border border-[#101b36]/15 p-2.5" style={{ backgroundColor: SURFACE_BLUE }}>
              <dt className="text-xs font-medium text-slate-600">98%+ Cap</dt>
              <dd className="mt-1 text-base font-bold tabular-nums" style={{ color: NAVY }}>
                {marketStats.soldOutCount}
              </dd>
            </div>
            <div className="border border-[#101b36]/15 p-2.5" style={{ backgroundColor: SURFACE_BLUE }}>
              <dt className="text-xs font-medium text-slate-600">Median Tix</dt>
              <dd className="mt-1 text-base font-bold tabular-nums" style={{ color: NAVY }}>
                {formatMoney(marketStats.medianTicket)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 space-y-3 border-t border-[#101b36]/15 pt-3.5">
            <p className="text-xs font-bold" style={{ color: NAVY }}>
              Gross Share by Production Type
            </p>
            {typeBreakdown.map((g, idx) => (
              <div key={g.type} className="space-y-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-[#101b36]">
                    {g.type} <span className="font-normal text-slate-500">({g.count})</span>
                  </span>
                  <span className="tabular-nums text-slate-700">
                    {formatMoney(g.gross)} · {g.grossShare.toFixed(0)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-[#101b36]/10">
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.min(100, g.grossShare)}%`,
                      backgroundColor: idx === 0 ? NAVY : MAROON,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-[#101b36]/20 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h2
              className="border-l-4 pl-3 text-base font-bold"
              style={{ borderColor: MAROON, color: NAVY }}
            >
              Selected Production
            </h2>
            {activePick?.reviewTag && (
              <span
                className="border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ borderColor: MAROON, color: MAROON, backgroundColor: MAROON_SOFT }}
              >
                {activePick.reviewTag}
              </span>
            )}
          </div>
          {activeShow ? (
            <div className="mt-3 space-y-2.5">
              <div>
                <h3 className="text-base font-bold" style={{ color: NAVY }}>
                  {activeShow.show}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeShow.theatre} · {activeShow.type}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-2.5 border-y border-[#101b36]/15 py-3 text-xs">
                <div>
                  <dt className="font-medium text-slate-500">Weekly Gross</dt>
                  <dd className="mt-0.5 text-sm font-bold tabular-nums">{formatMoney(activeShow.gross)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Avg. Ticket</dt>
                  <dd className="mt-0.5 text-sm font-bold tabular-nums">{formatMoney(activeShow.avgTicket)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Attendance</dt>
                  <dd className="mt-0.5 text-sm font-bold tabular-nums">
                    {activeShow.attendance.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-500">Capacity</dt>
                  <dd className="mt-0.5 text-sm font-bold tabular-nums">{activeShow.capacityPct}%</dd>
                </div>
              </dl>
              {activePrevShow && (
                <p className="text-xs tabular-nums text-slate-600">
                  vs. {prevSnapshot?.weekEnding}:{" "}
                  {formatPctDelta(activeShow.gross, activePrevShow.gross) ?? "flat"} gross,{" "}
                  {formatPctDelta(activeShow.avgTicket, activePrevShow.avgTicket) ?? "flat"} price
                </p>
              )}
              {activePick?.note && (
                <p className="text-xs leading-relaxed text-slate-700">{activePick.note}</p>
              )}
            </div>
          ) : null}
        </section>

        <section className="flex-1 border border-[#101b36]/20 bg-white p-5">
          <h2
            className="border-l-4 pl-3 text-base font-bold"
            style={{ borderColor: SLATE_BLUE, color: NAVY }}
          >
            Notes &amp; Blotter
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Source: <code style={{ color: MAROON }}>broadway-picks.json</code>
          </p>
          <ul className="mt-3.5 space-y-3">
            {picks.blotter.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-[#101b36]/15 pt-3 first:border-t-0 first:pt-0"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold" style={{ color: MAROON }}>
                    {entry.tag}
                  </span>
                  <span className="tabular-nums text-slate-500">{entry.date}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{entry.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      {/* RIGHT WORKSPACE */}
      <div className="min-w-0 space-y-6 lg:col-span-8">
        <section aria-label="Key performance indicators" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#101b36]/20 pb-2">
            <p className="text-xs font-medium text-slate-700">
              Showing <strong className="font-bold" style={{ color: MAROON }}>{filteredShows.length}</strong>{" "}
              of {snapshot.shows.length} productions for week ending{" "}
              <strong className="font-bold" style={{ color: NAVY }}>{snapshot.weekEnding}</strong>.
            </p>
            <span className="text-xs text-slate-500">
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
              subtitle="Unweighted % of theatre capacity"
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

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

        <section
          className="border border-[#101b36]/20 border-t-2 bg-white p-5"
          style={{ borderTopColor: MAROON }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold" style={{ color: NAVY }}>
                Demand vs. Pricing Power (Attendance × Avg. Ticket)
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Bubble area reflects weekly gross; dashed maroon line marks median ticket price ({formatMoney(marketStats.medianTicket)}). Hover for details; click to pin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllScatterLabels((v) => !v)}
              className="border px-3 py-1.5 text-xs font-semibold"
              style={{
                borderColor: "rgba(16, 27, 54, 0.25)",
                backgroundColor: SURFACE_BLUE,
                color: NAVY,
              }}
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
              <line
                x1={scatter.padL}
                y1={scatter.medianY}
                x2={scatter.width - scatter.padR}
                y2={scatter.medianY}
                stroke={MAROON}
                strokeOpacity={0.45}
                strokeDasharray="4 4"
              />
              <line
                x1={scatter.padL}
                y1={scatter.height - scatter.padB}
                x2={scatter.width - scatter.padR}
                y2={scatter.height - scatter.padB}
                stroke={NAVY}
                strokeOpacity={0.45}
              />
              <line
                x1={scatter.padL}
                y1={scatter.padT}
                x2={scatter.padL}
                y2={scatter.height - scatter.padB}
                stroke={NAVY}
                strokeOpacity={0.45}
              />

              <text x={scatter.padL} y={scatter.height - 12} className="fill-slate-500 text-[11px] tabular-nums">
                {scatter.minAtt.toLocaleString()} att
              </text>
              <text
                x={(scatter.padL + scatter.width - scatter.padR) / 2}
                y={scatter.height - 12}
                textAnchor="middle"
                className="text-[11px] font-semibold"
                fill={NAVY}
              >
                Weekly Attendance →
              </text>
              <text
                x={scatter.width - scatter.padR}
                y={scatter.height - 12}
                textAnchor="end"
                className="fill-slate-500 text-[11px] tabular-nums"
              >
                {scatter.maxAtt.toLocaleString()} att
              </text>

              <text x={scatter.padL - 8} y={scatter.padT + 6} textAnchor="end" className="fill-slate-500 text-[11px] tabular-nums">
                {formatMoney(scatter.maxPrice)}
              </text>
              <text
                x={scatter.padL - 8}
                y={scatter.height - scatter.padB}
                textAnchor="end"
                className="fill-slate-500 text-[11px] tabular-nums"
              >
                {formatMoney(scatter.minPrice)}
              </text>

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
                      fill={isHovered || isSelected ? MAROON : SURFACE_BLUE}
                      stroke={isHovered || isSelected ? NAVY : SLATE_BLUE}
                      strokeWidth={isHovered || isSelected ? 2 : 1.35}
                    />
                    {label && (
                      <text
                        x={label.x}
                        y={label.y}
                        textAnchor={label.anchor}
                        className="text-[10.5px] tabular-nums"
                        fill={isHovered || isSelected ? MAROON : "#334155"}
                        fontWeight={isHovered || isSelected ? 700 : 500}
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
            barColor={SLATE_BLUE}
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
            barColor={MAROON}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#101b36]/15 pt-3 text-xs text-slate-600">
          <span>
            {showAllRows
              ? `Showing all ${filteredShows.length} matching productions.`
              : `Showing top ${Math.min(10, filteredShows.length)} of ${filteredShows.length} matching productions.`}
          </span>
          {filteredShows.length > 10 && (
            <button
              type="button"
              onClick={() => setShowAllRows((v) => !v)}
              className="font-semibold underline underline-offset-2"
              style={{ color: MAROON }}
            >
              {showAllRows ? "Collapse to Top 10" : `Expand all ${filteredShows.length} rows`}
            </button>
          )}
        </div>
      </div>

      {hovered && (
        <div
          className="pointer-events-none fixed z-50 w-64 border bg-white p-3 text-xs shadow-md"
          style={{
            borderColor: NAVY,
            left: Math.min(window.innerWidth - 272, hovered.clientX + 14),
            top: Math.min(window.innerHeight - 135, hovered.clientY + 14),
          }}
        >
          <p className="text-sm font-bold" style={{ color: MAROON }}>
            {hovered.show.show}
          </p>
          <p className="text-xs text-slate-500">
            {hovered.show.theatre} · {hovered.show.type}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-[#101b36]/15 pt-2 tabular-nums">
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
      className="border border-[#101b36]/20 border-t-2 bg-white p-4"
      style={{ borderTopColor: accent }}
    >
      <p className="text-xs font-bold" style={{ color: accent }}>
        {title}
      </p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums" style={{ color: NAVY }}>
        {value}
      </p>
      <p className="mt-1 text-xs tabular-nums text-slate-600">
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
      className="border border-[#101b36]/15 p-3.5 text-xs"
      style={{ backgroundColor: SURFACE_BLUE }}
    >
      <p className="font-bold" style={{ color: NAVY }}>
        {metric}
      </p>
      <div className="mt-2 space-y-1.5">
        {highShow && (
          <button
            type="button"
            onClick={() => onSelect(highShow.slug)}
            className="block w-full text-left hover:underline"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate font-semibold text-[#101b36]">
                High · {highShow.show}
              </span>
              <span className="shrink-0 font-bold tabular-nums" style={{ color: MAROON }}>
                {formatVal(highShow)}
              </span>
            </div>
          </button>
        )}
        {lowShow && (
          <button
            type="button"
            onClick={() => onSelect(lowShow.slug)}
            className="block w-full text-left hover:underline"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-slate-600">Low · {lowShow.show}</span>
              <span className="shrink-0 font-semibold tabular-nums text-slate-700">
                {formatVal(lowShow)}
              </span>
            </div>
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
      <h2
        className="border-l-4 pl-3 text-base font-bold"
        style={{ borderColor: barColor, color: NAVY }}
      >
        {title}
      </h2>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>

      <div className="mt-3.5 divide-y divide-[#101b36]/12">
        {rows.map((row, idx) => {
          const isSelected = row.slug === selectedSlug;
          return (
            <button
              key={row.slug}
              type="button"
              onClick={() => onSelect(row.slug)}
              className="block w-full py-2.5 text-left transition"
              style={{
                backgroundColor: isSelected ? MAROON_SOFT : "transparent",
                marginLeft: isSelected ? "-0.5rem" : undefined,
                marginRight: isSelected ? "-0.5rem" : undefined,
                paddingLeft: isSelected ? "0.5rem" : undefined,
                paddingRight: isSelected ? "0.5rem" : undefined,
              }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-xs font-semibold" style={{ color: NAVY }}>
                  <span className="mr-1.5 font-bold tabular-nums" style={{ color: MAROON }}>
                    {idx + 1}.
                  </span>
                  {row.show}
                </span>
                <span className="shrink-0 text-xs font-bold tabular-nums" style={{ color: NAVY }}>
                  {valueText(row)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-3 text-xs text-slate-500">
                <span className="truncate">{metaText(row)}</span>
                <span className="h-1.5 w-16 shrink-0 bg-[#101b36]/10">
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
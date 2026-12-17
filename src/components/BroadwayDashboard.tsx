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
  const [logoFailedBySlug, setLogoFailedBySlug] = useState<Record<string, boolean>>({});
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

  const attendanceRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) =>
      sortOrder === "desc" ? b.attendance - a.attendance : a.attendance - b.attendance
    );
    return showAllRows ? list : list.slice(0, 7);
  }, [filteredShows, sortOrder, showAllRows]);

  const priceRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) =>
      sortOrder === "desc" ? b.avgTicket - a.avgTicket : a.avgTicket - b.avgTicket
    );
    return showAllRows ? list : list.slice(0, 7);
  }, [filteredShows, sortOrder, showAllRows]);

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

  const scatter = useMemo(() => {
    const width = 720;
    const height = 270;
    const padL = 72;
    const padR = 28;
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

    const maxAutoLabels = showAllScatterLabels ? points.length : 7;
    let placedCount = 0;

    for (const p of priority) {
      const isPinned =
        p.show.slug === hovered?.show.slug || p.show.slug === activeShow?.slug;
      if (!isPinned && placedCount >= maxAutoLabels) continue;

      const text = p.show.show.length > 22 ? `${p.show.show.slice(0, 21)}…` : p.show.show;
      const estW = Math.max(46, text.length * 6.8);
      const estH = 14;

      const candidates = [
        {
          x: p.x + 10,
          y: p.y - 6,
          anchor: "start" as const,
          box: { x1: p.x + 10, y1: p.y - 6 - estH, x2: p.x + 10 + estW, y2: p.y - 2 },
        },
        {
          x: p.x - 10,
          y: p.y - 6,
          anchor: "end" as const,
          box: { x1: p.x - 10 - estW, y1: p.y - 6 - estH, x2: p.x - 10, y2: p.y - 2 },
        },
        {
          x: p.x + 10,
          y: p.y + 16,
          anchor: "start" as const,
          box: { x1: p.x + 10, y1: p.y + 3, x2: p.x + 10 + estW, y2: p.y + 18 },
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
  const activeLogoPath = activeShow ? `/images/broadway/${activeShow.slug}.png` : null;
  const showActiveLogo = activeShow && activeLogoPath && !logoFailedBySlug[activeShow.slug];

  return (
    <div className="relative grid gap-7 lg:grid-cols-12 items-start">
      {/* LEFT RAIL */}
      <aside className="min-w-0 space-y-5 lg:col-span-4 lg:sticky lg:top-6">
        <section
          className="border border-[#101b36]/20 border-t-4 p-5"
          style={{ borderTopColor: NAVY, backgroundColor: SURFACE_BLUE }}
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#101b36]/15 pb-3">
            <h2 className="text-lg font-bold tracking-tight" style={{ color: NAVY }}>
              Controls &amp; Filters
            </h2>
            <button
              type="button"
              onClick={() => {
                setTypeFilter("All");
                setSearchQuery("");
                setMinCapacity(0);
                setSortOrder("desc");
                setSelectedSlug(defaultSlug);
              }}
              className="shrink-0 text-sm font-semibold underline underline-offset-2"
              style={{ color: MAROON }}
            >
              Reset
            </button>
          </div>

          <div className="mt-4 space-y-4 text-sm">
            <div>
              <label className="block font-semibold" style={{ color: NAVY }}>
                Reporting Week
              </label>
              <select
                value={snapshot.weekEnding}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="mt-1.5 w-full border border-[#101b36]/25 bg-white px-3 py-2 text-sm font-medium text-[#101b36] focus:border-[#6e2336] focus:outline-none"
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
                className="mt-1.5 w-full border border-[#101b36]/25 bg-white px-3 py-2 text-sm text-[#101b36] placeholder:text-slate-400 focus:border-[#6e2336] focus:outline-none"
              />
            </div>

            <div>
              <span className="block font-semibold" style={{ color: NAVY }}>
                Production Type
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {availableTypes.map((t) => {
                  const active = typeFilter === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className="border px-3 py-2 text-sm font-semibold transition whitespace-nowrap"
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
                className="mt-2 w-full accent-[#6e2336]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#101b36]/15 pt-3.5">
              <span className="text-slate-600">Ranking order</span>
              <button
                type="button"
                onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
                className="shrink-0 border border-[#6e2336]/40 bg-white px-3 py-1.5 text-sm font-semibold whitespace-nowrap"
                style={{ color: MAROON }}
              >
                {sortOrder === "desc" ? "Highest first" : "Lowest first"}
              </button>
            </div>
          </div>
        </section>

        {/* Production Selector + Playbill Card */}
        <section className="border border-[#101b36]/20 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h2
              className="border-l-4 pl-3 text-lg font-bold"
              style={{ borderColor: MAROON, color: NAVY }}
            >
              Production Spotlight
            </h2>
            {activePick?.reviewTag && (
              <span
                className="shrink-0 border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
                style={{ borderColor: MAROON, color: MAROON, backgroundColor: MAROON_SOFT }}
              >
                {activePick.reviewTag}
              </span>
            )}
          </div>

          <div className="mt-3">
            <label htmlFor="show-selector" className="block text-xs font-semibold text-slate-500">
              Select production (defaults to top grossing)
            </label>
            <select
              id="show-selector"
              value={activeShow?.slug ?? ""}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="mt-1 w-full border border-[#101b36]/25 bg-[#fcf9fa] px-3 py-2 text-sm font-medium text-[#101b36] focus:border-[#6e2336] focus:outline-none"
            >
              {showsForSelector.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.show} — {formatMoney(s.gross)}
                </option>
              ))}
            </select>
          </div>

          {activeShow ? (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3.5 border border-[#101b36]/15 p-3" style={{ backgroundColor: MAROON_SOFT }}>
                {showActiveLogo ? (
                  <img
                    src={activeLogoPath}
                    alt={`${activeShow.show} artwork`}
                    onError={() =>
                      setLogoFailedBySlug((prev) => ({ ...prev, [activeShow.slug]: true }))
                    }
                    className="h-14 w-14 shrink-0 border border-[#101b36]/20 bg-white object-cover"
                  />
                ) : (
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center border border-[#6e2336]/30 bg-white text-lg font-black tracking-tight"
                    style={{ color: MAROON }}
                    aria-hidden="true"
                  >
                    {getMonogram(activeShow.show)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold leading-snug" style={{ color: NAVY }}>
                    {activeShow.show}
                  </h3>
                  <p className="truncate text-sm text-slate-600">
                    {activeShow.theatre} · {activeShow.type}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 border-y border-[#101b36]/15 py-3 text-sm">
                <div>
                  <dt className="text-slate-500">Weekly Gross</dt>
                  <dd className="mt-0.5 text-base font-bold tabular-nums" style={{ color: NAVY }}>
                    {formatMoney(activeShow.gross)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Avg. Ticket</dt>
                  <dd className="mt-0.5 text-base font-bold tabular-nums" style={{ color: NAVY }}>
                    {formatMoney(activeShow.avgTicket)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Attendance</dt>
                  <dd className="mt-0.5 text-base font-bold tabular-nums" style={{ color: NAVY }}>
                    {activeShow.attendance.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Capacity</dt>
                  <dd className="mt-0.5 text-base font-bold tabular-nums" style={{ color: MAROON }}>
                    {activeShow.capacityPct}%
                  </dd>
                </div>
              </dl>
              {activePrevShow && (
                <p className="text-sm tabular-nums text-slate-600">
                  vs. {prevSnapshot?.weekEnding}:{" "}
                  {formatPctDelta(activeShow.gross, activePrevShow.gross) ?? "flat"} gross
                </p>
              )}
              {activePick?.note && (
                <p className="text-sm leading-relaxed text-slate-700">{activePick.note}</p>
              )}
              <p className="text-xs text-slate-400">
                Drop optional PNGs at <code className="text-slate-600">public/images/broadway/&lt;slug&gt;.png</code> to replace monograms.
              </p>
            </div>
          ) : null}
        </section>

        {/* Blotter */}
        <section className="border border-[#101b36]/20 bg-white p-5">
          <h2
            className="border-l-4 pl-3 text-lg font-bold"
            style={{ borderColor: SLATE_BLUE, color: NAVY }}
          >
            Notes &amp; Blotter
          </h2>
          <ul className="mt-3.5 space-y-3.5">
            {picks.blotter.map((entry) => (
              <li
                key={entry.id}
                className="border-t border-[#101b36]/15 pt-3 first:border-t-0 first:pt-0"
              >
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-bold" style={{ color: MAROON }}>
                    {entry.tag}
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-500">{entry.date}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{entry.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      {/* RIGHT WORKSPACE */}
      <div className="min-w-0 space-y-6 lg:col-span-8">
        <section aria-label="Key performance indicators" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#101b36]/20 pb-2.5">
            <p className="text-sm font-medium text-slate-700">
              <strong className="font-bold" style={{ color: MAROON }}>
                {filteredShows.length}
              </strong>{" "}
              of {snapshot.shows.length} productions · Week ending{" "}
              <strong className="font-bold" style={{ color: NAVY }}>
                {snapshot.weekEnding}
              </strong>
            </p>
            <span className="text-sm text-slate-500">
              {kpis.hasPrev
                ? `PoP: ${prevSnapshot?.weekEnding}`
                : "Add prior snapshot for PoP deltas"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <KpiCard
              title="Total Box Office Gross"
              subtitle="Sum of weekly ticket revenue across filtered shows"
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
              subtitle="Unweighted average % of theatre capacity"
              value={`${kpis.avgCapacity.toFixed(1)}%`}
              delta={kpis.capacityDelta}
              accent={MAROON}
            />
            <KpiCard
              title="Implied Avg. Ticket"
              subtitle="Total gross divided by total attendance"
              value={formatMoney(kpis.avgTicket)}
              delta={kpis.ticketDelta}
              accent={NAVY}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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

        {/* Scatter Plot */}
        <section
          className="border border-[#101b36]/20 border-t-4 bg-white p-5"
          style={{ borderTopColor: MAROON }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-bold" style={{ color: NAVY }}>
                Demand vs. Pricing Power
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Bubble size = gross; dashed line = median ticket ({formatMoney(medianTicket)}). Hover for details; click to pin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllScatterLabels((v) => !v)}
              className="shrink-0 border px-3.5 py-2 text-sm font-semibold whitespace-nowrap"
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
              className="h-auto w-full min-w-[560px] select-none"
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
                const radius = 4 + Math.sqrt(show.gross / scatter.maxGross) * 6;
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
                        {show.show.length > 22 ? `${show.show.slice(0, 21)}…` : show.show}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Rankings */}
        <div className="grid gap-6 xl:grid-cols-2">
          <RankingTable
            title="Attendance Ranking"
            subtitle="Click a row to pin in the left spotlight."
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

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101b36]/15 pt-3.5 text-sm text-slate-600">
          <span>
            {showAllRows
              ? `Showing all ${filteredShows.length} matching productions.`
              : `Showing top ${Math.min(7, filteredShows.length)} of ${filteredShows.length} productions.`}
          </span>
          {filteredShows.length > 7 && (
            <button
              type="button"
              onClick={() => setShowAllRows((v) => !v)}
              className="font-semibold underline underline-offset-2"
              style={{ color: MAROON }}
            >
              {showAllRows ? "Collapse to Top 7" : `Show all ${filteredShows.length}`}
            </button>
          )}
        </div>
      </div>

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
      <h2
        className="border-l-4 pl-3 text-lg font-bold"
        style={{ borderColor: barColor, color: NAVY }}
      >
        {title}
      </h2>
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
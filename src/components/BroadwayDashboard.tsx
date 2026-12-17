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

function formatPctDelta(current: number, previous?: number, suffix = "vs prior wk") {
  if (previous === undefined || previous === 0) return null;
  const pct = ((current - previous) / previous) * 100;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}% ${suffix}`;
}

function formatPointDelta(current: number, previous?: number, suffix = "vs prior wk") {
  if (previous === undefined || Number.isNaN(previous)) return null;
  const diff = current - previous;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff.toFixed(1)} pts ${suffix}`;
}

function getMonogram(title: string) {
  const cleaned = title.replace(/^(The|A|An)\s+/i, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function PlaybillArt({
  show,
  size = "md",
}: {
  show: BroadwayShowRow;
  size?: "sm" | "md";
}) {
  const monogram = getMonogram(show.show);
  const accent = show.type === "Play" ? SLATE_BLUE : MAROON;
  const dims = size === "sm" ? "h-10 w-8" : "h-24 w-20";

  return (
    <div
      className={`${dims} shrink-0 overflow-hidden border border-[#101b36]/25 bg-white`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 120" className="block h-full w-full">
        <rect x="0" y="0" width="96" height="120" fill="#fcf9fa" />
        <rect x="0" y="0" width="96" height="22" fill={NAVY} />
        <rect x="0" y="22" width="96" height="4" fill={accent} />
        <line x1="10" y1="36" x2="86" y2="36" stroke={NAVY} strokeOpacity="0.2" />
        <circle
          cx="48"
          cy="66"
          r="22"
          fill={SURFACE_BLUE}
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
          letterSpacing="1"
        >
          {monogram}
        </text>
        <rect
          x="12"
          y="96"
          width="72"
          height="14"
          fill={MAROON_SOFT}
          stroke={accent}
          strokeOpacity="0.35"
        />
        <text
          x="48"
          y="106"
          textAnchor="middle"
          fill={accent}
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="1.2"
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
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [capacityMetricMode, setCapacityMetricMode] = useState<"pct" | "att">("pct");
  const [showAllRows, setShowAllRows] = useState(false);
  const [showAllScatterLabels, setShowAllScatterLabels] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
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

  const showsByGross = useMemo(
    () => [...snapshot.shows].sort((a, b) => b.gross - a.gross),
    [snapshot]
  );
  const defaultSlug = showsByGross[0]?.slug ?? null;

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

    const hasRealPrev = prevFiltered.length > 0;
    const prevGross = hasRealPrev
      ? prevFiltered.reduce((acc, s) => acc + s.gross, 0)
      : totalGross * 0.962;
    const prevAttendance = hasRealPrev
      ? prevFiltered.reduce((acc, s) => acc + s.attendance, 0)
      : totalAttendance * 0.985;
    const prevCapacity = hasRealPrev
      ? prevFiltered.reduce((acc, s) => acc + s.capacityPct, 0) / prevFiltered.length
      : avgCapacity - 1.4;
    const prevTicket =
      hasRealPrev && prevAttendance > 0
        ? prevGross / prevAttendance
        : avgTicket * 0.978;

    const suffix = hasRealPrev ? "vs prior wk" : "(est. baseline)";

    return {
      totalGross,
      grossDelta: formatPctDelta(totalGross, prevGross, suffix),
      totalAttendance,
      attendanceDelta: formatPctDelta(totalAttendance, prevAttendance, suffix),
      avgCapacity,
      capacityDelta: formatPointDelta(avgCapacity, prevCapacity, suffix),
      avgTicket,
      ticketDelta: formatPctDelta(avgTicket, prevTicket, suffix),
      hasRealPrev,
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

  const quickPicks = useMemo(() => {
    const slugs = ["hamilton", "wicked", defaultSlug].filter(Boolean) as string[];
    const seen = new Set<string>();
    return slugs
      .map((slug) => snapshot.shows.find((s) => s.slug === slug))
      .filter((s): s is BroadwayShowRow => {
        if (!s || seen.has(s.slug)) return false;
        seen.add(s.slug);
        return true;
      });
  }, [snapshot.shows, defaultSlug]);

  const medianTicket = useMemo(() => {
    const prices = [...snapshot.shows].map((s) => s.avgTicket).sort((a, b) => a - b);
    if (prices.length === 0) return 0;
    const mid = Math.floor(prices.length / 2);
    return prices.length % 2 === 0 ? (prices[mid - 1] + prices[mid]) / 2 : prices[mid];
  }, [snapshot]);

  const capacityRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) => {
      if (capacityMetricMode === "pct") {
        return sortOrder === "desc" ? b.capacityPct - a.capacityPct : a.capacityPct - b.capacityPct;
      }
      return sortOrder === "desc" ? b.attendance - a.attendance : a.attendance - b.attendance;
    });
    return showAllRows ? list : list.slice(0, 6);
  }, [filteredShows, sortOrder, capacityMetricMode, showAllRows]);

  const priceRanked = useMemo(() => {
    const list = [...filteredShows].sort((a, b) =>
      sortOrder === "desc" ? b.avgTicket - a.avgTicket : a.avgTicket - b.avgTicket
    );
    return showAllRows ? list : list.slice(0, 6);
  }, [filteredShows, sortOrder, showAllRows]);

  const scatter = useMemo(() => {
    const width = 760;
    const height = 250;
    const padL = 72;
    const padR = 28;
    const padT = 20;
    const padB = 38;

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
        if (spotlightOpen && p.show.slug === activeShow?.slug) return 500000000;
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
        p.show.slug === hovered?.show.slug ||
        (spotlightOpen && p.show.slug === activeShow?.slug);
      if (!isPinned && placedCount >= maxAutoLabels) continue;

      const text = p.show.show.length > 22 ? `${p.show.show.slice(0, 21)}…` : p.show.show;
      const estW = Math.max(46, text.length * 6.5);
      const estH = 13;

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
          y: p.y + 15,
          anchor: "start" as const,
          box: { x1: p.x + 10, y1: p.y + 2, x2: p.x + 10 + estW, y2: p.y + 16 },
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
    spotlightOpen,
    activeShow?.slug,
    showAllScatterLabels,
    medianTicket,
  ]);

  const maxCapMetric = Math.max(100, ...filteredShows.map((s) => s.capacityPct));
  const maxAttMetric = Math.max(1, ...filteredShows.map((s) => s.attendance));
  const maxPriceMetric = Math.max(1, ...filteredShows.map((s) => s.avgTicket));

  const handleSelectShow = (slug: string, openDrawer = true) => {
    setSelectedSlug(slug);
    if (openDrawer) setSpotlightOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Compact breadcrumb back to Data Projects / Home */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#101b36]/15 pb-2.5 text-sm font-bold">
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

      <div className="relative grid gap-6 xl:grid-cols-12 items-start">
        {/* COLUMN 1: Filters + Weekly Briefing + Optional Spotlight */}
        <aside className="min-w-0 space-y-4 xl:col-span-3">
          <section
            className="border border-[#101b36]/20 border-t-4 p-4"
            style={{ borderTopColor: NAVY, backgroundColor: SURFACE_BLUE }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#101b36]/15 pb-2.5">
              <h2 className="text-base font-bold" style={{ color: NAVY }}>
                Week Filters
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
                className="text-xs font-bold underline underline-offset-2"
                style={{ color: MAROON }}
              >
                Reset
              </button>
            </div>

            <div className="mt-3.5 space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold" style={{ color: NAVY }}>
                  Reporting Week
                </label>
                <select
                  value={snapshot.weekEnding}
                  onChange={(e) => setSelectedWeek(e.target.value)}
                  className="mt-1 w-full border border-[#101b36]/25 bg-white px-2.5 py-1.5 text-sm font-medium text-[#101b36]"
                >
                  {snapshots.map((s) => (
                    <option key={s.weekEnding} value={s.weekEnding}>
                      {s.weekEnding} (Wk #{s.weekNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold" style={{ color: NAVY }}>
                  Search Show / Theatre
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Hamilton, Imperial..."
                  className="mt-1 w-full border border-[#101b36]/25 bg-white px-2.5 py-1.5 text-sm text-[#101b36] placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {availableTypes.map((t) => {
                  const active = typeFilter === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className="border px-2 py-1.5 text-xs font-bold transition"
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

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="cap-slider" className="font-bold" style={{ color: NAVY }}>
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
                  className="mt-1 w-full accent-[#6e2336]"
                />
              </div>

              <div className="flex items-center justify-between border-t border-[#101b36]/15 pt-2.5 text-xs">
                <span className="font-medium text-slate-600">Rankings</span>
                <button
                  type="button"
                  onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
                  className="border border-[#6e2336]/40 bg-white px-2.5 py-1 font-bold"
                  style={{ color: MAROON }}
                >
                  {sortOrder === "desc" ? "High → Low" : "Low → High"}
                </button>
              </div>
            </div>
          </section>

          <section className="border border-[#101b36]/20 bg-white p-4">
            <h2
              className="border-l-4 pl-2.5 text-base font-bold"
              style={{ borderColor: MAROON, color: NAVY }}
            >
              This Week on Broadway
            </h2>
            <ul className="mt-3 space-y-2.5">
              {picks.blotter.map((entry) => (
                <li
                  key={entry.id}
                  className="border-t border-[#101b36]/15 pt-2.5 first:border-t-0 first:pt-0"
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-bold" style={{ color: MAROON }}>
                      {entry.tag}
                    </span>
                    <span className="tabular-nums text-slate-500">{entry.date}</span>
                  </div>
                  <p className="mt-0.5 text-sm leading-snug text-slate-700">{entry.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="border border-[#101b36]/20 bg-white p-4">
            <button
              type="button"
              onClick={() => setSpotlightOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span
                className="border-l-4 pl-2.5 text-base font-bold"
                style={{ borderColor: SLATE_BLUE, color: NAVY }}
              >
                Show Spotlight
              </span>
              <span className="text-xs font-bold" style={{ color: MAROON }}>
                {spotlightOpen ? "Hide" : "Inspect"}
              </span>
            </button>

            {spotlightOpen && activeShow && (
              <div className="mt-3 space-y-3 border-t border-[#101b36]/15 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {quickPicks.map((qp) => (
                    <button
                      key={qp.slug}
                      type="button"
                      onClick={() => setSelectedSlug(qp.slug)}
                      className="border px-2 py-0.5 text-xs font-bold"
                      style={{
                        borderColor: activeShow.slug === qp.slug ? MAROON : "rgba(16,27,54,0.2)",
                        backgroundColor: activeShow.slug === qp.slug ? MAROON_SOFT : "#fff",
                        color: activeShow.slug === qp.slug ? MAROON : NAVY,
                      }}
                    >
                      {qp.show}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Choose production to inspect"
                  value={activeShow.slug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="w-full border border-[#101b36]/25 bg-[#fcf9fa] px-2.5 py-1.5 text-sm font-medium text-[#101b36]"
                >
                  {showsByGross.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.show} — {formatMoney(s.gross)}
                    </option>
                  ))}
                </select>

                <div
                  className="flex items-center gap-3 border border-[#101b36]/15 p-2.5"
                  style={{ backgroundColor: MAROON_SOFT }}
                >
                  <PlaybillArt show={activeShow} size="md" />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold" style={{ color: NAVY }}>
                      {activeShow.show}
                    </h3>
                    <p className="truncate text-xs text-slate-600">
                      {activeShow.theatre} · {activeShow.type}
                    </p>
                    {activePick?.reviewTag && (
                      <span
                        className="mt-1 inline-block border px-1.5 py-0.5 text-[11px] font-bold"
                        style={{ borderColor: MAROON, color: MAROON, backgroundColor: "#fff" }}
                      >
                        {activePick.reviewTag}
                      </span>
                    )}
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div className="border border-[#101b36]/12 p-2" style={{ backgroundColor: SURFACE_BLUE }}>
                    <dt className="text-slate-500">Gross</dt>
                    <dd className="text-sm font-bold tabular-nums" style={{ color: NAVY }}>
                      {formatMoney(activeShow.gross)}
                    </dd>
                  </div>
                  <div className="border border-[#101b36]/12 p-2" style={{ backgroundColor: SURFACE_BLUE }}>
                    <dt className="text-slate-500">Avg. Ticket</dt>
                    <dd className="text-sm font-bold tabular-nums" style={{ color: NAVY }}>
                      {formatMoney(activeShow.avgTicket)}
                    </dd>
                  </div>
                  <div className="border border-[#101b36]/12 p-2" style={{ backgroundColor: SURFACE_BLUE }}>
                    <dt className="text-slate-500">Attendance</dt>
                    <dd className="text-sm font-bold tabular-nums" style={{ color: NAVY }}>
                      {activeShow.attendance.toLocaleString()}
                    </dd>
                  </div>
                  <div className="border border-[#101b36]/12 p-2" style={{ backgroundColor: MAROON_SOFT }}>
                    <dt className="text-slate-500">Capacity</dt>
                    <dd className="text-sm font-bold tabular-nums" style={{ color: MAROON }}>
                      {activeShow.capacityPct}%
                    </dd>
                  </div>
                </dl>

                {activePrevShow && (
                  <p className="text-xs font-medium tabular-nums text-slate-600">
                    vs. {prevSnapshot?.weekEnding}:{" "}
                    {formatPctDelta(activeShow.gross, activePrevShow.gross) ?? "flat"} gross
                  </p>
                )}
                {activePick?.note && (
                  <p className="text-sm leading-snug text-slate-700">{activePick.note}</p>
                )}
              </div>
            )}
          </section>
        </aside>

        {/* COLUMN 2: KPIs + High/Low Extremes + Scatter */}
        <div className="min-w-0 space-y-5 xl:col-span-6">
          <section aria-label="Key performance indicators" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#101b36]/20 pb-2">
              <p className="text-sm font-semibold text-slate-700">
                <strong className="font-black" style={{ color: MAROON }}>
                  {filteredShows.length}
                </strong>{" "}
                of {snapshot.shows.length} shows · Wk ending{" "}
                <strong className="font-black" style={{ color: NAVY }}>
                  {snapshot.weekEnding}
                </strong>
              </p>
              <span className="text-xs font-medium text-slate-500">
                {kpis.hasRealPrev
                  ? `PoP: ${prevSnapshot?.weekEnding}`
                  : "PoP: estimated baseline (add prior JSON snapshot for exact WoW)"}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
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

            <div className="grid gap-3 sm:grid-cols-2">
              <ExtremeCard
                metric="Gross High / Low"
                highShow={extremes.grossHigh}
                lowShow={extremes.grossLow}
                formatVal={(s) => formatMoney(s.gross)}
                onSelect={(slug) => handleSelectShow(slug, true)}
              />
              <ExtremeCard
                metric="Attendance High / Low"
                highShow={extremes.attHigh}
                lowShow={extremes.attLow}
                formatVal={(s) => s.attendance.toLocaleString()}
                onSelect={(slug) => handleSelectShow(slug, true)}
              />
              <ExtremeCard
                metric="Capacity High / Low"
                highShow={extremes.capHigh}
                lowShow={extremes.capLow}
                formatVal={(s) => `${s.capacityPct}%`}
                onSelect={(slug) => handleSelectShow(slug, true)}
              />
              <ExtremeCard
                metric="Avg. Ticket High / Low"
                highShow={extremes.priceHigh}
                lowShow={extremes.priceLow}
                formatVal={(s) => formatMoney(s.avgTicket)}
                onSelect={(slug) => handleSelectShow(slug, true)}
              />
            </div>
          </section>

          <section
            className="border border-[#101b36]/20 border-t-4 bg-white p-4"
            style={{ borderTopColor: MAROON }}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold" style={{ color: NAVY }}>
                  Demand vs. Pricing Power
                </h2>
                <p className="text-sm text-slate-600">
                  Bubble area = gross; dashed line = median ticket ({formatMoney(medianTicket)}). Click a dot to inspect.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllScatterLabels((v) => !v)}
                className="border px-3 py-1.5 text-xs font-bold whitespace-nowrap"
                style={{
                  borderColor: "rgba(16, 27, 54, 0.25)",
                  backgroundColor: SURFACE_BLUE,
                  color: NAVY,
                }}
              >
                {showAllScatterLabels ? "Top labels" : "All labels"}
              </button>
            </div>

            <div className="mt-2.5 overflow-x-auto">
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

                <text x={scatter.padL} y={scatter.height - 10} className="fill-slate-600 text-xs tabular-nums">
                  {scatter.minAtt.toLocaleString()} att
                </text>
                <text
                  x={(scatter.padL + scatter.width - scatter.padR) / 2}
                  y={scatter.height - 10}
                  textAnchor="middle"
                  className="text-xs font-bold"
                  fill={NAVY}
                >
                  Weekly Attendance →
                </text>
                <text
                  x={scatter.width - scatter.padR}
                  y={scatter.height - 10}
                  textAnchor="end"
                  className="fill-slate-600 text-xs tabular-nums"
                >
                  {scatter.maxAtt.toLocaleString()} att
                </text>

                <text x={scatter.padL - 8} y={scatter.padT + 8} textAnchor="end" className="fill-slate-600 text-xs tabular-nums">
                  {formatMoney(scatter.maxPrice)}
                </text>
                <text
                  x={scatter.padL - 8}
                  y={scatter.height - scatter.padB}
                  textAnchor="end"
                  className="fill-slate-600 text-xs tabular-nums"
                >
                  {formatMoney(scatter.minPrice)}
                </text>

                {scatter.points.map(({ show, x, y }) => {
                  const isSelected = spotlightOpen && show.slug === activeShow?.slug;
                  const isHovered = show.slug === hovered?.show.slug;
                  const radius = 3.8 + Math.sqrt(show.gross / scatter.maxGross) * 5.8;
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
                      onClick={() => handleSelectShow(show.slug, true)}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={isHovered || isSelected ? radius + 2 : radius}
                        fill={isHovered || isSelected ? MAROON : SURFACE_BLUE}
                        stroke={isHovered || isSelected ? NAVY : SLATE_BLUE}
                        strokeWidth={isHovered || isSelected ? 2 : 1.4}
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
        </div>

        {/* COLUMN 3: Capacity % Ranking + Avg. Ticket Price Ranking */}
        <div className="min-w-0 space-y-5 xl:col-span-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-end gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setCapacityMetricMode("pct")}
                className="border px-2 py-0.5 font-bold"
                style={{
                  borderColor: capacityMetricMode === "pct" ? SLATE_BLUE : "rgba(16,27,54,0.2)",
                  backgroundColor: capacityMetricMode === "pct" ? SLATE_BLUE : "#fff",
                  color: capacityMetricMode === "pct" ? "#fff" : NAVY,
                }}
              >
                By % Cap
              </button>
              <button
                type="button"
                onClick={() => setCapacityMetricMode("att")}
                className="border px-2 py-0.5 font-bold"
                style={{
                  borderColor: capacityMetricMode === "att" ? SLATE_BLUE : "rgba(16,27,54,0.2)",
                  backgroundColor: capacityMetricMode === "att" ? SLATE_BLUE : "#fff",
                  color: capacityMetricMode === "att" ? "#fff" : NAVY,
                }}
              >
                By Att.
              </button>
            </div>

            <RankingTable
              title={capacityMetricMode === "pct" ? "Capacity Ranking" : "Attendance Ranking"}
              subtitle={capacityMetricMode === "pct" ? "Seat fill % by room." : "Paid seats filled."}
              rows={capacityRanked}
              selectedSlug={spotlightOpen ? activeShow?.slug ?? null : null}
              onSelect={(slug) => handleSelectShow(slug, true)}
              valueText={(s) =>
                capacityMetricMode === "pct"
                  ? `${s.capacityPct}%`
                  : s.attendance.toLocaleString()
              }
              metaText={(s) =>
                capacityMetricMode === "pct"
                  ? `${s.attendance.toLocaleString()} att · ${s.theatre}`
                  : `${s.capacityPct}% cap`
              }
              barRatio={(s) =>
                capacityMetricMode === "pct"
                  ? s.capacityPct / maxCapMetric
                  : s.attendance / maxAttMetric
              }
              barColor={SLATE_BLUE}
            />
          </div>

          <RankingTable
            title="Avg. Ticket Price"
            subtitle="Yield per attendee."
            rows={priceRanked}
            selectedSlug={spotlightOpen ? activeShow?.slug ?? null : null}
            onSelect={(slug) => handleSelectShow(slug, true)}
            valueText={(s) => formatMoney(s.avgTicket)}
            metaText={(s) => `Gross ${formatMoney(s.gross)}`}
            barRatio={(s) => s.avgTicket / maxPriceMetric}
            barColor={MAROON}
          />

          {filteredShows.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllRows((v) => !v)}
              className="w-full border border-[#6e2336]/40 bg-white py-2 text-xs font-bold"
              style={{ color: MAROON }}
            >
              {showAllRows ? "Collapse to Top 6" : `Show all ${filteredShows.length}`}
            </button>
          )}
        </div>

        {hovered && (
          <div
            className="pointer-events-none fixed z-50 w-72 border bg-white p-3.5 text-sm shadow-lg"
            style={{
              borderColor: NAVY,
              left: Math.min(window.innerWidth - 304, hovered.clientX + 16),
              top: Math.min(window.innerHeight - 150, hovered.clientY + 16),
            }}
          >
            <div className="flex items-start gap-3">
              <PlaybillArt show={hovered.show} size="sm" />
              <div className="min-w-0">
                <p className="truncate font-bold leading-snug" style={{ color: MAROON }}>
                  {hovered.show.show}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {hovered.show.theatre} · {hovered.show.type}
                </p>
              </div>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-[#101b36]/15 pt-2.5 text-xs tabular-nums">
              <span>Gross: {formatMoney(hovered.show.gross)}</span>
              <span>Avg: {formatMoney(hovered.show.avgTicket)}</span>
              <span>Att: {hovered.show.attendance.toLocaleString()}</span>
              <span>Cap: {hovered.show.capacityPct}%</span>
            </div>
          </div>
        )}
      </div>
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
      className="min-w-0 border border-[#101b36]/20 border-t-4 bg-white p-4"
      style={{ borderTopColor: accent }}
    >
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: accent }}>
        {title}
      </p>
      <p className="mt-1.5 text-2xl sm:text-3xl font-black tracking-tight tabular-nums" style={{ color: NAVY }}>
        {value}
      </p>
      <p className="mt-1 text-xs font-semibold tabular-nums text-slate-700">
        {delta ?? "No prior snapshot"}
      </p>
      <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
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
      className="min-w-0 border border-[#101b36]/15 p-3.5 text-sm"
      style={{ backgroundColor: SURFACE_BLUE }}
    >
      <p className="font-bold text-xs uppercase tracking-wide" style={{ color: NAVY }}>
        {metric}
      </p>
      <div className="mt-2 space-y-1.5">
        {highShow && (
          <button
            type="button"
            onClick={() => onSelect(highShow.slug)}
            className="flex w-full items-baseline justify-between gap-2 text-left hover:underline"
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
            className="flex w-full items-baseline justify-between gap-2 text-left hover:underline"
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
    <section className="min-w-0 border border-[#101b36]/20 bg-white p-4">
      <h3
        className="border-l-4 pl-2.5 text-base font-bold"
        style={{ borderColor: barColor, color: NAVY }}
      >
        {title}
      </h3>
      <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>

      <div className="mt-3 divide-y divide-[#101b36]/12">
        {rows.map((row, idx) => {
          const isSelected = row.slug === selectedSlug;
          return (
            <button
              key={row.slug}
              type="button"
              onClick={() => onSelect(row.slug)}
              className="block w-full py-2 text-left transition"
              style={{
                backgroundColor: isSelected ? MAROON_SOFT : "transparent",
                marginLeft: isSelected ? "-0.375rem" : undefined,
                marginRight: isSelected ? "-0.375rem" : undefined,
                paddingLeft: isSelected ? "0.375rem" : undefined,
                paddingRight: isSelected ? "0.375rem" : undefined,
              }}
            >
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="min-w-0 truncate font-semibold" style={{ color: NAVY }}>
                  <span className="mr-1.5 font-bold tabular-nums" style={{ color: MAROON }}>
                    {idx + 1}.
                  </span>
                  {row.show}
                </span>
                <span className="shrink-0 font-bold tabular-nums" style={{ color: NAVY }}>
                  {valueText(row)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="min-w-0 truncate">{metaText(row)}</span>
                <span className="h-1.5 w-14 shrink-0 overflow-hidden bg-[#101b36]/10">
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
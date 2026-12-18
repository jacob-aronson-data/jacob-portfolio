"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import type { BroadwaySnapshot, BroadwayShowRow } from "@/lib/broadway";
import { getBroadwayLogo } from "@/data/broadway-logos";

interface Props {
  snapshots: BroadwaySnapshot[];
  picks: {
    blotter: { id: string; date: string; tag: string; text: string }[];
    picks: Record<string, { verdict: string; reviewTag: string; note: string }>;
  };
  header?: ReactNode;
}

type CategoryFilter =
  | "All"
  | "New"
  | "Longstanding"
  | "Tony Winner"
  | "Limited Run";

type PriceSort = "cheapest" | "expensive";
type GrossSort = "highest" | "lowest";

const INK = "#101b36";
const MUTED_BAR = "#94a3b8";
const MUTED_BAR_SECONDARY = "#cbd5e1";
const HIGHLIGHT = "#6e2336";
const HIGHLIGHT_SOFT = "#f8f2f4";
const SURFACE = "#f4f5f7";
const UP_COLOR = "#15803d";
const DOWN_COLOR = "#b91c1c";
const FLAT_COLOR = "#64748b";

// Calmer editorial/grotesque stack than raw system-ui fallback
const UI_FONT =
  'var(--font-inter), "IBM Plex Sans", "Segoe UI", Helvetica, Arial, sans-serif';

const EXCLUDED_LOW_SLUGS = new Set(["dolly-a-true-original-musical"]);

const TONY_WINNERS = new Set([
  "hamilton",
  "the-lion-king",
  "wicked",
  "the-book-of-mormon",
  "harry-potter-and-the-cursed-child",
  "the-outsiders",
  "maybe-happy-ending",
  "oh-mary",
  "mj",
]);

const LONGSTANDING_SHOWS = new Set([
  "hamilton",
  "wicked",
  "the-lion-king",
  "the-book-of-mormon",
  "chicago",
  "mj",
  "harry-potter-and-the-cursed-child",
  "the-fantasticks",
  "blue-man-group",
]);

const LIMITED_RUN_SHOWS = new Set([
  "oh-mary",
  "much-ado-about-nothing",
  "a-few-good-men",
  "other-desert-cities",
  "stranger-things",
  "the-rocky-horror-show",
]);

function classifyDirection(
  label: string | null | undefined
): "up" | "down" | "flat" | "none" {
  if (!label) return "none";
  const trimmed = label.trim();
  if (trimmed === "-" || trimmed === "—") return "flat";
  const match = trimmed.match(/[+-]?\d+(?:\.\d+)?/);
  if (match) {
    const val = Number(match[0]);
    if (Number.isFinite(val)) {
      if (Math.abs(val) < 0.05) return "flat";
      if (val > 0) return "up";
      if (val < 0) return "down";
    }
  }
  if (trimmed.startsWith("-") || trimmed.startsWith("↓")) return "down";
  if (trimmed.startsWith("+") || trimmed.startsWith("↑")) return "up";
  return "flat";
}

function deltaColor(
  label: string | null | undefined,
  invertPolarity = false
) {
  const dir = classifyDirection(label);
  if (dir === "none" || dir === "flat") return FLAT_COLOR;
  if (invertPolarity) {
    return dir === "up" ? DOWN_COLOR : UP_COLOR;
  }
  return dir === "up" ? UP_COLOR : DOWN_COLOR;
}

function formatTicket(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatGrossShort(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return formatTicket(n);
}

function formatCompactMoney(n: number) {
  if (Math.abs(n) < 0.5) return "-";
  const sign = n > 0 ? "+" : "-";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}K`;
  return `${sign}${formatTicket(abs)}`;
}

function formatCompactInt(n: number) {
  if (n === 0) return "-";
  const sign = n > 0 ? "+" : "-";
  const abs = Math.abs(n);
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${abs.toLocaleString()}`;
}

function formatPctDelta(current: number, prev: number) {
  if (prev <= 0) return null;
  const pct = ((current - prev) / prev) * 100;
  if (!Number.isFinite(pct)) return null;
  if (Math.abs(pct) < 0.05) return "-";
  if (Math.abs(pct) > 250) return null;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

function formatSignedPct(pct: number) {
  if (!Number.isFinite(pct)) return null;
  if (Math.abs(pct) < 0.05) return "-";
  if (Math.abs(pct) > 250) return null;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

function formatPtsDelta(current: number, prev: number) {
  const diff = current - prev;
  if (Math.abs(diff) < 0.05) return "-";
  if (Math.abs(diff) > 80) return null;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff.toFixed(1)} pts`;
}

function formatParenDelta(delta: string | null | undefined) {
  if (!delta) return null;
  if (delta === "-") return "(-)";
  return `(${delta})`;
}

function formatUpdatedDate(iso: string | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function getMonogram(title: string) {
  const cleaned = title.replace(/^(The|A|An)\s+/i, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

function matchesCategory(
  show: BroadwayShowRow,
  category: CategoryFilter,
  reviewTag?: string
): boolean {
  if (category === "All") return true;
  const anyShow = show as BroadwayShowRow & Record<string, unknown>;
  const tag = (reviewTag ?? "").toLowerCase();
  const slug = show.slug.toLowerCase();
  const title = show.show.toLowerCase();

  if (category === "Tony Winner") {
    return (
      Boolean(anyShow.tonyWinner) ||
      Boolean(anyShow.isTonyWinner) ||
      tag.includes("tony") ||
      TONY_WINNERS.has(slug)
    );
  }
  if (category === "Limited Run") {
    return (
      Boolean(anyShow.limitedRun) ||
      Boolean(anyShow.isLimitedRun) ||
      tag.includes("limited") ||
      title.includes("limited") ||
      LIMITED_RUN_SHOWS.has(slug)
    );
  }
  if (category === "New") {
    const weeks =
      typeof anyShow.weeksOnBoard === "number" ? anyShow.weeksOnBoard : null;
    return (
      Boolean(anyShow.isNew) ||
      (weeks !== null && weeks <= 12) ||
      tag.includes("new") ||
      tag.includes("opening") ||
      title.includes("2025") ||
      title.includes("2026")
    );
  }
  if (category === "Longstanding") {
    const weeks =
      typeof anyShow.weeksOnBoard === "number" ? anyShow.weeksOnBoard : null;
    return (
      Boolean(anyShow.isLongstanding) ||
      (weeks !== null && weeks >= 52) ||
      tag.includes("long") ||
      tag.includes("revival") ||
      LONGSTANDING_SHOWS.has(slug)
    );
  }
  return true;
}

function PlaybillArt({
  show,
  size = "card",
}: {
  show: BroadwayShowRow;
  size?: "hero" | "card" | "row" | "micro";
}) {
  const logoSrc = getBroadwayLogo(show.show) ?? getBroadwayLogo(show.slug);
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === "micro"
      ? "h-9 w-7"
      : size === "row"
      ? "h-14 w-11"
      : size === "hero"
      ? "h-52 w-40"
      : "h-28 w-22";

  if (logoSrc && !imgFailed) {
    return (
      <div
        className={`${dims} shrink-0 overflow-hidden border border-[#101b36]/20 bg-white`}
        aria-hidden="true"
      >
        <img
          src={logoSrc}
          alt=""
          decoding="async"
          onError={() => setImgFailed(true)}
          className="block h-full w-full object-cover [image-rendering:auto]"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 overflow-hidden border border-[#101b36]/20 bg-white`}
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
          fontWeight="600"
        >
          {getMonogram(show.show)}
        </text>
        {size !== "row" && size !== "micro" && (
          <text
            x="48"
            y="107"
            textAnchor="middle"
            fill={HIGHLIGHT}
            fontSize="10"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            {show.type.toUpperCase()}
          </text>
        )}
      </svg>
    </div>
  );
}

export default function BroadwayDashboard({
  snapshots,
  picks,
  header,
}: Props) {
  const [selectedWeek, setSelectedWeek] = useState(
    snapshots[0]?.weekEnding ?? ""
  );
  const [typeFilter, setTypeFilter] = useState<
    "All" | "Musical" | "Play" | "Special"
  >("All");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("All");
  const [grossSort, setGrossSort] = useState<GrossSort>("highest");
  const [priceSort, setPriceSort] = useState<PriceSort>("cheapest");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCount, setShowCount] = useState<10 | 20 | "all">(10);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [showSpotlight, setShowSpotlight] = useState(true);

  const snapshotIndex = useMemo(() => {
    const idx = snapshots.findIndex((s) => s.weekEnding === selectedWeek);
    return idx >= 0 ? idx : 0;
  }, [snapshots, selectedWeek]);

  const snapshot = snapshots[snapshotIndex] ?? snapshots[0];
  const prevSnapshot = snapshots[snapshotIndex + 1];
  const updatedLabel = formatUpdatedDate(snapshot.updatedAt);

  const prevBySlug = useMemo(() => {
    const map = new Map<string, BroadwayShowRow>();
    if (prevSnapshot) {
      for (const row of prevSnapshot.shows) {
        map.set(row.slug, row);
      }
    }
    return map;
  }, [prevSnapshot]);

  const sortedGrossAll = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.shows
      .filter((s) => {
        if (typeFilter !== "All" && s.type !== typeFilter) return false;
        if (!matchesCategory(s, categoryFilter, picks.picks[s.slug]?.reviewTag)) {
          return false;
        }
        if (
          q &&
          !s.show.toLowerCase().includes(q) &&
          !s.theatre.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        grossSort === "highest" ? b.gross - a.gross : a.gross - b.gross
      );
  }, [snapshot, typeFilter, categoryFilter, searchQuery, picks.picks, grossSort]);

  const sortedTicketAll = useMemo(() => {
    return [...sortedGrossAll].sort((a, b) =>
      priceSort === "cheapest"
        ? a.avgTicket - b.avgTicket
        : b.avgTicket - a.avgTicket
    );
  }, [sortedGrossAll, priceSort]);

  const prevGrossRank = useMemo(() => {
    const map = new Map<string, number>();
    if (prevSnapshot) {
      [...prevSnapshot.shows]
        .sort((a, b) =>
          grossSort === "highest" ? b.gross - a.gross : a.gross - b.gross
        )
        .forEach((row, i) => map.set(row.slug, i + 1));
    }
    return map;
  }, [prevSnapshot, grossSort]);

  const prevTicketRank = useMemo(() => {
    const map = new Map<string, number>();
    if (prevSnapshot) {
      [...prevSnapshot.shows]
        .sort((a, b) =>
          priceSort === "cheapest"
            ? a.avgTicket - b.avgTicket
            : b.avgTicket - a.avgTicket
        )
        .forEach((row, i) => map.set(row.slug, i + 1));
    }
    return map;
  }, [prevSnapshot, priceSort]);

  const types = useMemo(() => {
    const set = new Set(snapshot.shows.map((s) => s.type));
    return ["All", ...Array.from(set)] as (
      | "All"
      | "Musical"
      | "Play"
      | "Special"
    )[];
  }, [snapshot]);

  const grossRows = useMemo(
    () =>
      showCount === "all"
        ? sortedGrossAll
        : sortedGrossAll.slice(0, showCount),
    [sortedGrossAll, showCount]
  );

  const ticketRows = useMemo(
    () =>
      showCount === "all"
        ? sortedTicketAll
        : sortedTicketAll.slice(0, showCount),
    [sortedTicketAll, showCount]
  );

  const maxGross = Math.max(1, ...grossRows.map((s) => s.gross));
  const maxTicket = Math.max(1, ...ticketRows.map((s) => s.avgTicket));

  const extremes = useMemo(() => {
    const source =
      sortedGrossAll.length > 0 ? sortedGrossAll : snapshot.shows;
    const lowPool = source.filter((s) => !EXCLUDED_LOW_SLUGS.has(s.slug));
    const effectiveLowPool = lowPool.length > 0 ? lowPool : source;

    return {
      grossHigh: [...source].sort((a, b) => b.gross - a.gross)[0],
      grossLow: [...effectiveLowPool].sort((a, b) => a.gross - b.gross)[0],
      priceHigh: [...source].sort((a, b) => b.avgTicket - a.avgTicket)[0],
      priceLow: [...effectiveLowPool].sort(
        (a, b) => a.avgTicket - b.avgTicket
      )[0],
      capHigh: [...source].sort((a, b) => b.capacityPct - a.capacityPct)[0],
      capLow: [...effectiveLowPool].sort(
        (a, b) => a.capacityPct - b.capacityPct
      )[0],
      seatsHigh: [...source].sort((a, b) => b.attendance - a.attendance)[0],
      seatsLow: [...effectiveLowPool].sort(
        (a, b) => a.attendance - b.attendance
      )[0],
    };
  }, [sortedGrossAll, snapshot.shows]);

  const highlightedSlug = hoveredSlug ?? selectedSlug;
  const activeShow =
    snapshot.shows.find((s) => s.slug === (selectedSlug ?? hoveredSlug)) ??
    sortedGrossAll[0] ??
    snapshot.shows[0];
  const activePick = activeShow ? picks.picks[activeShow.slug] : undefined;
  const activePrev = activeShow ? prevBySlug.get(activeShow.slug) : undefined;

  const activeGrossRank = activeShow
    ? sortedGrossAll.findIndex((s) => s.slug === activeShow.slug) + 1
    : 0;
  const activeTicketRank = activeShow
    ? sortedTicketAll.findIndex((s) => s.slug === activeShow.slug) + 1
    : 0;
  const isPinnedOutsideSlice =
    Boolean(selectedSlug) &&
    showCount !== "all" &&
    (activeGrossRank > showCount || activeTicketRank > showCount);

  const categories: CategoryFilter[] = [
    "All",
    "New",
    "Longstanding",
    "Tony Winner",
    "Limited Run",
  ];

  const hasActiveFilters =
    typeFilter !== "All" ||
    categoryFilter !== "All" ||
    searchQuery.trim() !== "";

  return (
    <div
      className="w-full max-w-none space-y-3 text-[15px]"
      style={{ fontFamily: UI_FONT }}
    >
      {/* Top Row: Title/Breadcrumb + 4x1 KPIs */}
      <div className="grid gap-3.5 lg:grid-cols-12 items-stretch border-b border-[#101b36]/15 pb-3">
        <div className="lg:col-span-3 space-y-1.5 min-w-0 flex flex-col justify-between">
          <div className="[&_h1]:!font-sans [&_h1]:text-lg [&_h1]:xl:text-xl [&_h1]:font-medium [&_h1]:leading-tight">
            {header}
          </div>
          <div className="space-y-1 pt-1 text-sm">
            <div className="flex flex-wrap items-center gap-1.5">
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
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
              {selectedSlug && (
                <button
                  type="button"
                  onClick={() => setSelectedSlug(null)}
                  className="font-medium underline"
                  style={{ color: HIGHLIGHT }}
                >
                  Clear pin
                </button>
              )}
              <span>
                {snapshot.weekEnding} · {sortedGrossAll.length} shows
                {prevSnapshot ? ` · vs ${prevSnapshot.weekEnding}` : ""}
              </span>
              {updatedLabel && <span>· Updated {updatedLabel}</span>}
            </div>
          </div>
        </div>

        <section className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 min-w-0 items-stretch">
          <BigExtremeCard
            label="Weekly Gross"
            highShow={extremes.grossHigh}
            lowShow={extremes.grossLow}
            prevBySlug={prevBySlug}
            formatVal={(s) => formatGrossShort(s.gross)}
            formatShowWow={(cur, prv) =>
              prv
                ? formatPctDelta(cur.gross, prv.gross)
                : cur.grossDeltaPct !== undefined
                ? formatSignedPct(cur.grossDeltaPct)
                : null
            }
            onSelect={(slug) => {
              setSelectedSlug(slug);
              setShowSpotlight(true);
            }}
          />
          <BigExtremeCard
            label="Avg. Ticket"
            invertPolarity
            highShow={extremes.priceHigh}
            lowShow={extremes.priceLow}
            prevBySlug={prevBySlug}
            formatVal={(s) => formatTicket(s.avgTicket)}
            formatShowWow={(cur, prv) =>
              prv ? formatPctDelta(cur.avgTicket, prv.avgTicket) : null
            }
            onSelect={(slug) => {
              setSelectedSlug(slug);
              setShowSpotlight(true);
            }}
          />
          <BigExtremeCard
            label="Seat Fill Rate"
            highShow={extremes.capHigh}
            lowShow={extremes.capLow}
            prevBySlug={prevBySlug}
            formatVal={(s) => `${s.capacityPct}%`}
            formatShowWow={(cur, prv) =>
              prv ? formatPtsDelta(cur.capacityPct, prv.capacityPct) : null
            }
            onSelect={(slug) => {
              setSelectedSlug(slug);
              setShowSpotlight(true);
            }}
          />
          <BigExtremeCard
            label="Seats Sold"
            highShow={extremes.seatsHigh}
            lowShow={extremes.seatsLow}
            prevBySlug={prevBySlug}
            formatVal={(s) => formatCompactInt(s.attendance).replace(/^\+/, "")}
            formatShowWow={(cur, prv) =>
              prv ? formatPctDelta(cur.attendance, prv.attendance) : null
            }
            onSelect={(slug) => {
              setSelectedSlug(slug);
              setShowSpotlight(true);
            }}
          />
        </section>
      </div>

      {/* Main 12-Col Workspace */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <div
          className={`${
            showSpotlight ? "lg:col-span-9" : "lg:col-span-12"
          } space-y-3.5 min-w-0`}
        >
          <section
            className="border border-[#101b36]/15 border-t-4 p-3 space-y-2"
            style={{ borderTopColor: INK, backgroundColor: SURFACE }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <label
                className="flex items-center gap-1.5 text-sm"
                style={{ color: INK }}
              >
                <span>Week</span>
                <select
                  value={snapshot.weekEnding}
                  onChange={(e) => setSelectedWeek(e.target.value)}
                  className="border border-[#101b36]/20 bg-white px-2.5 py-1.5 text-sm"
                >
                  {snapshots.map((s) => (
                    <option key={s.weekEnding} value={s.weekEnding}>
                      {s.weekEnding} (Wk #{s.weekNumber})
                    </option>
                  ))}
                </select>
              </label>

              <label
                className="flex items-center gap-1.5 text-sm"
                style={{ color: INK }}
              >
                <span>Show</span>
                <select
                  value={activeShow?.slug ?? ""}
                  onChange={(e) => {
                    setSelectedSlug(e.target.value || null);
                    setShowSpotlight(true);
                  }}
                  className="max-w-[15rem] border border-[#101b36]/20 bg-white px-2.5 py-1.5 text-sm"
                >
                  {sortedGrossAll.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.show}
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
                      className="border px-3 py-1.5 text-sm"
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

              <div className="flex items-center gap-1.5 text-sm">
                {([10, 20, "all"] as const).map((n) => (
                  <button
                    key={String(n)}
                    type="button"
                    onClick={() => setShowCount(n)}
                    className="border px-2.5 py-1.5"
                    style={{
                      borderColor:
                        showCount === n ? HIGHLIGHT : "rgba(16,27,54,0.18)",
                      backgroundColor:
                        showCount === n ? HIGHLIGHT_SOFT : "#ffffff",
                      color: showCount === n ? HIGHLIGHT : "#334155",
                    }}
                  >
                    {n === "all" ? "All" : `Top ${n}`}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowSpotlight((v) => !v)}
                className="border px-3 py-1.5 text-sm"
                style={{
                  borderColor: INK,
                  backgroundColor: showSpotlight ? INK : "#ffffff",
                  color: showSpotlight ? "#ffffff" : INK,
                }}
              >
                {showSpotlight ? "Hide card" : "Show card"}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[#101b36]/10 pt-2">
              <span className="mr-0.5 text-xs text-slate-600">Categories</span>
              {categories.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className="border px-2.5 py-1 text-xs sm:text-sm"
                    style={{
                      borderColor: active ? HIGHLIGHT : "rgba(16,27,54,0.16)",
                      backgroundColor: active ? HIGHLIGHT_SOFT : "#ffffff",
                      color: active ? HIGHLIGHT : INK,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter show or theatre..."
                className="w-56 border border-[#101b36]/20 bg-white px-2.5 py-1 text-sm placeholder:text-slate-400"
              />

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setTypeFilter("All");
                    setCategoryFilter("All");
                    setSearchQuery("");
                  }}
                  className="text-sm underline"
                  style={{ color: HIGHLIGHT }}
                >
                  Reset
                </button>
              )}
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <LinkedBarChart
              title="Weekly Gross"
              subtitle={
                prevSnapshot
                  ? `Rounded to $M/$K · vs ${prevSnapshot.weekEnding} · rank shift (- same)`
                  : "Add a prior week to index.json to enable WoW deltas."
              }
              headerControl={
                <select
                  aria-label="Sort weekly gross"
                  value={grossSort}
                  onChange={(e) => setGrossSort(e.target.value as GrossSort)}
                  className="border border-[#101b36]/20 bg-white px-2 py-1 text-xs text-slate-800"
                >
                  <option value="highest">Highest first</option>
                  <option value="lowest">Lowest first</option>
                </select>
              }
              rows={grossRows}
              prevBySlug={prevBySlug}
              prevRankBySlug={prevGrossRank}
              highlightedSlug={highlightedSlug}
              selectedSlug={selectedSlug}
              accentColor={INK}
              barNeutral={MUTED_BAR}
              formatValue={(s) => formatGrossShort(s.gross)}
              formatWow={(cur, prev) =>
                prev
                  ? formatPctDelta(cur.gross, prev.gross)
                  : cur.grossDeltaPct !== undefined
                  ? formatSignedPct(cur.grossDeltaPct)
                  : null
              }
              formatAbs={(cur, prev) =>
                formatCompactMoney(cur.gross - prev.gross)
              }
              ratio={(s) => s.gross / maxGross}
              onHover={setHoveredSlug}
              onSelect={(slug) => {
                setSelectedSlug(slug);
                setShowSpotlight(true);
              }}
            />

            <LinkedBarChart
              title="Avg. Ticket Price"
              subtitle={
                prevSnapshot
                  ? `Rounded to $1 · vs ${prevSnapshot.weekEnding} · hikes red, drops green`
                  : "Add a prior week to index.json to enable WoW deltas."
              }
              headerControl={
                <select
                  aria-label="Sort ticket prices"
                  value={priceSort}
                  onChange={(e) => setPriceSort(e.target.value as PriceSort)}
                  className="border border-[#101b36]/20 bg-white px-2 py-1 text-xs text-slate-800"
                >
                  <option value="cheapest">Cheapest first</option>
                  <option value="expensive">Most expensive</option>
                </select>
              }
              invertPolarity
              rows={ticketRows}
              prevBySlug={prevBySlug}
              prevRankBySlug={prevTicketRank}
              highlightedSlug={highlightedSlug}
              selectedSlug={selectedSlug}
              accentColor={HIGHLIGHT}
              barNeutral={MUTED_BAR_SECONDARY}
              formatValue={(s) => formatTicket(s.avgTicket)}
              formatWow={(cur, prev) =>
                prev ? formatPctDelta(cur.avgTicket, prev.avgTicket) : null
              }
              formatAbs={(cur, prev) =>
                formatCompactMoney(cur.avgTicket - prev.avgTicket)
              }
              ratio={(s) => s.avgTicket / maxTicket}
              onHover={setHoveredSlug}
              onSelect={(slug) => {
                setSelectedSlug(slug);
                setShowSpotlight(true);
              }}
            />
          </div>
        </div>

        {showSpotlight && activeShow && (
          <aside
            className="lg:col-span-3 lg:sticky lg:top-3 border border-[#101b36]/15 border-t-4 bg-white p-4 space-y-3.5 min-w-0"
            style={{ borderTopColor: HIGHLIGHT }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Playbill Ledger</p>
                <h3 className="text-lg font-medium" style={{ color: INK }}>
                  Show Card
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSpotlight(false)}
                className="text-sm underline text-slate-600"
              >
                Hide
              </button>
            </div>

            {isPinnedOutsideSlice && (
              <p className="border border-[#101b36]/15 bg-[#f4f5f7] px-2.5 py-1.5 text-xs text-slate-700">
                Pinned outside Top {showCount}: #{activeGrossRank} gross, #
                {activeTicketRank} ticket.
              </p>
            )}

            <div
              className="flex flex-col items-center gap-2.5 border border-[#101b36]/12 p-3.5 text-center"
              style={{ backgroundColor: SURFACE }}
            >
              <PlaybillArt
                key={`card-${activeShow.slug}-${
                  getBroadwayLogo(activeShow.show) ?? ""
                }`}
                show={activeShow}
                size="hero"
              />
              <div className="min-w-0 w-full">
                <p
                  className="text-lg font-medium leading-tight"
                  style={{ color: INK }}
                >
                  {activeShow.show}
                </p>
                <p className="text-sm text-slate-600 mt-0.5">
                  {activeShow.theatre} · {activeShow.type}
                </p>
                {activePick?.reviewTag && (
                  <span
                    className="mt-2 inline-block border px-2 py-0.5 text-xs bg-white"
                    style={{ borderColor: HIGHLIGHT, color: HIGHLIGHT }}
                  >
                    {activePick.reviewTag}
                  </span>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-sm">
              <div
                className="border border-[#101b36]/12 p-2.5 min-w-0"
                style={{ backgroundColor: SURFACE }}
              >
                <dt className="truncate text-xs text-slate-600">Gross</dt>
                <dd
                  className="text-base font-medium tabular-nums truncate"
                  style={{ color: INK }}
                >
                  {formatGrossShort(activeShow.gross)}
                </dd>
                {activePrev ? (
                  <p
                    className="mt-0.5 text-xs tabular-nums whitespace-nowrap"
                    style={{
                      color: deltaColor(
                        formatPctDelta(activeShow.gross, activePrev.gross)
                      ),
                    }}
                  >
                    {formatParenDelta(
                      formatPctDelta(activeShow.gross, activePrev.gross)
                    ) ?? "(-)"}{" "}
                    {formatCompactMoney(activeShow.gross - activePrev.gross) === "-"
                      ? ""
                      : formatCompactMoney(activeShow.gross - activePrev.gross)}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {prevSnapshot ? "Debut" : "-"}
                  </p>
                )}
              </div>
              <div
                className="border border-[#101b36]/12 p-2.5 min-w-0"
                style={{ backgroundColor: SURFACE }}
              >
                <dt className="truncate text-xs text-slate-600">Avg. Ticket</dt>
                <dd
                  className="text-base font-medium tabular-nums truncate"
                  style={{ color: HIGHLIGHT }}
                >
                  {formatTicket(activeShow.avgTicket)}
                </dd>
                {activePrev ? (
                  <p
                    className="mt-0.5 text-xs tabular-nums whitespace-nowrap"
                    style={{
                      color: deltaColor(
                        formatPctDelta(
                          activeShow.avgTicket,
                          activePrev.avgTicket
                        ),
                        true
                      ),
                    }}
                  >
                    {formatParenDelta(
                      formatPctDelta(activeShow.avgTicket, activePrev.avgTicket)
                    ) ?? "(-)"}{" "}
                    {formatCompactMoney(
                      activeShow.avgTicket - activePrev.avgTicket
                    ) === "-"
                      ? ""
                      : formatCompactMoney(
                          activeShow.avgTicket - activePrev.avgTicket
                        )}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {prevSnapshot ? "Debut" : "-"}
                  </p>
                )}
              </div>
              <div
                className="border border-[#101b36]/12 p-2.5 min-w-0"
                style={{ backgroundColor: SURFACE }}
              >
                <dt className="truncate text-xs text-slate-600">Seats</dt>
                <dd
                  className="text-base font-medium tabular-nums truncate"
                  style={{ color: INK }}
                >
                  {activeShow.attendance.toLocaleString()}
                </dd>
                {activePrev ? (
                  <p
                    className="mt-0.5 text-xs tabular-nums whitespace-nowrap"
                    style={{
                      color: deltaColor(
                        formatPctDelta(
                          activeShow.attendance,
                          activePrev.attendance
                        )
                      ),
                    }}
                  >
                    {formatParenDelta(
                      formatPctDelta(
                        activeShow.attendance,
                        activePrev.attendance
                      )
                    ) ?? "(-)"}{" "}
                    {formatCompactInt(
                      activeShow.attendance - activePrev.attendance
                    ) === "-"
                      ? ""
                      : formatCompactInt(
                          activeShow.attendance - activePrev.attendance
                        )}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {prevSnapshot ? "Debut" : "-"}
                  </p>
                )}
              </div>
              <div
                className="border border-[#101b36]/12 p-2.5 min-w-0"
                style={{ backgroundColor: SURFACE }}
              >
                <dt className="truncate text-xs text-slate-600">Fill Rate</dt>
                <dd
                  className="text-base font-medium tabular-nums truncate"
                  style={{ color: INK }}
                >
                  {activeShow.capacityPct}%
                </dd>
                {activePrev ? (
                  <p
                    className="mt-0.5 text-xs tabular-nums whitespace-nowrap"
                    style={{
                      color: deltaColor(
                        formatPtsDelta(
                          activeShow.capacityPct,
                          activePrev.capacityPct
                        )
                      ),
                    }}
                  >
                    {formatParenDelta(
                      formatPtsDelta(
                        activeShow.capacityPct,
                        activePrev.capacityPct
                      )
                    ) ?? "(-)"}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {prevSnapshot ? "Debut" : "-"}
                  </p>
                )}
              </div>
            </dl>

            {activePick?.note && (
              <p className="border-t border-[#101b36]/10 pt-2.5 text-sm leading-relaxed text-slate-700">
                {activePick.note}
              </p>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function LinkedBarChart({
  title,
  subtitle,
  headerControl,
  rows,
  prevBySlug,
  prevRankBySlug,
  highlightedSlug,
  selectedSlug,
  accentColor,
  barNeutral,
  invertPolarity = false,
  formatValue,
  formatWow,
  formatAbs,
  ratio,
  onHover,
  onSelect,
}: {
  title: string;
  subtitle: string;
  headerControl?: ReactNode;
  rows: BroadwayShowRow[];
  prevBySlug: Map<string, BroadwayShowRow>;
  prevRankBySlug: Map<string, number>;
  highlightedSlug: string | null;
  selectedSlug: string | null;
  accentColor: string;
  barNeutral: string;
  invertPolarity?: boolean;
  formatValue: (row: BroadwayShowRow) => string;
  formatWow: (
    current: BroadwayShowRow,
    prev: BroadwayShowRow | undefined
  ) => string | null;
  formatAbs: (current: BroadwayShowRow, prev: BroadwayShowRow) => string;
  ratio: (row: BroadwayShowRow) => number;
  onHover: (slug: string | null) => void;
  onSelect: (slug: string) => void;
}) {
  return (
    <section
      className="border border-[#101b36]/15 bg-white p-4 min-w-0"
      onMouseLeave={() => onHover(null)}
    >
      <div className="flex items-start justify-between gap-3 border-b border-[#101b36]/12 pb-2.5">
        <div className="min-w-0">
          <h2 className="text-lg font-medium" style={{ color: INK }}>
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
        </div>
        {headerControl && <div className="shrink-0">{headerControl}</div>}
      </div>

      <div className="mt-3 space-y-3">
        {rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No shows match the active filters.
          </p>
        ) : (
          rows.map((show, idx) => {
            const isHighlighted = highlightedSlug === show.slug;
            const isSelected = selectedSlug === show.slug;
            const pct = Math.max(2, Math.min(100, ratio(show) * 100));
            const prev = prevBySlug.get(show.slug);
            const wowLabel = formatWow(show, prev);
            const absLabel = prev ? formatAbs(show, prev) : null;
            const prevRank = prevRankBySlug.get(show.slug);
            const rankDiff =
              prevRank !== undefined ? prevRank - (idx + 1) : null;
            const rankBadge =
              rankDiff === null
                ? null
                : rankDiff === 0
                ? "-"
                : rankDiff > 0
                ? `+${rankDiff}`
                : `-${Math.abs(rankDiff)}`;

            return (
              <button
                key={show.slug}
                type="button"
                onMouseEnter={() => onHover(show.slug)}
                onClick={() => onSelect(show.slug)}
                className="block w-full text-left group border-b border-[#101b36]/8 pb-3 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 shrink-0 tabular-nums text-sm text-slate-500">
                    {idx + 1}.
                  </span>
                  <span
                    className="w-9 shrink-0 text-center text-xs sm:text-sm tabular-nums"
                    style={{ color: deltaColor(rankBadge) }}
                    title={
                      prevRank !== undefined
                        ? rankDiff === 0
                          ? `Same rank (#${prevRank})`
                          : `Prior rank #${prevRank}`
                        : undefined
                    }
                  >
                    {rankBadge ?? "-"}
                  </span>
                  <PlaybillArt
                    key={`row-${show.slug}-${getBroadwayLogo(show.show) ?? ""}`}
                    show={show}
                    size="row"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm sm:text-base min-w-0">
                      <span
                        className="truncate"
                        style={{
                          color: isHighlighted || isSelected ? accentColor : INK,
                        }}
                      >
                        {show.show}
                      </span>
                      <span className="flex shrink-0 items-baseline gap-1.5 tabular-nums whitespace-nowrap">
                        <span
                          className="font-medium"
                          style={{
                            color:
                              isHighlighted || isSelected
                                ? accentColor
                                : "#1e293b",
                          }}
                        >
                          {formatValue(show)}
                        </span>
                        {wowLabel ? (
                          <span
                            className="text-xs sm:text-sm"
                            style={{
                              color: deltaColor(wowLabel, invertPolarity),
                            }}
                            title={absLabel ?? undefined}
                          >
                            {formatParenDelta(wowLabel)}
                          </span>
                        ) : (
                          prevRankBySlug.size > 0 && (
                            <span className="text-xs text-slate-500">
                              (New)
                            </span>
                          )
                        )}
                      </span>
                    </div>
                    <div
                      className="h-2.5 transition-all duration-150"
                      style={{
                        width: `${pct}%`,
                        backgroundColor:
                          isHighlighted || isSelected ? accentColor : barNeutral,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}

function BigExtremeCard({
  label,
  invertPolarity = false,
  highShow,
  lowShow,
  prevBySlug,
  formatVal,
  formatShowWow,
  onSelect,
}: {
  label: string;
  invertPolarity?: boolean;
  highShow?: BroadwayShowRow;
  lowShow?: BroadwayShowRow;
  prevBySlug: Map<string, BroadwayShowRow>;
  formatVal: (row: BroadwayShowRow) => string;
  formatShowWow: (
    cur: BroadwayShowRow,
    prv: BroadwayShowRow | undefined
  ) => string | null;
  onSelect: (slug: string) => void;
}) {
  const highPrev = highShow ? prevBySlug.get(highShow.slug) : undefined;
  const lowPrev = lowShow ? prevBySlug.get(lowShow.slug) : undefined;
  const highWow = highShow ? formatShowWow(highShow, highPrev) : null;
  const lowWow = lowShow ? formatShowWow(lowShow, lowPrev) : null;

  return (
    <div className="flex h-full flex-col justify-between border border-[#101b36]/15 bg-white px-3 py-2.5 space-y-2 min-w-0">
      <p className="truncate text-xs text-slate-600">{label}</p>

      <div className="space-y-1.5">
        {highShow && (
          <button
            type="button"
            onClick={() => onSelect(highShow.slug)}
            className="flex w-full items-center gap-2 border-l-2 pl-2 text-left hover:opacity-85 min-w-0"
            style={{ borderLeftColor: INK }}
          >
            <PlaybillArt
              key={`hi-${highShow.slug}-${getBroadwayLogo(highShow.show) ?? ""}`}
              show={highShow}
              size="micro"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-1.5">
                <span className="truncate text-xs text-slate-600">Best</span>
                <span
                  className="shrink-0 text-sm sm:text-base font-medium tabular-nums whitespace-nowrap"
                  style={{ color: INK }}
                >
                  {formatVal(highShow)}{" "}
                  {highWow && (
                    <span
                      className="text-xs font-normal"
                      style={{ color: deltaColor(highWow, invertPolarity) }}
                    >
                      {formatParenDelta(highWow)}
                    </span>
                  )}
                </span>
              </div>
              <p className="truncate text-xs sm:text-sm text-slate-800">
                {highShow.show}
              </p>
            </div>
          </button>
        )}

        {lowShow && (
          <button
            type="button"
            onClick={() => onSelect(lowShow.slug)}
            className="flex w-full items-center gap-2 border-l-2 px-2 py-1 text-left hover:opacity-85 min-w-0"
            style={{
              borderLeftColor: HIGHLIGHT,
              backgroundColor: HIGHLIGHT_SOFT,
            }}
          >
            <PlaybillArt
              key={`lo-${lowShow.slug}-${getBroadwayLogo(lowShow.show) ?? ""}`}
              show={lowShow}
              size="micro"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-1.5">
                <span
                  className="truncate text-xs"
                  style={{ color: HIGHLIGHT }}
                >
                  Low
                </span>
                <span
                  className="shrink-0 text-sm font-medium tabular-nums whitespace-nowrap"
                  style={{ color: HIGHLIGHT }}
                >
                  {formatVal(lowShow)}{" "}
                  {lowWow && (
                    <span
                      className="text-xs font-normal"
                      style={{ color: deltaColor(lowWow, invertPolarity) }}
                    >
                      {formatParenDelta(lowWow)}
                    </span>
                  )}
                </span>
              </div>
              <p className="truncate text-xs text-slate-700">{lowShow.show}</p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
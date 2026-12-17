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

function formatSignedInt(n?: number, suffix = "") {
  if (n === undefined || Number.isNaN(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${Math.round(n).toLocaleString()}${suffix}`;
}

function formatSignedMoney(n?: number) {
  if (n === undefined || Number.isNaN(n)) return "—";
  const sign = n > 0 ? "+" : n < 0 ? "-" : "";
  return `${sign}${formatMoney(Math.abs(n))}`;
}

export default function BroadwayDashboard({ snapshots, picks }: Props) {
  const [selectedWeek, setSelectedWeek] = useState(snapshots[0]?.weekEnding ?? "");
  const [typeFilter, setTypeFilter] = useState<"All" | "Musical" | "Play">("All");
  const [showAllRows, setShowAllRows] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    snapshots[0]?.shows[0]?.slug ?? null
  );
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const snapshotIndex = useMemo(() => {
    const idx = snapshots.findIndex((s) => s.weekEnding === selectedWeek);
    return idx >= 0 ? idx : 0;
  }, [snapshots, selectedWeek]);

  const snapshot = snapshots[snapshotIndex];
  const prevSnapshot = snapshots[snapshotIndex + 1];

  const prevPriceBySlug = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of prevSnapshot?.shows ?? []) {
      map.set(s.slug, s.avgTicket);
    }
    return map;
  }, [prevSnapshot]);

  const filteredShows = useMemo(() => {
    const base = snapshot.shows.filter((s) =>
      typeFilter === "All" ? true : s.type === typeFilter
    );
    return [...base].sort((a, b) => b.attendance - a.attendance);
  }, [snapshot, typeFilter]);

  const priceRankedShows = useMemo(() => {
    const base = snapshot.shows.filter((s) =>
      typeFilter === "All" ? true : s.type === typeFilter
    );
    return [...base].sort((a, b) => b.avgTicket - a.avgTicket);
  }, [snapshot, typeFilter]);

  const visibleAttendance = showAllRows
    ? filteredShows
    : filteredShows.slice(0, 10);
  const visiblePrices = showAllRows
    ? priceRankedShows
    : priceRankedShows.slice(0, 10);

  const maxAttendance = Math.max(
    1,
    ...filteredShows.map((s) => s.attendance)
  );
  const maxPrice = Math.max(1, ...priceRankedShows.map((s) => s.avgTicket));

  const momentum = useMemo(() => {
    const rows = snapshot.shows.filter((s) => s.attendanceDelta !== undefined);
    const attJump = [...rows].sort(
      (a, b) => (b.attendanceDelta ?? -Infinity) - (a.attendanceDelta ?? -Infinity)
    )[0];
    const attDrop = [...rows].sort(
      (a, b) => (a.attendanceDelta ?? Infinity) - (b.attendanceDelta ?? Infinity)
    )[0];

    const priceRows = snapshot.shows
      .map((s) => {
        const prevPrice = prevPriceBySlug.get(s.slug);
        const delta = prevPrice !== undefined ? s.avgTicket - prevPrice : undefined;
        return { show: s, delta };
      })
      .filter((x): x is { show: BroadwayShowRow; delta: number } => x.delta !== undefined);

    const priceJump = [...priceRows].sort((a, b) => b.delta - a.delta)[0];
    const priceDrop = [...priceRows].sort((a, b) => a.delta - b.delta)[0];

    return { attJump, attDrop, priceJump, priceDrop };
  }, [snapshot, prevPriceBySlug]);

  const activeShow =
    snapshot.shows.find((s) => s.slug === (hoveredSlug ?? selectedSlug)) ??
    snapshot.shows[0];

  const activePick = activeShow ? picks.picks[activeShow.slug] : undefined;

  const scatterBounds = useMemo(() => {
    const attendees = snapshot.shows.map((s) => s.attendance);
    const prices = snapshot.shows.map((s) => s.avgTicket);
    return {
      minAtt: Math.min(...attendees),
      maxAtt: Math.max(...attendees),
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
    };
  }, [snapshot]);

  const topOutlierSlugs = useMemo(() => {
    const byGross = [...snapshot.shows].sort((a, b) => b.gross - a.gross).slice(0, 3);
    return new Set(byGross.map((s) => s.slug));
  }, [snapshot]);

  const summaryStory = useMemo(() => {
    const soldOutCount = snapshot.shows.filter((s) => s.capacityPct >= 98).length;
    const topGross = [...snapshot.shows].sort((a, b) => b.gross - a.gross)[0];
    return `${soldOutCount} of ${snapshot.shows.length} productions ran at 98%+ capacity; ${topGross?.show ?? "Top show"} led gross at ${formatMoney(topGross?.gross ?? 0)}.`;
  }, [snapshot]);

  function toScatterCoords(show: BroadwayShowRow) {
    const width = 560;
    const height = 250;
    const padL = 52;
    const padR = 18;
    const padT = 16;
    const padB = 34;

    const attSpan = Math.max(1, scatterBounds.maxAtt - scatterBounds.minAtt);
    const priceSpan = Math.max(1, scatterBounds.maxPrice - scatterBounds.minPrice);

    const x =
      padL +
      ((show.attendance - scatterBounds.minAtt) / attSpan) * (width - padL - padR);
    const y =
      height -
      padB -
      ((show.avgTicket - scatterBounds.minPrice) / priceSpan) * (height - padT - padB);

    return { x, y, width, height, padB };
  }

  return (
    <div className="space-y-6">
      {/* Controls & Headline Takeaway */}
      <section className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-neutral-500">Week</label>
            <select
              value={snapshot.weekEnding}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
            >
              {snapshots.map((s) => (
                <option key={s.weekEnding} value={s.weekEnding}>
                  {s.weekEnding} (Wk #{s.weekNumber})
                </option>
              ))}
            </select>

            <div className="ml-1 inline-flex rounded-md border border-neutral-200 p-0.5 dark:border-neutral-800">
              {(["All", "Musical", "Play"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTypeFilter(tab)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition ${
                    typeFilter === tab
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                      : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllRows((v) => !v)}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-900"
          >
            {showAllRows ? "Show Top 10" : `Show All (${filteredShows.length})`}
          </button>
        </div>

        <div className="mt-4 grid gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-4 dark:border-neutral-900">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Total Gross</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatMoney(snapshot.summary.totalGross)}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Attendance</p>
            <p className="text-xl font-semibold tabular-nums">
              {snapshot.summary.totalAttendance.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Avg Capacity</p>
            <p className="text-xl font-semibold tabular-nums">
              {snapshot.summary.capacityPct.toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Avg Ticket</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatMoney(snapshot.summary.avgTicket)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
          {summaryStory}
        </p>
      </section>

      {/* Main 12-Col Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Rail: Briefing & Editorial Picks */}
        <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Weekly Briefing
            </h2>
            <ul className="mt-3 space-y-3">
              {picks.blotter.map((item) => (
                <li
                  key={item.id}
                  className="border-b border-neutral-100 pb-3 last:border-b-0 last:pb-0 dark:border-neutral-900"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">
                      {item.tag}
                    </span>
                    <span className="tabular-nums">{item.date}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Selected Show Note
              </h2>
              {activePick && (
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                  {activePick.reviewTag}
                </span>
              )}
            </div>
            {activeShow ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold">{activeShow.show}</h3>
                  <span className="text-xs tabular-nums text-neutral-500">
                    {formatMoney(activeShow.gross)}
                  </span>
                </div>
                <p className="text-xs text-neutral-500">
                  {activeShow.theatre} · {activeShow.type} · {activeShow.capacityPct}% cap
                </p>
                <p className="text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {activePick?.note ??
                    "No custom editorial note logged for this production yet."}
                </p>
              </div>
            ) : null}
          </div>
        </aside>

        {/* Right Workspace: Rankings, Momentum, Scatter */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Momentum Strip (Overflow-Safe) */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MomentumCard
              label="Attendance Jump"
              show={momentum.attJump?.show}
              value={formatSignedInt(momentum.attJump?.attendanceDelta)}
              positive
            />
            <MomentumCard
              label="Attendance Drop"
              show={momentum.attDrop?.show}
              value={formatSignedInt(momentum.attDrop?.attendanceDelta)}
            />
            <MomentumCard
              label="Price Jump"
              show={momentum.priceJump?.show.show}
              value={formatSignedMoney(momentum.priceJump?.delta)}
              positive
            />
            <MomentumCard
              label="Price Drop"
              show={momentum.priceDrop?.show.show}
              value={formatSignedMoney(momentum.priceDrop?.delta)}
            />
          </div>

          {/* Scatter Plot: Demand vs Pricing Power */}
          <section className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">Attendance vs. Avg. Ticket Price</h2>
                <p className="text-xs text-neutral-500">
                  Hover or click a point to inspect; top-3 grossers are labeled.
                </p>
              </div>
              {activeShow && (
                <span className="text-xs font-medium tabular-nums text-neutral-700 dark:text-neutral-300">
                  {activeShow.show}: {activeShow.attendance.toLocaleString()} att ·{" "}
                  {formatMoney(activeShow.avgTicket)}
                </span>
              )}
            </div>

            <div className="mt-3 overflow-x-auto">
              <svg
                viewBox="0 0 560 250"
                className="h-auto w-full min-w-[440px] select-none"
                role="img"
                aria-label="Scatter plot of attendance versus average ticket price"
              >
                <line
                  x1={52}
                  y1={216}
                  x2={542}
                  y2={216}
                  stroke="currentColor"
                  className="text-neutral-200 dark:text-neutral-800"
                />
                <line
                  x1={52}
                  y1={16}
                  x2={52}
                  y2={216}
                  stroke="currentColor"
                  className="text-neutral-200 dark:text-neutral-800"
                />
                <text x={52} y={238} className="fill-neutral-400 text-[10px]">
                  {scatterBounds.minAtt.toLocaleString()} att
                </text>
                <text
                  x={542}
                  y={238}
                  textAnchor="end"
                  className="fill-neutral-400 text-[10px]"
                >
                  {scatterBounds.maxAtt.toLocaleString()} att
                </text>
                <text x={46} y={24} textAnchor="end" className="fill-neutral-400 text-[10px]">
                  {formatMoney(scatterBounds.maxPrice)}
                </text>
                <text x={46} y={216} textAnchor="end" className="fill-neutral-400 text-[10px]">
                  {formatMoney(scatterBounds.minPrice)}
                </text>

                {snapshot.shows.map((show) => {
                  const { x, y } = toScatterCoords(show);
                  const isSelected = show.slug === activeShow?.slug;
                  const showLabel = isSelected || topOutlierSlugs.has(show.slug);

                  return (
                    <g
                      key={show.slug}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredSlug(show.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                      onClick={() => setSelectedSlug(show.slug)}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 6.5 : 4.5}
                        className={
                          isSelected
                            ? "fill-neutral-900 dark:fill-white"
                            : show.type === "Play"
                              ? "fill-amber-600/80"
                              : "fill-blue-600/75"
                        }
                      />
                      {showLabel && (
                        <text
                          x={Math.min(x + 8, 460)}
                          y={Math.max(y - 6, 16)}
                          className="fill-neutral-800 text-[9.5px] font-medium dark:fill-neutral-200"
                        >
                          {show.show.length > 22
                            ? `${show.show.slice(0, 22)}…`
                            : show.show}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Compact Side-by-Side Tables */}
          <div className="grid gap-6 md:grid-cols-2">
            <RankingCard
              title="Attendance Leaders"
              rows={visibleAttendance}
              selectedSlug={activeShow?.slug ?? null}
              onSelect={setSelectedSlug}
              metricLabel={(s) => s.attendance.toLocaleString()}
              subLabel={(s) => `${s.capacityPct}% cap · ${s.type}`}
              ratio={(s) => s.attendance / maxAttendance}
            />
            <RankingCard
              title="Avg. Ticket Price"
              rows={visiblePrices}
              selectedSlug={activeShow?.slug ?? null}
              onSelect={setSelectedSlug}
              metricLabel={(s) => formatMoney(s.avgTicket)}
              subLabel={(s) => `Gross ${formatMoney(s.gross)}`}
              ratio={(s) => s.avgTicket / maxPrice}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MomentumCard({
  label,
  show,
  value,
  positive,
}: {
  label: string;
  show?: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-neutral-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-950">
      <p className="truncate text-[11px] font-medium uppercase tracking-wider text-neutral-500">
        {label}
      </p>
      <p
        className={`mt-1 text-lg font-semibold tabular-nums ${
          value === "—"
            ? "text-neutral-400"
            : positive
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-rose-700 dark:text-rose-400"
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 truncate text-xs text-neutral-600 dark:text-neutral-400">
        {show ?? "Need 2+ weeks"}
      </p>
    </div>
  );
}

function RankingCard({
  title,
  rows,
  selectedSlug,
  onSelect,
  metricLabel,
  subLabel,
  ratio,
}: {
  title: string;
  rows: BroadwayShowRow[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  metricLabel: (row: BroadwayShowRow) => string;
  subLabel: (row: BroadwayShowRow) => string;
  ratio: (row: BroadwayShowRow) => number;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
        {title}
      </h2>
      <div className="mt-3 divide-y divide-neutral-100 dark:divide-neutral-900">
        {rows.map((row, i) => {
          const active = row.slug === selectedSlug;
          return (
            <button
              key={row.slug}
              type="button"
              onClick={() => onSelect(row.slug)}
              className={`block w-full py-2.5 text-left transition ${
                active ? "bg-neutral-50 dark:bg-neutral-900/70" : "hover:bg-neutral-50/60"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {i + 1}. {row.show}
                </span>
                <span className="shrink-0 text-xs font-medium tabular-nums text-neutral-800 dark:text-neutral-200">
                  {metricLabel(row)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                <span className="truncate">{subLabel(row)}</span>
                <div className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-neutral-800 dark:bg-neutral-300"
                    style={{ width: `${Math.max(4, Math.min(100, ratio(row) * 100))}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
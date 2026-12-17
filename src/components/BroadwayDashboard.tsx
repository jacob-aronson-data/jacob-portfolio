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

function formatDelta(n?: number, suffix = "") {
  if (n === undefined || Number.isNaN(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toLocaleString()}${suffix}`;
}

export default function BroadwayDashboard({ snapshots, picks }: Props) {
  const [selectedWeek, setSelectedWeek] = useState(snapshots[0]?.weekEnding ?? "");
  const [typeFilter, setTypeFilter] = useState<"All" | "Musical" | "Play">("All");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    snapshots[0]?.shows[0]?.slug ?? null
  );

  const snapshot =
    snapshots.find((s) => s.weekEnding === selectedWeek) ?? snapshots[0];

  const filteredShows = useMemo(() => {
    const base = snapshot.shows.filter((s) =>
      typeFilter === "All" ? true : s.type === typeFilter
    );
    return [...base].sort((a, b) =>
      sortOrder === "desc"
        ? b.attendance - a.attendance
        : a.attendance - b.attendance
    );
  }, [snapshot, typeFilter, sortOrder]);

  const priceRankedShows = useMemo(() => {
    const base = snapshot.shows.filter((s) =>
      typeFilter === "All" ? true : s.type === typeFilter
    );
    return [...base].sort((a, b) =>
      sortOrder === "desc" ? b.avgTicket - a.avgTicket : a.avgTicket - b.avgTicket
    );
  }, [snapshot, typeFilter, sortOrder]);

  const momentum = useMemo(() => {
    const rows = snapshot.shows;
    const byAttJump = [...rows].sort(
      (a, b) => (b.attendanceDelta ?? -999999) - (a.attendanceDelta ?? -999999)
    )[0];
    const byAttDrop = [...rows].sort(
      (a, b) => (a.attendanceDelta ?? 999999) - (b.attendanceDelta ?? 999999)
    )[0];
    const byPriceJump = [...rows].sort(
      (a, b) => (b.avgTicketDelta ?? -999999) - (a.avgTicketDelta ?? -999999)
    )[0];
    const byPriceDrop = [...rows].sort(
      (a, b) => (a.avgTicketDelta ?? 999999) - (b.avgTicketDelta ?? 999999)
    )[0];
    return { byAttJump, byAttDrop, byPriceJump, byPriceDrop };
  }, [snapshot]);

  const selectedShow: BroadwayShowRow | undefined =
    snapshot.shows.find((s) => s.slug === selectedSlug) ?? snapshot.shows[0];

  const maxAttendance = Math.max(...snapshot.shows.map((s) => s.attendance), 1);
  const maxPrice = Math.max(...snapshot.shows.map((s) => s.avgTicket), 1);

  const scatterBounds = useMemo(() => {
    const maxX = Math.max(...snapshot.shows.map((s) => s.attendance), 15000);
    const maxY = Math.max(...snapshot.shows.map((s) => s.avgTicket), 400);
    return { maxX, maxY };
  }, [snapshot]);

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[var(--ink)] bg-white p-4 shadow-[4px_4px_0px_var(--ink)]">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]/70">
            Week Ending
          </label>
          <select
            value={snapshot.weekEnding}
            onChange={(e) => setSelectedWeek(e.target.value)}
            className="rounded-lg border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 text-sm font-bold"
          >
            {snapshots.map((s) => (
              <option key={s.weekEnding} value={s.weekEnding}>
                {s.weekEnding} (Wk #{s.weekNumber})
              </option>
            ))}
          </select>

          {(["All", "Musical", "Play"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-lg border-2 border-[var(--ink)] px-3 py-1.5 text-xs font-extrabold ${
                typeFilter === t
                  ? "bg-[var(--cobalt)] text-white"
                  : "bg-white text-[var(--ink)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <button
          onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
          className="rounded-lg border-2 border-[var(--ink)] bg-[var(--marigold)]/50 px-3 py-1.5 text-xs font-extrabold"
        >
          Sort: {sortOrder === "desc" ? "Highest First" : "Lowest First"}
        </button>
      </div>

      {/* Main Sketch Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Rail: News Blotter + Should We See */}
        <aside className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border-2 border-[var(--ink)] bg-[#a8d5ff] p-3.5 shadow-[4px_4px_0px_var(--ink)]">
            <h2 className="text-xs font-black uppercase tracking-wider">
              News & Casting Blotter
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs">
              {picks.blotter.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-[var(--ink)]/30 bg-white/90 p-2.5"
                >
                  <div className="font-extrabold text-[var(--cobalt)]">
                    {item.tag} · {item.date}
                  </div>
                  <p className="mt-1 leading-snug">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border-2 border-[var(--ink)] bg-white p-3.5 shadow-[4px_4px_0px_var(--ink)]">
            <h2 className="text-xs font-black uppercase tracking-wider">
              Should We See?
            </h2>
            <div className="mt-3 space-y-2.5 text-xs">
              {Object.entries(picks.picks).map(([slug, pick]) => (
                <button
                  key={slug}
                  onClick={() => setSelectedSlug(slug)}
                  className="block w-full rounded-xl border border-[var(--ink)]/20 bg-[var(--paper)] p-2.5 text-left hover:border-[var(--cobalt)]"
                >
                  <div className="flex items-center justify-between font-extrabold">
                    <span className="capitalize">{slug.replaceAll("-", " ")}</span>
                    <span className="rounded bg-[var(--marigold)]/60 px-1.5 py-0.5 text-[10px]">
                      {pick.reviewTag}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-[var(--cobalt)]">
                    {pick.verdict}
                  </div>
                  <p className="mt-0.5 text-[var(--ink)]/75">{pick.note}</p>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Center Tall Column 1: Attendance Bar Chart */}
        <section className="rounded-2xl border-2 border-[var(--ink)] bg-[#a8d5ff] p-4 shadow-[4px_4px_0px_var(--ink)] lg:col-span-3">
          <h2 className="text-sm font-black uppercase tracking-wider">
            Attendance Ranking
          </h2>
          <div className="mt-4 space-y-2.5">
            {filteredShows.map((row) => {
              const active = row.slug === selectedSlug;
              const pct = Math.round((row.attendance / maxAttendance) * 100);
              return (
                <button
                  key={row.slug}
                  onClick={() => setSelectedSlug(row.slug)}
                  className={`block w-full rounded-xl border-2 p-2.5 text-left transition ${
                    active
                      ? "border-[var(--cobalt)] bg-white ring-2 ring-[var(--cobalt)]"
                      : "border-[var(--ink)]/25 bg-white/85 hover:bg-white"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs font-extrabold">
                    <span className="truncate">{row.show}</span>
                    <span>{row.attendance.toLocaleString()}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--ink)]/10">
                    <div
                      className="h-full bg-[var(--cobalt)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-[10px] font-semibold text-[var(--ink)]/70">
                    <span>{row.type}</span>
                    <span>Cap {row.capacityPct}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Center Tall Column 2: Price Bar Chart */}
        <section className="rounded-2xl border-2 border-[var(--ink)] bg-[#a8d5ff] p-4 shadow-[4px_4px_0px_var(--ink)] lg:col-span-3">
          <h2 className="text-sm font-black uppercase tracking-wider">
            Avg. Ticket Price
          </h2>
          <div className="mt-4 space-y-2.5">
            {priceRankedShows.map((row) => {
              const active = row.slug === selectedSlug;
              const pct = Math.round((row.avgTicket / maxPrice) * 100);
              return (
                <button
                  key={row.slug}
                  onClick={() => setSelectedSlug(row.slug)}
                  className={`block w-full rounded-xl border-2 p-2.5 text-left transition ${
                    active
                      ? "border-[var(--cobalt)] bg-white ring-2 ring-[var(--cobalt)]"
                      : "border-[var(--ink)]/25 bg-white/85 hover:bg-white"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs font-extrabold">
                    <span className="truncate">{row.show}</span>
                    <span>{formatMoney(row.avgTicket)}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--ink)]/10">
                    <div
                      className="h-full bg-[var(--ink)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-[10px] font-semibold text-[var(--ink)]/70">
                    <span>{row.theatre}</span>
                    <span>Gross {formatMoney(row.gross)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Side: 2x2 Momentum Cards + Scatter Plot */}
        <div className="space-y-5 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Biggest Attendance Jump",
                row: momentum.byAttJump,
                val: formatDelta(momentum.byAttJump?.attendanceDelta),
              },
              {
                label: "Highest Price Jump",
                row: momentum.byPriceJump,
                val: formatDelta(momentum.byPriceJump?.avgTicketDelta, "$"),
              },
              {
                label: "Biggest Attendance Drop",
                row: momentum.byAttDrop,
                val: formatDelta(momentum.byAttDrop?.attendanceDelta),
              },
              {
                label: "Biggest Price Drop",
                row: momentum.byPriceDrop,
                val: formatDelta(momentum.byPriceDrop?.avgTicketDelta, "$"),
              },
            ].map((card) => (
              <button
                key={card.label}
                onClick={() => card.row && setSelectedSlug(card.row.slug)}
                className="rounded-2xl border-2 border-[var(--ink)] bg-[#a8d5ff] p-3.5 text-left shadow-[4px_4px_0px_var(--ink)] hover:bg-white"
              >
                <div className="text-[11px] font-black uppercase tracking-tight">
                  {card.label}
                </div>
                <div className="mt-1.5 truncate text-sm font-extrabold">
                  {card.row?.show ?? "—"}
                </div>
                <div className="mt-0.5 text-xs font-bold text-[var(--cobalt)]">
                  {card.val}
                </div>
              </button>
            ))}
          </div>

          {/* Scatter Plot */}
          <div className="rounded-2xl border-2 border-[var(--ink)] bg-[#a8d5ff] p-4 shadow-[4px_4px_0px_var(--ink)]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wider">
                Attendance vs. Price
              </h2>
              <span className="text-[11px] font-bold">Click a dot</span>
            </div>

            <svg
              viewBox="0 0 420 260"
              className="mt-3 h-64 w-full rounded-xl border-2 border-[var(--ink)] bg-white"
            >
              {/* Grid lines */}
              <line x1="48" y1="220" x2="400" y2="220" stroke="#171a3d" strokeWidth="1.5" />
              <line x1="48" y1="20" x2="48" y2="220" stroke="#171a3d" strokeWidth="1.5" />

              {snapshot.shows.map((row) => {
                const cx =
                  48 + (row.attendance / scatterBounds.maxX) * 340;
                const cy =
                  220 - (row.avgTicket / scatterBounds.maxY) * 190;
                const isSelected = row.slug === selectedSlug;
                return (
                  <g
                    key={row.slug}
                    className="cursor-pointer"
                    onClick={() => setSelectedSlug(row.slug)}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 9 : 6}
                      fill={isSelected ? "#e14b32" : "#2b3bd6"}
                      stroke="#171a3d"
                      strokeWidth="2"
                    />
                    <text
                      x={cx + 10}
                      y={cy + 4}
                      fontSize="10"
                      fontWeight="700"
                      fill="#171a3d"
                    >
                      {row.show}
                    </text>
                  </g>
                );
              })}
            </svg>

            {selectedShow && (
              <div className="mt-3 rounded-xl border-2 border-[var(--ink)] bg-white p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-black">{selectedShow.show}</span>
                  <span className="font-bold text-[var(--cobalt)]">
                    Gross {formatMoney(selectedShow.gross)} · Cap {selectedShow.capacityPct}%
                  </span>
                </div>
                <p className="mt-1 text-[var(--ink)]/80">
                  {picks.picks[selectedShow.slug]?.note ??
                    "No manual review note added yet—add one in src/data/broadway-picks.json."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
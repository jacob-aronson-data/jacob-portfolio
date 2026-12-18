import fs from "node:fs";
import path from "node:path";

export interface BroadwayShowRow {
  slug: string;
  show: string;
  type: "Musical" | "Play" | string;
  theatre: string;
  gross: number;
  grossDeltaPct?: number;
  attendance: number;
  attendanceDelta?: number;
  capacityPct: number;
  avgTicket: number;
  avgTicketDelta?: number;
}

export interface BroadwaySnapshot {
  weekEnding: string;
  weekNumber: number;
  updatedAt: string;
  sourceUrl: string;
  summary: {
    totalGross: number;
    totalAttendance: number;
    showsCount: number;
    capacityPct: number;
    avgTicket: number;
  };
  shows: BroadwayShowRow[];
}

export interface BroadwayIndex {
  latest: string;
  weeks: string[];
}

export interface BroadwayBlotterItem {
  id: string;
  date: string;
  tag: string;
  text: string;
}

export interface BroadwayPick {
  verdict: string;
  reviewTag: string;
  note: string;
}

export interface BroadwayPicksData {
  blotter: BroadwayBlotterItem[];
  picks: Record<string, BroadwayPick>;
}

const DATA_DIR = path.join(process.cwd(), "src", "data", "broadway");
const PICKS_PATH = path.join(DATA_DIR, "broadway-picks.json");

export function getBroadwayIndex(): BroadwayIndex {
  const indexPath = path.join(DATA_DIR, "index.json");
  return JSON.parse(fs.readFileSync(indexPath, "utf8")) as BroadwayIndex;
}

export function getBroadwaySnapshot(weekEnding: string): BroadwaySnapshot {
  const filePath = path.join(DATA_DIR, `${weekEnding}.json`);
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as BroadwaySnapshot;
}

export function getAllBroadwaySnapshots(): BroadwaySnapshot[] {
  const idx = getBroadwayIndex();
  const uniqueWeeks = Array.from(new Set(idx.weeks)).sort((a, b) =>
    b.localeCompare(a)
  );
  return uniqueWeeks.map((week) => getBroadwaySnapshot(week));
}

export function getBroadwayPicks(): BroadwayPicksData {
  return JSON.parse(fs.readFileSync(PICKS_PATH, "utf8")) as BroadwayPicksData;
}

export function getBroadwayArtworkPath(slug: string): string | null {
  // Populate this map only with files that actually exist under public/images/broadway/
  const verifiedArtwork: Record<string, string> = {};
  return verifiedArtwork[slug] ?? null;
}
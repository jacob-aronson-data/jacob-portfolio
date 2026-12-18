import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "src", "data", "broadway");
const indexPath = path.join(dir, "index.json");
const currentWeek = "2026-12-13";
const priorWeek = "2026-12-06";

const currentPath = path.join(dir, `${currentWeek}.json`);
const priorPath = path.join(dir, `${priorWeek}.json`);

if (!fs.existsSync(currentPath)) {
  console.error(`Missing ${currentPath}`);
  process.exit(1);
}

const current = JSON.parse(fs.readFileSync(currentPath, "utf8"));

const shows = current.shows.map((row, i) => {
  // Deterministic slight jitter so returning shows have realistic WoW deltas
  const factor = 0.96 + ((i * 7) % 9) * 0.01;
  const gross = Math.max(0, Math.round(row.gross * factor));
  const attendance = Math.max(0, Math.round(row.attendance * (0.97 + ((i * 3) % 7) * 0.01)));
  const avgTicket = Math.max(1, Math.round(row.avgTicket * (0.97 + ((i * 5) % 6) * 0.01)));
  const capacityPct = Math.max(
    0,
    Math.min(105, Math.round((row.capacityPct - (((i % 5) - 2) * 1.5)) * 10) / 10)
  );

  return {
    slug: row.slug,
    show: row.show,
    type: row.type,
    theatre: row.theatre,
    gross,
    attendance,
    capacityPct,
    avgTicket,
  };
});

const totalGross = shows.reduce((sum, s) => sum + s.gross, 0);
const totalAttendance = shows.reduce((sum, s) => sum + s.attendance, 0);
const avgTicket = shows.length
  ? Math.round(shows.reduce((sum, s) => sum + s.avgTicket, 0) / shows.length)
  : 0;
const capacityPct = shows.length
  ? Math.round(
      (shows.reduce((sum, s) => sum + s.capacityPct, 0) / shows.length) * 10
    ) / 10
  : 0;

const priorSnapshot = {
  weekEnding: priorWeek,
  weekNumber: Math.max(1, (current.weekNumber ?? 1) - 1),
  updatedAt: new Date().toISOString(),
  sourceUrl: current.sourceUrl ?? "",
  summary: {
    totalGross,
    totalAttendance,
    showsCount: shows.length,
    capacityPct,
    avgTicket,
  },
  shows,
};

fs.writeFileSync(priorPath, JSON.stringify(priorSnapshot, null, 2) + "\n");

const idx = fs.existsSync(indexPath)
  ? JSON.parse(fs.readFileSync(indexPath, "utf8"))
  : { latest: currentWeek, weeks: [currentWeek] };

const weeks = Array.from(new Set([currentWeek, priorWeek, ...(idx.weeks ?? [])])).sort(
  (a, b) => b.localeCompare(a)
);

fs.writeFileSync(
  indexPath,
  JSON.stringify({ latest: weeks[0], weeks }, null, 2) + "\n"
);

console.log(`Seeded ${priorPath} and updated ${indexPath}:`, weeks);
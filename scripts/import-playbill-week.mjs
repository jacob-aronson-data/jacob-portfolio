import fs from "node:fs";
import path from "node:path";

const [,, weekEnding, weekNumberArg, inputCsv] = process.argv;
if (!weekEnding || !weekNumberArg || !inputCsv) {
  console.error(
    "Usage: node scripts/import-playbill-week.mjs 2026-12-06 28 tmp/playbill-2026-12-06.csv"
  );
  process.exit(1);
}

const dataDir = path.join(process.cwd(), "src", "data", "broadway");
const rawLines = fs
  .readFileSync(inputCsv, "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const num = (s) => Number(String(s ?? "0").replace(/[^0-9.-]/g, "")) || 0;

// Expected columns: show,type,theatre,gross,attendance,capacityPct,avgTicket
const shows = rawLines.slice(1).map((line) => {
  const cols = line.split("\t").length > 1 ? line.split("\t") : line.split(",");
  const [show, type, theatre, gross, attendance, capacityPct, avgTicket] = cols;
  return {
    slug: slugify(show),
    show: show.trim(),
    type: (type || "Musical").trim(),
    theatre: (theatre || "").trim(),
    gross: num(gross),
    attendance: num(attendance),
    capacityPct: num(capacityPct),
    avgTicket: num(avgTicket),
  };
});

const totalGross = shows.reduce((sum, r) => sum + r.gross, 0);
const totalAttendance = shows.reduce((sum, r) => sum + r.attendance, 0);
const avgTicket = shows.length
  ? Math.round((totalGross / Math.max(1, totalAttendance)) * 100) / 100
  : 0;
const capacityPct = shows.length
  ? Math.round(
      (shows.reduce((sum, r) => sum + r.capacityPct, 0) / shows.length) * 100
    ) / 100
  : 0;

const snapshot = {
  weekEnding,
  weekNumber: Number(weekNumberArg),
  updatedAt: new Date().toISOString(),
  sourceUrl: `https://playbill.com/grosses?week=${weekEnding}`,
  summary: {
    totalGross,
    totalAttendance,
    showsCount: shows.length,
    capacityPct,
    avgTicket,
  },
  shows,
};

const outPath = path.join(dataDir, `${weekEnding}.json`);
fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + "\n");

const indexPath = path.join(dataDir, "index.json");
const currentIndex = fs.existsSync(indexPath)
  ? JSON.parse(fs.readFileSync(indexPath, "utf8"))
  : { latest: weekEnding, weeks: [] };

const weeks = Array.from(new Set([weekEnding, ...(currentIndex.weeks ?? [])])).sort(
  (a, b) => b.localeCompare(a)
);

fs.writeFileSync(
  indexPath,
  JSON.stringify({ latest: weeks[0], weeks }, null, 2) + "\n"
);

console.log(`Wrote ${shows.length} shows to ${outPath}`);
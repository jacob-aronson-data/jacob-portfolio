import fs from "node:fs";
import path from "node:path";

const tsvPath = path.join(process.cwd(), "tmp", "playbill-2026-12-06.tsv");
const raw = fs.readFileSync(tsvPath, "utf8").trim();
const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

const PLAY_TITLES = new Set([
  "downstate",
  "the fantasticks",
  "a few good men",
  "here there are blueberries",
  "inter alia",
  "it's a wonderful life: a live radio play",
  "oh, mary!",
  "other desert cities",
  "paranormal activity",
  "stranger things: the first shadow",
  "wanted",
]);

const SLUG_OVERRIDES = {
  "mj the musical": "mj",
  "blue man group \"a new holiday surprise\"": "blue-man-group",
};

function slugify(title) {
  const key = title.trim().toLowerCase();
  if (SLUG_OVERRIDES[key]) return SLUG_OVERRIDES[key];
  return key
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function num(v) {
  const n = Number(String(v ?? "0").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

const shows = [];
for (let i = 0; i < lines.length; i++) {
  const cols = lines[i].split("\t").map((c) => c.trim());
  if (cols[0] === "Show" && cols[1]?.startsWith("This Week")) continue;
  if (cols.length < 11) continue;

  const [
    show,
    grossRaw,
    _pot,
    _diff,
    avgTicketRaw,
    _topTix,
    attendanceRaw,
    _seats,
    _perfs,
    _previews,
    capRaw,
  ] = cols;

  const lower = show.toLowerCase();
  const type = PLAY_TITLES.has(lower) ? "Play" : "Musical";

  shows.push({
    slug: slugify(show),
    show,
    type,
    theatre: cols[1] && !cols[1].startsWith("$") ? cols[1] : "",
    gross: Math.round(num(grossRaw)),
    attendance: Math.round(num(attendanceRaw)),
    capacityPct: Number(num(capRaw).toFixed(2)),
    avgTicket: Math.round(num(avgTicketRaw)),
  });
}

// Fix theatre column since your paste had theatre on odd lines (show, then theatre, then metrics)
const fixedShows = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.startsWith("Show\t")) continue;
  if (!line.includes("\t")) continue;

  const nextLine = lines[i + 1] ?? "";
  const hasMetrics = line.includes("$");
  if (!hasMetrics && nextLine.includes("$")) {
    const show = line;
    const theatre = nextLine;
    const cols = nextLine.split("\t").map((c) => c.trim());
    // If theatre and metrics are on the same line, split theatre from metrics
    const m = nextLine.match(/^([^\t]+)\t(\$[^\t]+)\t([^\t]+)\t([^\t]+)\t(\$[^\t]+)\t([^\t]+)\t([0-9,]+)\t([0-9,]+)\t(\d+)\t(\d+)\t([0-9.]+)%/);
    if (m) {
      fixedShows.push({
        slug: slugify(show),
        show,
        type: PLAY_TITLES.has(show.toLowerCase()) ? "Play" : "Musical",
        theatre: m[1].trim(),
        gross: Math.round(num(m[2])),
        attendance: Math.round(num(m[7])),
        capacityPct: Number(num(m[11]).toFixed(2)),
        avgTicket: Math.round(num(m[5])),
      });
      i += 1;
    }
  }
}

const totalGross = fixedShows.reduce((s, r) => s + r.gross, 0);
const totalAttendance = fixedShows.reduce((s, r) => s + r.attendance, 0);
const avgTicket = fixedShows.length
  ? Math.round(totalGross / Math.max(1, totalAttendance))
  : 0;
const capacityPct = fixedShows.length
  ? Number(
      (
        fixedShows.reduce((s, r) => s + r.capacityPct, 0) / fixedShows.length
      ).toFixed(2)
    )
  : 0;

const snapshot = {
  weekEnding: "2026-12-06",
  weekNumber: 28,
  updatedAt: new Date().toISOString(),
  sourceUrl: "https://playbill.com/grosses?week=2026-12-06",
  summary: {
    totalGross,
    totalAttendance,
    showsCount: fixedShows.length,
    capacityPct,
    avgTicket,
  },
  shows: fixedShows,
};

const outDir = path.join(process.cwd(), "src", "data", "broadway");
fs.writeFileSync(
  path.join(outDir, "2026-12-06.json"),
  JSON.stringify(snapshot, null, 2) + "\n"
);

const indexPath = path.join(outDir, "index.json");
const idx = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const weeks = Array.from(new Set(["2026-12-06", ...(idx.weeks ?? [])])).sort(
  (a, b) => b.localeCompare(a)
);
fs.writeFileSync(indexPath, JSON.stringify({ latest: weeks[0], weeks }, null, 2) + "\n");

console.log(`Wrote ${fixedShows.length} shows. Total gross: $${totalGross.toLocaleString()}`);

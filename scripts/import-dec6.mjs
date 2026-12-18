import fs from "node:fs";
import path from "node:path";

const raw = fs.readFileSync(path.join(process.cwd(), "tmp", "playbill-2026-12-06.csv"), "utf8");
const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

const HEADERS = new Set([
  "Show", "This Week Gross", "Potential Gross", "Diff $", "Avg Ticket",
  "Top Ticket", "Seats Sold", "Seats in Theatre", "Perfs", "Previews",
  "% Cap", "Diff % cap"
]);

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
  "& juliet": "and-juliet",
  "a few good men": "a-few-good-men-2026",
  'blue man group "a new holiday surprise"': "blue-man-group-a-new-holiday-surprise",
  "mj the musical": "mj",
  "much ado about nothing": "much-ado-about-nothing-2026",
  "operation mincemeat": "operation-mincemeat-a-new-musical",
  "other desert cities": "other-desert-cities-2026",
  "the rocky horror show": "the-rocky-horror-show-2026",
};

function slugify(title) {
  const key = title.trim().toLowerCase();
  if (SLUG_OVERRIDES[key]) return SLUG_OVERRIDES[key];
  return key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function num(v) {
  const n = Number(String(v ?? "0").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

const clean = lines.filter((l) => !HEADERS.has(l));
const shows = [];

let i = 0;
while (i + 9 < clean.length) {
  const show = clean[i];
  const theatre = clean[i + 1];
  const grossRaw = clean[i + 2];
  // clean[i + 3] is diff$ (or diff$ + avgTicket if tab-joined)
  let avgTicketRaw = clean[i + 4];
  let attendanceRaw = clean[i + 6];
  let capRaw = clean[i + 9];

  // Handle lines where two values got tab-joined (like line 364 in screenshot)
  if (clean[i + 3]?.includes("\t")) {
    const parts = clean[i + 3].split(/\t+/).map((s) => s.trim());
    avgTicketRaw = parts[1] ?? avgTicketRaw;
  }
  if (capRaw?.includes("\t")) {
    capRaw = capRaw.split(/\t+/)[0].trim();
  }

  if (grossRaw?.startsWith("$") && theatre && !theatre.startsWith("$")) {
    shows.push({
      slug: slugify(show),
      show,
      type: PLAY_TITLES.has(show.toLowerCase()) ? "Play" : "Musical",
      theatre,
      gross: Math.round(num(grossRaw)),
      attendance: Math.round(num(attendanceRaw)),
      capacityPct: Number(num(capRaw).toFixed(2)),
      avgTicket: Math.round(num(avgTicketRaw)),
    });
    i += 10;
  } else {
    i += 1;
  }
}

const outDir = path.join(process.cwd(), "src", "data", "broadway");
const totalGross = shows.reduce((s, r) => s + r.gross, 0);
const totalAttendance = shows.reduce((s, r) => s + r.attendance, 0);

const snapshot = {
  weekEnding: "2026-12-06",
  weekNumber: 28,
  updatedAt: new Date().toISOString(),
  sourceUrl: "https://playbill.com/grosses?week=2026-12-06",
  summary: {
    totalGross,
    totalAttendance,
    showsCount: shows.length,
    capacityPct: shows.length
      ? Number((shows.reduce((s, r) => s + r.capacityPct, 0) / shows.length).toFixed(2))
      : 0,
    avgTicket: shows.length ? Math.round(totalGross / Math.max(1, totalAttendance)) : 0,
  },
  shows,
};

fs.writeFileSync(path.join(outDir, "2026-12-06.json"), JSON.stringify(snapshot, null, 2) + "\n");

const indexPath = path.join(outDir, "index.json");
const idx = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const weeks = Array.from(new Set(["2026-12-06", ...(idx.weeks ?? [])])).sort((a, b) => b.localeCompare(a));
fs.writeFileSync(indexPath, JSON.stringify({ latest: weeks[0], weeks }, null, 2) + "\n");

console.log(`Wrote ${shows.length} shows. Total gross: $${totalGross.toLocaleString()}`);

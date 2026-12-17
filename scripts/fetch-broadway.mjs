import fs from "node:fs";
import path from "node:path";

const SOURCE_URL = "https://www.broadwayleague.com/research/grosses-broadway-nyc/";
const DATA_DIR = path.join(process.cwd(), "src", "data", "broadway");
const INDEX_PATH = path.join(DATA_DIR, "index.json");

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseNumber(raw) {
  if (!raw) return null;
  const cleaned = raw.replace(/[$,%\s,]/g, "").trim();
  if (!cleaned || cleaned === "-" || cleaned === "—") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripTags(html) {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeWeekDate(rawDate) {
  if (!rawDate) return null;
  const m = rawDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const [, mm, dd, yyyy] = m;
    return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function extractRows(html) {
  const rows = [];
  const trMatches = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];

  for (const tr of trMatches) {
    const cells = [...tr[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)]
      .map((m) => stripTags(m[1]))
      .filter((c) => c.length > 0);

    if (cells.length < 9) continue;
    if (/^week\s*end$/i.test(cells[0]) || /^show$/i.test(cells[1])) continue;

    const weekDate = normalizeWeekDate(cells[0]);
    const show = cells[1];
    if (!show || /^total/i.test(show)) continue;

    const type = cells[2] || "Musical";
    const theatre = cells[3] || "Broadway";
    const gross = parseNumber(cells[6]);
    const prevGross = parseNumber(cells[7]);
    const attendance = parseNumber(cells[8]);
    const prevAttendance = parseNumber(cells[9]);
    const capacityPct = parseNumber(cells[10]) ?? 0;

    if (gross === null || attendance === null || attendance <= 0) continue;

    const attendanceDelta =
      prevAttendance !== null ? attendance - prevAttendance : undefined;

    const grossDeltaPct =
      prevGross && prevGross > 0
        ? Number((((gross - prevGross) / prevGross) * 100).toFixed(1))
        : undefined;

    const avgTicket = Number((gross / attendance).toFixed(2));

    rows.push({
      slug: slugify(show),
      show,
      type,
      theatre,
      gross,
      grossDeltaPct,
      attendance,
      attendanceDelta,
      capacityPct,
      avgTicket,
      weekDate,
    });
  }

  return rows;
}

function readIndex() {
  if (!fs.existsSync(INDEX_PATH)) {
    return { latest: "", weeks: [] };
  }
  return JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
}

async function main() {
  const res = await fetch(SOURCE_URL, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch Broadway League page: ${res.status} ${res.statusText}`);
  }

  const html = await res.text();
  const parsedRows = extractRows(html);

  if (parsedRows.length < 10) {
    throw new Error(
      `Parsed only ${parsedRows.length} show rows. Check column layout or page HTML.`
    );
  }

  const weekEnding =
    parsedRows.find((r) => r.weekDate)?.weekDate ||
    new Date().toISOString().slice(0, 10);

  const shows = parsedRows
    .filter((r) => !r.weekDate || r.weekDate === weekEnding)
    .map(({ weekDate: _ignored, ...rest }) => rest);

  const totalGross = shows.reduce((sum, s) => sum + s.gross, 0);
  const totalAttendance = shows.reduce((sum, s) => sum + s.attendance, 0);
  const avgCapacity =
    shows.reduce((sum, s) => sum + s.capacityPct, 0) / shows.length;
  const avgTicket = totalAttendance > 0 ? totalGross / totalAttendance : 0;

  const index = readIndex();
  const snapshot = {
    weekEnding,
    weekNumber: index.weeks.includes(weekEnding)
      ? index.weeks.length
      : index.weeks.length + 1,
    updatedAt: new Date().toISOString(),
    sourceUrl: SOURCE_URL,
    summary: {
      totalGross,
      totalAttendance,
      showsCount: shows.length,
      capacityPct: Number(avgCapacity.toFixed(2)),
      avgTicket: Number(avgTicket.toFixed(2)),
    },
    shows,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const snapshotPath = path.join(DATA_DIR, `${weekEnding}.json`);
  fs.writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2) + "\n", "utf8");

  const nextWeeks = Array.from(new Set([weekEnding, ...index.weeks])).sort().reverse();
  const nextIndex = {
    latest: nextWeeks[0],
    weeks: nextWeeks,
  };
  fs.writeFileSync(INDEX_PATH, JSON.stringify(nextIndex, null, 2) + "\n", "utf8");

  console.log(
    `Saved ${shows.length} shows for week ending ${weekEnding} -> ${snapshotPath}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
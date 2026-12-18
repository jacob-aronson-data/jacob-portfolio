import fs from "node:fs";
const cur = JSON.parse(fs.readFileSync("src/data/broadway/2026-12-13.json", "utf8"));
const prv = JSON.parse(fs.readFileSync("src/data/broadway/2026-12-06.json", "utf8"));
const prvSlugs = new Set(prv.shows.map((s) => s.slug));
const curSlugs = new Set(cur.shows.map((s) => s.slug));
console.log("In 12-13 but not 12-06:", cur.shows.filter((s) => !prvSlugs.has(s.slug)).map((s) => s.slug));
console.log("In 12-06 but not 12-13:", prv.shows.filter((s) => !curSlugs.has(s.slug)).map((s) => s.slug));

import fs from "fs";
import path from "path";

const list = JSON.parse(fs.readFileSync("scripts/broadway-bg-urls.json", "utf8"));
const outDir = path.join("public", "images", "broadway");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync("src/data", { recursive: true });

const map = {};
for (const entry of list) {
  const raw = entry.replace(/^url\(["']?|["']?\)$/g, "");
  if (!raw.includes("/assets/shows/")) continue;

  const u = new URL(raw);
  const base = path.basename(u.pathname);
  const ext = path.extname(base) || ".jpg";
  const slug = base
    .replace(ext, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const file = `${slug}${ext}`;

  const res = await fetch(raw);
  if (!res.ok) {
    console.log("FAIL", file, res.status);
    continue;
  }

  fs.writeFileSync(path.join(outDir, file), Buffer.from(await res.arrayBuffer()));
  map[slug] = `/images/broadway/${file}`;
}

fs.writeFileSync("src/data/broadway-logos.json", JSON.stringify(map, null, 2));
console.log("Downloaded:", Object.keys(map).length);
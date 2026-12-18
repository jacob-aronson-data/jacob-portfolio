import logosJson from "./broadway-logos.json";

const LOGO_MAP = logosJson as Record<string, string>;

const ALIASES: Record<string, string> = {
  "the-lion-king": "tlk-broadway-org-1000x1000",
  "harry-potter-and-the-cursed-child": "harrypotter-1000",
  "the-book-of-mormon": "bookofmormon-1000",
  "maybe-happy-ending": "maybehappyending-2026",
  "oh-mary": "oh-mary-bowen",
  "operation-mincemeat": "micemeat-2025",
  "the-outsiders": "outsiders1000",
  "much-ado-about-nothing": "much-a-do-about-nothing-1000",
  "and-juliet": "and-juliet-2025",
  "dolly-a-true-original-musical": "dolly-1000",
  "the-great-gatsby": "great-gatsby-2025",
  "gatsby": "great-gatsby-2025",
  "its-a-wonderful-life": "wonderful-life-oct-2026",
  "it-s-a-wonderful-life": "wonderful-life-oct-2026",
  "stranger-things": "stranger-things-first-shadow-2026-update",
  "stranger-things-the-first-shadow": "stranger-things-first-shadow-2026-update",
  "six": "six-nov-2026-1000",
  "blue-man-group": "blue-man-holiday",
  "the-rocky-horror-show": "rocky-horror-2025-1000",
  "rocky-horror": "rocky-horror-2025-1000",
};

function normalizeSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/\b(19|20)\d{2}\b/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getBroadwayLogo(title: string): string | undefined {
  const base = normalizeSlug(title);
  const aliased = ALIASES[base] ?? base;

  if (LOGO_MAP[aliased]) return LOGO_MAP[aliased];
  if (LOGO_MAP[`${aliased}-1000`]) return LOGO_MAP[`${aliased}-1000`];

  const prefixMatch = Object.keys(LOGO_MAP).find((key) =>
    key.startsWith(`${aliased}-`)
  );
  return prefixMatch ? LOGO_MAP[prefixMatch] : undefined;
}
import fs from "fs";
import path from "path";
import matter from "gray-matter";

const BTL_DIR = path.join(process.cwd(), "src/content/between-the-lines");

export interface BtlPost {
  slug: string;
  title: string;
  date: string;
  sport: string;
  categories: string[];
  tags: string[];
  image?: string;
  excerpt: string;
  readingTime: number;
  content: string;
}

function cleanJekyllMarkdown(raw: string): string {
  return raw
    // Remove Jekyll Kramdown attribute lists like {: .w-75 .normal} or _{: .text-center}
    .replace(/\{:[^}]+\}/g, "")
    // Convert <br> / <br/> inside Markdown tables into clean spaces or newlines
    .replace(/<br\s*\/?>/gi, " ");
}

function extractExcerpt(content: string): string {
  const plain = content
    .replace(/^#+\s+.*$/gm, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_>#|-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 180 ? `${plain.slice(0, 177).trim()}...` : plain;
}

function extractLeadImage(data: Record<string, unknown>, content: string): string | undefined {
  if (typeof data.image === "string") return data.image;
  if (data.image && typeof data.image === "object" && "path" in data.image) {
    return String((data.image as { path: string }).path);
  }
  const match = content.match(/!\[[^\]]*\]\(([^)\s]+)/);
  return match ? match[1] : undefined;
}

function parseFile(filename: string): BtlPost {
  const slug = filename.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.md$/, "");
  const fullPath = path.join(BTL_DIR, filename);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content: rawContent } = matter(fileContents);

  const content = cleanJekyllMarkdown(rawContent);
  const categories = Array.isArray(data.categories) ? data.categories.map(String) : [];
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const sport = categories.find((c) => c.toLowerCase() !== "sports") || categories[0] || "Sports";

  const rawDate = data.date instanceof Date
    ? data.date.toISOString().slice(0, 10)
    : String(data.date || filename.slice(0, 10)).slice(0, 10);

  const words = content.split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.round(words / 225));

  return {
    slug,
    title: String(data.title || slug),
    date: rawDate,
    sport,
    categories,
    tags,
    image: extractLeadImage(data, content),
    excerpt: data.description ? String(data.description) : extractExcerpt(content),
    readingTime,
    content,
  };
}

export function getAllBtlPosts(): BtlPost[] {
  if (!fs.existsSync(BTL_DIR)) return [];
  return fs
    .readdirSync(BTL_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(parseFile)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getBtlPostBySlug(slug: string): BtlPost | null {
  const all = getAllBtlPosts();
  return all.find((p) => p.slug === slug) || null;
}
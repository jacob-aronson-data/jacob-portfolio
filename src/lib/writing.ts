import fs from "fs";
import path from "path";
import matter from "gray-matter";

const WRITING_DIR = path.join(process.cwd(), "src/content/writing");

export interface WritingPost {
  slug: string;
  title: string;
  date: string;
  summary: string;
  originalUrl?: string;
  content: string;
}

export function getAllWritingPosts(): WritingPost[] {
  if (!fs.existsSync(WRITING_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(WRITING_DIR)
    .filter((file) => file.endsWith(".md"));

  const posts = files.map((filename) => {
    const slug = filename.replace(/\.md$/, "");
    const fullPath = path.join(WRITING_DIR, filename);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
      slug,
      title: String(data.title || slug),
      date: String(data.date || ""),
      summary: String(data.summary || ""),
      originalUrl: data.originalUrl ? String(data.originalUrl) : undefined,
      content,
    };
  });

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getWritingPostBySlug(slug: string): WritingPost | null {
  const fullPath = path.join(WRITING_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  return {
    slug,
    title: String(data.title || slug),
    date: String(data.date || ""),
    summary: String(data.summary || ""),
    originalUrl: data.originalUrl ? String(data.originalUrl) : undefined,
    content,
  };
}
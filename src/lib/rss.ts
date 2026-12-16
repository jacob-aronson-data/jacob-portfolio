import { SITE_CONFIG } from "@/data/portfolio";

export interface BlogPost {
  title: string;
  link: string;
  pubDate: string;
  summary?: string;
}

export async function getLatestBlogPosts(limit = 3): Promise<BlogPost[]> {
  try {
    const res = await fetch(SITE_CONFIG.links.blogRss, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const xml = await res.text();

    // Support both Jekyll/Chirpy Atom (<entry>) and RSS (<item>) feeds
    const rawEntries = [
      ...xml.matchAll(/<(?:entry|item)>([\s\S]*?)<\/(?:entry|item)>/g),
    ].slice(0, limit);

    return rawEntries.map((match) => {
      const block = match[1];

      const rawTitle =
        block.match(/<title[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)?.[1] ||
        block.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ||
        "Untitled";

      // Atom uses <link href="..." /> while RSS uses <link>...</link>
      const link =
        block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/)?.[1] ||
        block.match(/<link[^>]*href=["']([^"']+)["']/)?.[1] ||
        block.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() ||
        SITE_CONFIG.links.blog;

      const rawDate =
        block.match(/<(?:published|updated|pubDate)>([\s\S]*?)<\/(?:published|updated|pubDate)>/)?.[1]?.trim() ||
        "";

      const rawSummary =
        block.match(/<(?:summary|description|content)[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/(?:summary|description|content)>/)?.[1] ||
        block.match(/<(?:summary|description|content)[^>]*>([\s\S]*?)<\/(?:summary|description|content)>/)?.[1] ||
        "";

      const cleanSummary = rawSummary
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 175);

      const parsed = rawDate ? new Date(rawDate) : null;
      const pubDate =
        parsed && !isNaN(parsed.getTime())
          ? parsed.toISOString().slice(0, 10)
          : "";

      return {
        title: rawTitle.replace(/&amp;/g, "&").trim(),
        link: link.startsWith("http") ? link : `${SITE_CONFIG.links.blog}${link}`,
        pubDate,
        summary: cleanSummary ? `${cleanSummary}...` : undefined,
      };
    });
  } catch {
    return [];
  }
}

export const getRecentBlogPosts = getLatestBlogPosts;
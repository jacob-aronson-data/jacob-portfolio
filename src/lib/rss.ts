import { SITE_CONFIG } from "@/data/portfolio";

export interface BlogPost {
  title: string;
  link: string;
  pubDate: string;
}

function formatDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export async function getRecentBlogPosts(limit = 3): Promise<BlogPost[]> {
  "use cache";

  try {
    const res = await fetch(SITE_CONFIG.links.blogRss);
    if (!res.ok) return [];
    const xml = await res.text();

    // Support both Atom (<entry>) and RSS (<item>) feeds
    const entryMatches = xml.match(/<(entry|item)\b[\s\S]*?<\/\1>/gi) || [];

    return entryMatches.slice(0, limit).map((block) => {
      const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const atomLinkMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
      const rssLinkMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
      const dateMatch = block.match(
        /<(published|updated|pubDate)[^>]*>([\s\S]*?)<\/\1>/i
      );

      const title = titleMatch ? decodeEntities(titleMatch[1]) : "Untitled post";
      const link = atomLinkMatch
        ? atomLinkMatch[1].trim()
        : rssLinkMatch
        ? decodeEntities(rssLinkMatch[1])
        : SITE_CONFIG.links.blog;
      const pubDate = dateMatch ? formatDate(decodeEntities(dateMatch[2])) : "";

      return { title, link, pubDate };
    });
  } catch {
    return [];
  }
}
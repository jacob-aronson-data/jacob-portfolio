import { XMLParser } from "fast-xml-parser";
import { SITE_CONFIG } from "@/data/portfolio";

export interface BlogPost {
  title: string;
  link: string;
  pubDate: string;
  excerpt: string;
  categories: string[];
}

const FALLBACK_POSTS: BlogPost[] = [
  {
    title: "Between The Lines — Data, Analytics & Visual Thinking",
    link: SITE_CONFIG.links.blog,
    pubDate: "Latest Writing",
    excerpt:
      "Read full technical breakdowns, Tableau tutorials, and data notes over on my Jekyll blog.",
    categories: ["Blog", "Analytics"],
  },
];

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>?/gm, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDate(rawDate: string): string {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function getRecentBlogPosts(limit = 3): Promise<BlogPost[]> {
  try {
    const res = await fetch(SITE_CONFIG.links.blogRss, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) return FALLBACK_POSTS;

    const xml = await res.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
    });
    const parsed = parser.parse(xml);

    // Handle Atom (Jekyll jekyll-feed default) or standard RSS 2.0
    const atomEntries = parsed?.feed?.entry;
    const rssItems = parsed?.rss?.channel?.item;
    const rawEntries = atomEntries || rssItems;

    if (!rawEntries) return FALLBACK_POSTS;

    const list = Array.isArray(rawEntries) ? rawEntries : [rawEntries];

    const posts: BlogPost[] = list.slice(0, limit).map((entry: Record<string, unknown>) => {
      const titleObj = entry.title as Record<string, string> | string | undefined;
      const title =
        typeof titleObj === "string"
          ? titleObj
          : titleObj?.["#text"] || "Untitled Post";

      let link = SITE_CONFIG.links.blog;
      if (typeof entry.link === "string") {
        link = entry.link;
      } else if (Array.isArray(entry.link)) {
        const alt = entry.link.find(
          (l: Record<string, string>) => l["@_rel"] === "alternate"
        );
        link = alt?.["@_href"] || entry.link[0]?.["@_href"] || link;
      } else if (entry.link && typeof entry.link === "object") {
        link = (entry.link as Record<string, string>)["@_href"] || link;
      }

      const rawDate = (entry.published || entry.updated || entry.pubDate || "") as string;
      const rawContent = (entry.summary || entry.description || entry.content || "") as
        | string
        | Record<string, string>;
      const contentText =
        typeof rawContent === "string" ? rawContent : rawContent?.["#text"] || "";
      const cleanText = stripHtml(contentText);
      const excerpt =
        cleanText.length > 155 ? `${cleanText.slice(0, 152)}...` : cleanText;

      let categories: string[] = [];
      if (Array.isArray(entry.category)) {
        categories = entry.category
          .map((c: string | Record<string, string>) =>
            typeof c === "string" ? c : c["@_term"] || ""
          )
          .filter(Boolean);
      } else if (entry.category) {
        const single = entry.category as string | Record<string, string>;
        const val = typeof single === "string" ? single : single["@_term"] || "";
        if (val) categories = [val];
      }

      return {
        title: stripHtml(title),
        link,
        pubDate: formatDate(rawDate),
        excerpt: excerpt || "Read the full post on Between The Lines.",
        categories: categories.slice(0, 3),
      };
    });

    return posts.length > 0 ? posts : FALLBACK_POSTS;
  } catch {
    return FALLBACK_POSTS;
  }
}
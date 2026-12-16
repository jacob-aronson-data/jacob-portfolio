import { ArrowUpRight, BookOpen } from "lucide-react";
import { BlogPost } from "@/lib/rss";
import { SITE_CONFIG } from "@/data/portfolio";

interface BlogFeedProps {
  posts: BlogPost[];
}

export default function BlogFeed({ posts }: BlogFeedProps) {
  return (
    <section
      id="writing"
      className="border-y py-20"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-surface) 35%, transparent)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p
              className="font-mono-code text-xs uppercase tracking-widest mb-2"
              style={{ color: "var(--accent-primary)" }}
            >
              02 // Writing & Notes
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Between The Lines
            </h2>
            <p
              className="text-sm mt-1.5 max-w-xl"
              style={{ color: "var(--text-secondary)" }}
            >
              Recent posts pulled directly from my Chirpy/Jekyll blog on analytics,
              visual design, and data craft.
            </p>
          </div>

          <a
            href={SITE_CONFIG.links.blog}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg border transition-colors self-start sm:self-auto"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <BookOpen className="w-4 h-4" style={{ color: "var(--accent-primary)" }} />
            <span>Visit Full Blog</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post, idx) => (
            <a
              key={`${post.link}-${idx}`}
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border p-6 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-code text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {post.pubDate}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: "var(--accent-primary)" }}
                  />
                </div>

                <h3 className="text-lg font-bold tracking-tight leading-snug group-hover:underline">
                  {post.title}
                </h3>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {post.excerpt}
                </p>
              </div>

              {post.categories.length > 0 && (
                <div className="pt-5 flex flex-wrap gap-1.5">
                  {post.categories.map((cat) => (
                    <span
                      key={cat}
                      className="font-mono-code text-[11px] px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: "var(--accent-muted)",
                        color: "var(--accent-primary)",
                      }}
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllBtlPosts, getBtlPostBySlug } from "@/lib/between-the-lines";

const TABLEAU_EMBED_REGEX =
  /(?:<div[^>]*>\s*)?<iframe[^>]*\ssrc=["'](https?:\/\/[^"']*public\.tableau\.com[^"']*)["'][^>]*>[\s\S]*?<\/iframe>(?:\s*<\/div>)?/gi;

type ContentSegment =
  | { type: "markdown"; value: string }
  | { type: "tableau"; src: string };

function TableauEmbedCard({ src, title }: { src: string; title?: string }) {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border-2 border-[var(--ink)] bg-white p-2 shadow-[4px_4px_0px_var(--ink)]">
      <iframe
        src={src}
        title={title || "Interactive Tableau Dashboard"}
        className="h-[780px] w-full rounded-xl border-0 bg-white"
        allowFullScreen
      />
    </div>
  );
}

function splitContentWithTableauEmbeds(content: string): ContentSegment[] {
  const segments: ContentSegment[] = [];
  let lastIndex = 0;

  for (const match of content.matchAll(TABLEAU_EMBED_REGEX)) {
    const fullMatch = match[0];
    const src = match[1];
    const index = match.index ?? 0;

    if (index > lastIndex) {
      const before = content.slice(lastIndex, index).trim();
      if (before) {
        segments.push({ type: "markdown", value: before });
      }
    }

    if (src) {
      segments.push({ type: "tableau", src });
    }

    lastIndex = index + fullMatch.length;
  }

  if (lastIndex < content.length) {
    const after = content.slice(lastIndex).trim();
    if (after) {
      segments.push({ type: "markdown", value: after });
    }
  }

  return segments;
}

export async function generateStaticParams() {
  return getAllBtlPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBtlPostBySlug(slug);
  if (!post) return {};
  return {
    title: `${post.title} — Between The Lines`,
    description: post.excerpt,
  };
}

export default async function BtlArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBtlPostBySlug(slug);
  if (!post) notFound();

  const allPosts = getAllBtlPosts();
  const morePosts = allPosts.filter((p) => p.slug !== post.slug);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Compact Between The Lines Publication Header */}
      <header className="border-b-2 border-[var(--ink)]/15 bg-[var(--paper)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link
            href="/between-the-lines"
            className="inline-flex items-center gap-2.5 font-extrabold text-[var(--ink)] hover:text-[var(--cobalt)]"
          >
            <Image
              src="/btl-logo.png"
              alt="Between The Lines"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg border border-[var(--ink)] bg-white object-contain p-0.5"
            />
            <span>Between The Lines</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-[var(--cobalt)] hover:text-[var(--coral)]"
          >
            ← Jacob Aronson
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        {/* Article Header */}
        <div className="border-b-2 border-[var(--ink)]/15 pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
            <span className="rounded-full bg-[var(--cobalt)] px-3 py-1 text-white">
              {post.sport}
            </span>
            <span className="text-[var(--ink)]/60">{post.date}</span>
            <span className="text-[var(--ink)]/60">· {post.readingTime} min read</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            {post.title}
          </h1>

          {post.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-[var(--ink)]/15 bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[var(--ink)]/75"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Article Body */}
        <article className="mt-10 space-y-6 text-[17px] leading-relaxed">
          {splitContentWithTableauEmbeds(post.content).map((segment, index) => {
            if (segment.type === "tableau") {
              return (
                <TableauEmbedCard
                  key={`tableau-${index}`}
                  src={segment.src}
                  title={post.title}
                />
              );
            }

            return (
              <ReactMarkdown
                key={`md-${index}`}
                remarkPlugins={[remarkGfm]}
                components={{
                  h2: ({ children }) => (
                    <h2 className="mt-12 border-b border-[var(--ink)]/15 pb-2 text-2xl font-extrabold sm:text-3xl">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="mt-8 text-xl font-extrabold">{children}</h3>
                  ),
                  p: ({ children }) => <p className="leading-relaxed">{children}</p>,
                  ul: ({ children }) => (
                    <ul className="list-disc space-y-2 pl-6">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal space-y-2 pl-6">{children}</ol>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="rounded-r-xl border-l-4 border-[var(--marigold)] bg-white/90 px-5 py-3.5 italic text-[var(--ink)]/90">
                      {children}
                    </blockquote>
                  ),
                  table: ({ children }) => (
                    <div className="my-6 overflow-x-auto rounded-xl border-2 border-[var(--ink)] bg-white shadow-[4px_4px_0px_var(--ink)]">
                      <table className="w-full border-collapse text-left text-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="border-b-2 border-[var(--ink)] bg-[var(--marigold)]/40 font-extrabold">
                      {children}
                    </thead>
                  ),
                  th: ({ children }) => <th className="px-4 py-3">{children}</th>,
                  td: ({ children }) => (
                    <td className="border-t border-[var(--ink)]/15 px-4 py-3 align-top">
                      {children}
                    </td>
                  ),
                  code: ({ children }) => (
                    <code className="rounded bg-[var(--ink)]/10 px-1.5 py-0.5 font-mono text-sm">
                      {children}
                    </code>
                  ),
                  img: ({ src, alt }) => (
                    <figure className="my-8 overflow-hidden rounded-2xl border-2 border-[var(--ink)] bg-white p-2 shadow-[4px_4px_0px_var(--ink)]">
                      <img
                        src={src}
                        alt={alt || ""}
                        className="mx-auto max-h-[560px] w-full object-contain"
                      />
                      {alt && (
                        <figcaption className="px-3 py-2 text-center text-xs font-medium text-[var(--ink)]/70">
                          {alt}
                        </figcaption>
                      )}
                    </figure>
                  ),
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      className="font-semibold text-[var(--cobalt)] underline hover:text-[var(--coral)]"
                      target={href?.startsWith("http") ? "_blank" : undefined}
                      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {segment.value}
              </ReactMarkdown>
            );
          })}
        </article>

        {/* More from Between The Lines */}
        {morePosts.length > 0 && (
          <section className="mt-16 border-t-2 border-[var(--ink)]/15 pt-10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">More from Between The Lines</h2>
              <Link
                href="/between-the-lines"
                className="text-sm font-bold text-[var(--cobalt)] hover:text-[var(--coral)]"
              >
                All posts →
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {morePosts.map((other) => (
                <Link
                  key={other.slug}
                  href={`/between-the-lines/${other.slug}`}
                  className="rounded-2xl border-2 border-[var(--ink)] bg-white p-5 shadow-[3px_3px_0px_var(--ink)] transition hover:-translate-y-0.5"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--cobalt)]">
                    {other.sport} · {other.date}
                  </span>
                  <h3 className="mt-1.5 text-lg font-extrabold leading-snug">
                    {other.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
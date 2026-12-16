import Link from "next/link";
import Image from "next/image";
import { getAllBtlPosts } from "@/lib/between-the-lines";

export const metadata = {
  title: "Between The Lines — Sports Analytics by Jacob Aronson",
  description: "Answering random sports analytics curiosities with robust statistical analyses.",
};

export default async function BetweenTheLinesPage({
  searchParams,
}: {
  searchParams: Promise<{ sport?: string }>;
}) {
  const { sport } = await searchParams;
  const allPosts = getAllBtlPosts();
  const sports = ["All", ...Array.from(new Set(allPosts.map((p) => p.sport)))];
  const activeSport = sport && sports.includes(sport) ? sport : "All";
  const posts =
    activeSport === "All"
      ? allPosts
      : allPosts.filter((p) => p.sport.toLowerCase() === activeSport.toLowerCase());

  const [featured, ...rest] = posts;

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Publication Top Bar — distinct Between The Lines masthead in the same design system */}
      <header className="border-b-2 border-[var(--ink)]/15 bg-[var(--paper)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--cobalt)] hover:text-[var(--coral)]"
          >
            <span>←</span>
            <span>Jacob Aronson</span>
          </Link>

          <span className="rounded-full border border-[var(--ink)]/20 bg-white/70 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            Sports Analytics Publication
          </span>
        </div>

        <div className="mx-auto max-w-5xl px-6 pb-10 pt-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Image
              src="/btl-logo.png"
              alt="Between The Lines"
              width={72}
              height={72}
              className="h-16 w-16 rounded-2xl border-2 border-[var(--ink)] bg-white object-contain p-1.5 shadow-[4px_4px_0px_var(--ink)]"
            />
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                Between The Lines
              </h1>
              <p className="mt-2 max-w-2xl text-lg text-[var(--ink)]/80">
                Answering random sports analytics curiosities with robust statistical analyses.
              </p>
            </div>
          </div>

          {/* Sport Filter Pills */}
          <nav aria-label="Filter by sport" className="mt-7 flex flex-wrap gap-2">
            {sports.map((s) => {
              const isActive = s === activeSport;
              const href = s === "All" ? "/between-the-lines" : `/between-the-lines?sport=${encodeURIComponent(s)}`;
              return (
                <Link
                  key={s}
                  href={href}
                  className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition ${
                    isActive
                      ? "border-[var(--ink)] bg-[var(--marigold)] text-[var(--ink)] shadow-[3px_3px_0px_var(--ink)]"
                      : "border-[var(--ink)]/20 bg-white/80 text-[var(--ink)] hover:border-[var(--ink)]"
                  }`}
                >
                  {s}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        {/* Featured Latest Deep-Dive */}
        {featured && (
          <article className="group rounded-3xl border-2 border-[var(--ink)] bg-white p-6 shadow-[6px_6px_0px_var(--ink)] sm:p-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
              <span className="rounded-full bg-[var(--cobalt)] px-3 py-1 text-white">
                {featured.sport}
              </span>
              <span className="text-[var(--ink)]/60">{featured.date}</span>
              <span className="text-[var(--ink)]/60">· {featured.readingTime} min read</span>
            </div>

            <Link href={`/between-the-lines/${featured.slug}`} className="mt-4 block">
              <h2 className="text-2xl font-extrabold leading-tight group-hover:text-[var(--cobalt)] sm:text-4xl">
                {featured.title}
              </h2>
            </Link>

            <p className="mt-3 max-w-3xl text-base text-[var(--ink)]/80 sm:text-lg">
              {featured.excerpt}
            </p>

            {featured.image && (
              <Link
                href={`/between-the-lines/${featured.slug}`}
                className="mt-6 block overflow-hidden rounded-2xl border border-[var(--ink)]/15 bg-[var(--paper)]"
              >
                <img
                  src={featured.image}
                  alt={featured.title}
                  className="max-h-[420px] w-full object-contain p-2"
                />
              </Link>
            )}

            <div className="mt-6">
              <Link
                href={`/between-the-lines/${featured.slug}`}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--ink)] bg-[var(--marigold)] px-5 py-2 text-sm font-extrabold text-[var(--ink)] shadow-[3px_3px_0px_var(--ink)] transition hover:-translate-y-0.5"
              >
                Read full analysis <span>→</span>
              </Link>
            </div>
          </article>
        )}

        {/* Remaining Articles */}
        {rest.length > 0 && (
          <section className="mt-12 space-y-6">
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-[var(--ink)]/60">
              More Analyses
            </h3>
            <div className="grid gap-6 md:grid-cols-2">
              {rest.map((post) => (
                <article
                  key={post.slug}
                  className="flex flex-col justify-between rounded-2xl border-2 border-[var(--ink)] bg-white p-6 shadow-[4px_4px_0px_var(--ink)]"
                >
                  <div>
                    <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider">
                      <span className="rounded-full bg-[var(--cobalt)]/10 px-2.5 py-0.5 text-[var(--cobalt)]">
                        {post.sport}
                      </span>
                      <span className="text-[var(--ink)]/60">{post.date}</span>
                      <span className="text-[var(--ink)]/60">· {post.readingTime} min</span>
                    </div>

                    <Link href={`/between-the-lines/${post.slug}`} className="mt-3 block">
                      <h2 className="text-xl font-extrabold leading-snug hover:text-[var(--cobalt)]">
                        {post.title}
                      </h2>
                    </Link>

                    <p className="mt-2.5 text-sm text-[var(--ink)]/80">{post.excerpt}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[var(--ink)]/10">
                    <Link
                      href={`/between-the-lines/${post.slug}`}
                      className="text-sm font-bold text-[var(--cobalt)] hover:text-[var(--coral)]"
                    >
                      Read article →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
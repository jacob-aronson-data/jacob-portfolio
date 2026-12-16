import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { getAllWritingPosts } from "@/lib/writing";
import { getLatestBlogPosts } from "@/lib/rss";
import { SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `Blogs — ${SITE_CONFIG.name}`,
  description:
    "Technical BI tutorials from The Data School and statistical sports analytics essays from Between The Lines.",
};

export default async function WritingIndexPage() {
  const allDataSchoolPosts = getAllWritingPosts();
  const topDataSchool = allDataSchoolPosts.slice(0, 5);
  const topPersonalPosts = await getLatestBlogPosts(5);

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full bg-[#f2f4fb] text-[#171a3d] pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="w-full px-6 md:px-12 space-y-10">
          {/* Page Header */}
          <div className="space-y-3 border-b-2 border-[#171a3d]/15 pb-8">
            <p className="text-sm font-bold">
              <Link href="/" className="underline text-[#2b3bd6]">
                ← Back to home
              </Link>
            </p>
            <h1 className="text-[2.75rem] sm:text-[4rem] text-[#171a3d]">
              Blogs
            </h1>
            <p className="text-lg text-[#171a3d]/85 max-w-[65ch]">
              Technical Tableau & Alteryx tutorials from my time at The Data
              School alongside statistical sports analytics from Between The
              Lines.
            </p>
          </div>

          {/* 50/50 Split Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-14 items-start">
            {/* LEFT COLUMN: The Data School */}
            <section className="space-y-6">
              <div className="flex items-baseline justify-between gap-4 border-b-2 border-[#171a3d] pb-3">
                <div>
                  <h2 className="text-[1.85rem] sm:text-[2.25rem] text-[#171a3d]">
                    The Data School
                  </h2>
                  <p className="text-sm text-[#171a3d]/75">
                    Rehosted tutorials, workflows, and BI deep dives
                  </p>
                </div>
                <Link
                  href="/writing/data-school"
                  className="text-sm sm:text-base font-bold underline text-[#2b3bd6] shrink-0"
                >
                  View all ({allDataSchoolPosts.length})
                </Link>
              </div>

              <div className="divide-y-2 divide-[#171a3d]/15 border-b-2 border-[#171a3d]/15">
                {topDataSchool.map((post) => (
                  <article key={post.slug} className="py-5 space-y-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-[1.3rem] sm:text-[1.45rem] leading-snug">
                        <Link
                          href={`/writing/${post.slug}`}
                          className="underline text-[#171a3d] hover:text-[#2b3bd6]"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      {post.date && post.date !== "2026-01-01" && (
                        <time className="text-xs sm:text-sm font-bold text-[#171a3d]/65 shrink-0">
                          {post.date}
                        </time>
                      )}
                    </div>
                    {post.summary && (
                      <p className="text-[0.975rem] text-[#171a3d]/85">
                        {post.summary}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* RIGHT COLUMN: Between The Lines */}
            <section className="space-y-6 lg:border-l-2 lg:border-[#171a3d]/15 lg:pl-12">
              <div className="flex items-baseline justify-between gap-4 border-b-2 border-[#2b3bd6] pb-3">
                <div>
                  <h2 className="text-[1.85rem] sm:text-[2.25rem] text-[#171a3d]">
                    Between The Lines
                  </h2>
                  <p className="text-sm text-[#171a3d]/75">
                    Personal sports analytics & statistical experiments
                  </p>
                </div>
                <a
                  href={SITE_CONFIG.links.blog}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm sm:text-base font-bold underline text-[#2b3bd6] shrink-0"
                >
                  View all →
                </a>
              </div>

              {topPersonalPosts.length === 0 ? (
                <p className="text-base text-[#171a3d]/75">
                  Latest posts available on{" "}
                  <a
                    href={SITE_CONFIG.links.blog}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#2b3bd6] font-bold"
                  >
                    Between The Lines
                  </a>
                  .
                </p>
              ) : (
                <div className="divide-y-2 divide-[#171a3d]/15 border-b-2 border-[#171a3d]/15">
                  {topPersonalPosts.map((post) => (
                    <article key={post.link} className="py-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-[1.3rem] sm:text-[1.45rem] leading-snug">
                          <a
                            href={post.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline text-[#171a3d] hover:text-[#2b3bd6]"
                          >
                            {post.title}
                          </a>
                        </h3>
                        {post.pubDate && (
                          <time className="text-xs sm:text-sm font-bold text-[#171a3d]/65 shrink-0">
                            {post.pubDate}
                          </time>
                        )}
                      </div>
                      {post.summary && (
                        <p className="text-[0.975rem] text-[#171a3d]/85">
                          {post.summary}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { getAllWritingPosts } from "@/lib/writing";
import { SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `The Data School Archive — ${SITE_CONFIG.name}`,
  description:
    "All rehosted Tableau, Alteryx, and analytics tutorials by Jacob Aronson from The Data School.",
};

export default function DataSchoolArchivePage() {
  const posts = getAllWritingPosts();

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full bg-[#f2f4fb] text-[#171a3d] pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 space-y-10">
          <div className="space-y-3 border-b-2 border-[#171a3d]/15 pb-8">
            <p className="text-sm font-bold">
              <Link href="/writing" className="underline text-[#2b3bd6]">
                ← Back to Blogs
              </Link>
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="text-[2.5rem] sm:text-[3.5rem] text-[#171a3d]">
                The Data School ({posts.length})
              </h1>
              <a
                href="https://www.thedataschool.com/blog/jacob-aronson/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-bold underline text-[#2b3bd6]"
              >
                Original author profile
              </a>
            </div>
            <p className="text-lg text-[#171a3d]/85 max-w-[60ch]">
              Complete archive of tutorials, Tableau & Alteryx workflows, and
              data modeling write-ups.
            </p>
          </div>

          <div className="divide-y-2 divide-[#171a3d]/15 border-b-2 border-[#171a3d]/15">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 sm:gap-8"
              >
                <div className="space-y-2">
                  <h2 className="text-[1.4rem] sm:text-[1.6rem] leading-snug">
                    <Link
                      href={`/writing/${post.slug}`}
                      className="underline text-[#171a3d] hover:text-[#2b3bd6]"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  {post.summary && (
                    <p className="text-base text-[#171a3d]/85">
                      {post.summary}
                    </p>
                  )}
                </div>

                {post.date && post.date !== "2026-01-01" && (
                  <time className="text-sm font-bold text-[#171a3d]/65 shrink-0">
                    {post.date}
                  </time>
                )}
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
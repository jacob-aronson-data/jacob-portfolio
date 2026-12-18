import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG } from "@/data/portfolio";
import type { BtlPost } from "@/lib/between-the-lines";

interface HeroCanvasProps {
  recentPosts: BtlPost[];
}

export default function HeroCanvas({ recentPosts }: HeroCanvasProps) {
  return (
    <section className="w-full bg-[#f2f4fb] text-[#171a3d] pt-10 pb-14 sm:pt-14 sm:pb-16 border-b-2 border-[#171a3d]/15">
      <div className="w-full px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left (5 cols): Name, confident intro, and profile links */}
        <div className="lg:col-span-5 space-y-5">
          <h1 className="text-[3.25rem] sm:text-[4.5rem] xl:text-[5rem] leading-[1.05] text-[#171a3d]">
            {SITE_CONFIG.name}
          </h1>

          <p className="text-lg leading-relaxed text-[#171a3d]/85 max-w-[44ch]">
            {SITE_CONFIG.heroSentence}
          </p>

          <nav
            aria-label="Profiles"
            className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-base font-bold"
          >
            <a
              href={SITE_CONFIG.links.tableau}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 text-[#2b3bd6]"
            >
              Tableau Public
            </a>
            <a
              href={SITE_CONFIG.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 text-[#2b3bd6]"
            >
              GitHub
            </a>
            <a
              href={SITE_CONFIG.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 text-[#2b3bd6]"
            >
              LinkedIn
            </a>
          </nav>
        </div>

        {/* Right (7 cols): Between The Lines feed with logo and subtitle */}
        <div className="lg:col-span-7 border-t-2 border-[#171a3d]/15 pt-8 lg:border-t-0 lg:pt-0 lg:border-l-2 lg:border-[#171a3d]/15 lg:pl-10 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[1.5rem] sm:text-[1.75rem] leading-tight text-[#171a3d]">
                  Between The Lines
                </h2>
                <Image
                  src="/btl-logo.png"
                  alt="Between The Lines logo"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain shrink-0"
                />
              </div>
              <p className="text-sm leading-relaxed text-[#171a3d]/70">
                My blog on statistics, sports analytics, and visual storytelling.
              </p>
            </div>

            <Link
              href={SITE_CONFIG.links.blog}
              className="text-sm font-bold underline underline-offset-4 text-[#2b3bd6] shrink-0 pt-1"
            >
              All posts
            </Link>
          </div>

          <div className="border-t-2 border-[#171a3d]/15">
            {recentPosts.slice(0, 3).map((post) => (
              <article
                key={post.slug}
                className="border-b-2 border-[#171a3d]/15 py-4 space-y-1.5"
              >
                <h3 className="text-[1.15rem] sm:text-[1.25rem] leading-[1.35]">
                  <Link
                    href={`/between-the-lines/${post.slug}`}
                    className="underline underline-offset-4 decoration-[#171a3d]/45 hover:decoration-[#171a3d] text-[#171a3d]"
                  >
                    {post.title}
                  </Link>
                </h3>
                {post.date && (
                  <p className="text-sm text-[#171a3d]/65">{post.date}</p>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
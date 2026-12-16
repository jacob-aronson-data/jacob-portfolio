import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { getAllWritingPosts, getWritingPostBySlug } from "@/lib/writing";
import { SITE_CONFIG } from "@/data/portfolio";

export function generateStaticParams() {
  return getAllWritingPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getWritingPostBySlug(slug);
  if (!post) return {};

  return {
    title: `${post.title} — ${SITE_CONFIG.name}`,
    description: post.summary,
  };
}

export default async function WritingPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getWritingPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full bg-[#f2f4fb] text-[#171a3d] pt-10 pb-20 sm:pt-14 sm:pb-24">
        <article className="max-w-3xl mx-auto px-6 sm:px-8">
          <header className="space-y-4 border-b-2 border-[#171a3d]/15 pb-8 mb-10">
            <p className="text-sm font-bold">
              <Link href="/writing" className="underline text-[#2b3bd6]">
                ← All Data School writing
              </Link>
            </p>

            <h1 className="text-[2.25rem] sm:text-[3.25rem] leading-tight text-[#171a3d]">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#171a3d]/70">
              {post.date && post.date !== "2026-01-01" && (
                <>
                  <span>Published {post.date}</span>
                  <span>·</span>
                </>
              )}
              {post.originalUrl && (
                <a
                  href={post.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#2b3bd6] font-bold"
                >
                  Originally published on The Data School
                </a>
              )}
            </div>
          </header>

          <div className="space-y-5 text-[1.075rem] leading-[1.72] text-[#171a3d]/95 [&_h2]:text-[1.65rem] [&_h2]:pt-6 [&_h2]:pb-1 [&_h3]:text-[1.3rem] [&_h3]:pt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_a]:underline [&_a]:text-[#2b3bd6] [&_code]:bg-white [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:border [&_code]:border-[#171a3d]/15 [&_pre]:bg-[#171a3d] [&_pre]:text-white [&_pre]:p-4 [&_pre]:overflow-x-auto [&_pre_code]:bg-transparent [&_pre_code]:border-none [&_pre_code]:p-0 [&_blockquote]:border-l-4 [&_blockquote]:border-[#ff6b4a] [&_blockquote]:pl-4 [&_blockquote]:italic [&_img]:w-full [&_img]:border-2 [&_img]:border-[#171a3d]/15 [&_img]:bg-white [&_img]:my-6">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {post.content}
            </ReactMarkdown>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
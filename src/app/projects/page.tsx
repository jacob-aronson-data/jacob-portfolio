import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { DASHBOARDS, SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `Data Projects — ${SITE_CONFIG.name}`,
  description:
    "Interactive Tableau dashboards, statistical models, and data storytelling projects by Jacob Aronson.",
};

export default function ProjectsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full bg-[#f2f4fb] text-[#171a3d] pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="w-full px-6 md:px-12 space-y-10">
          <div className="space-y-3 border-b-2 border-[#171a3d]/15 pb-8">
            <p className="text-sm font-bold">
              <Link href="/" className="underline text-[#2b3bd6]">
                ← Back to home
              </Link>
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="text-[2.75rem] sm:text-[4rem] text-[#171a3d]">
                Data Projects
              </h1>
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  href="/projects/broadway"
                  className="text-base font-bold underline text-[#6e2336]"
                >
                  Interactive Broadway Dashboard
                </Link>
                <a
                  href={SITE_CONFIG.links.tableau}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-bold underline text-[#2b3bd6]"
                >
                  Full Tableau Public profile
                </a>
              </div>
            </div>
            <p className="text-lg text-[#171a3d]/85 max-w-[58ch]">
              Interactive dashboards and visual analyses built in Tableau,
              spanning business KPIs, public polling, sports, and spatial data.
            </p>
          </div>

          <section className="border-2 border-[#6e2336]/30 border-t-4 border-t-[#6e2336] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-[60ch]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
                Featured Live App
              </p>
              <h2 className="text-[1.5rem] leading-tight text-[#171a3d]">
                Broadway Grosses &amp; Capacity Dashboard
              </h2>
              <p className="text-[1rem] text-[#171a3d]/85">
                Weekly box office totals, PoP comparisons, per-show highs and
                lows, demand-vs-price scatter plot, and production rankings.
              </p>
            </div>
            <Link
              href="/projects/broadway"
              className="border border-[#171a3d] bg-[#171a3d] px-4 py-2.5 text-sm font-bold text-white no-underline hover:bg-[#6e2336] hover:border-[#6e2336]"
            >
              Open Broadway Dashboard →
            </Link>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-12 items-start">
            {DASHBOARDS.map((item) => (
              <article key={item.id} className="space-y-4">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12">
                  <Image
                    src={item.imagePath}
                    alt={item.questionTitle}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-top"
                  />
                </div>

                <div className="space-y-2">
                  <h2 className="text-[1.4rem] leading-tight">
                    {item.questionTitle}
                  </h2>
                  <p className="text-[1rem] text-[#171a3d]/85">
                    {item.description}
                  </p>
                  <p className="pt-0.5">
                    <a
                      href={item.tableauUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold underline text-[#2b3bd6]"
                    >
                      Open on Tableau Public
                    </a>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
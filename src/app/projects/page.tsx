import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { DASHBOARDS, SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `Data Projects — ${SITE_CONFIG.name}`,
  description:
    "Interactive web dashboards, Tableau workbooks, and future Sigma Computing data projects by Jacob Aronson.",
};

interface RepertoireApp {
  id: string;
  title: string;
  platform: "Next.js App" | "Sigma Computing";
  status: "Live" | "Planned";
  description: string;
  href?: string;
}

const INTERACTIVE_REPERTOIRE: RepertoireApp[] = [
  {
    id: "broadway",
    title: "Broadway Grosses & Capacity Dashboard",
    platform: "Next.js App",
    status: "Live",
    description:
      "Weekly box office KPIs, PoP deltas, per-show highs and lows, demand-vs-price scatter plot, and optional show spotlight.",
    href: "/projects/broadway",
  },
  {
    id: "sigma-repertoire",
    title: "Sigma Computing Data Apps (Repertoire Slot)",
    platform: "Sigma Computing",
    status: "Planned",
    description:
      "Reserved data-project track for cloud warehouse workbooks, operational KPIs, and live writeback models.",
  },
];

export default function ProjectsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full bg-[#f2f4fb] text-[#171a3d] pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="w-full px-6 md:px-12 space-y-12">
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
              <a
                href={SITE_CONFIG.links.tableau}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-bold underline text-[#2b3bd6]"
              >
                Full Tableau Public profile
              </a>
            </div>
            <p className="text-lg text-[#171a3d]/85 max-w-[64ch]">
              Unified repertoire of interactive web dashboards, Tableau Public
              workbooks, and upcoming Sigma Computing applications.
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="text-[1.75rem] text-[#171a3d]">
              Interactive Apps &amp; Warehouse Repertoire
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {INTERACTIVE_REPERTOIRE.map((app) => (
                <article
                  key={app.id}
                  className="border-2 border-[#171a3d]/15 border-t-4 border-t-[#6e2336] bg-white p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
                      <span className="text-[#6e2336]">{app.platform}</span>
                      <span className="text-[#171a3d]/70">{app.status}</span>
                    </div>
                    <h3 className="text-[1.45rem] leading-tight text-[#171a3d]">
                      {app.title}
                    </h3>
                    <p className="text-[1rem] text-[#171a3d]/85">
                      {app.description}
                    </p>
                  </div>
                  {app.href ? (
                    <Link
                      href={app.href}
                      className="inline-flex w-fit border border-[#171a3d] bg-[#171a3d] px-4 py-2 text-sm font-bold text-white no-underline hover:bg-[#6e2336] hover:border-[#6e2336]"
                    >
                      Open Dashboard →
                    </Link>
                  ) : (
                    <span className="text-sm font-semibold text-[#171a3d]/60">
                      Repertoire slot ready for future Sigma link
                    </span>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-[1.75rem] text-[#171a3d]">
              Tableau Public Workbooks
            </h2>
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
                    <h3 className="text-[1.4rem] leading-tight">
                      {item.questionTitle}
                    </h3>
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
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { DASHBOARDS, SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `Data Projects — ${SITE_CONFIG.name}`,
  description:
    "Interactive dashboards, Tableau workbooks, and future Sigma Computing data projects by Jacob Aronson.",
};

interface DataProjectEntry {
  id: string;
  title: string;
  platform: "Next.js App" | "Tableau Public" | "Sigma Computing";
  description: string;
  href?: string;
  external?: boolean;
  imagePath?: string;
  badge?: string;
}

export default function ProjectsPage() {
  const catalog: DataProjectEntry[] = [
    {
      id: "broadway-app",
      title: "Broadway Grosses & Capacity Dashboard",
      platform: "Next.js App",
      description:
        "Weekly box office KPIs, PoP deltas, per-show highs and lows, demand-vs-price scatter plot, and optional production spotlight.",
      href: "/projects/broadway",
      badge: "BWY",
    },
    ...DASHBOARDS.map((item) => ({
      id: item.id,
      title: item.questionTitle,
      platform: "Tableau Public" as const,
      description: item.description,
      href: item.tableauUrl,
      external: true,
      imagePath: item.imagePath,
    })),
    {
      id: "sigma-repertoire",
      title: "Sigma Computing Data Apps (Upcoming)",
      platform: "Sigma Computing",
      description:
        "Reserved repertoire track for cloud warehouse workbooks, operational KPIs, and writeback models.",
      badge: "SIGMA",
    },
  ];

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
              <a
                href={SITE_CONFIG.links.tableau}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-bold underline text-[#2b3bd6]"
              >
                Full Tableau Public profile
              </a>
            </div>
            <p className="text-lg text-[#171a3d]/85 max-w-[62ch]">
              Unified repertoire of interactive web apps, Tableau Public
              workbooks, and upcoming Sigma Computing projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-12 items-start">
            {catalog.map((item) => (
              <article key={item.id} className="space-y-4">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12">
                  {item.imagePath ? (
                    <Image
                      src={item.imagePath}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-[#101b36] p-5 text-white border-t-4 border-t-[#6e2336]">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#f3c6d0]">
                        {item.platform}
                      </span>
                      <div>
                        <p className="text-3xl font-black tracking-tight">
                          {item.badge ?? "APP"}
                        </p>
                        <p className="text-xs text-white/80 mt-1">
                          {item.href ? "Interactive Data Project" : "Repertoire Slot"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
                    {item.platform}
                  </p>
                  <h2 className="text-[1.4rem] leading-tight">{item.title}</h2>
                  <p className="text-[1rem] text-[#171a3d]/85">{item.description}</p>
                  <p className="pt-0.5">
                    {item.href && item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold underline text-[#2b3bd6]"
                      >
                        Open on Tableau Public
                      </a>
                    ) : item.href ? (
                      <Link
                        href={item.href}
                        className="font-bold underline text-[#6e2336]"
                      >
                        Open interactive dashboard
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold text-[#171a3d]/60">
                        Coming to repertoire
                      </span>
                    )}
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
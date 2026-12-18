import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { DASHBOARDS, SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `Data Projects — ${SITE_CONFIG.name}`,
  description:
    "Interactive dashboards, spatial research, Tableau workbooks, and upcoming Sigma Computing projects by Jacob Aronson.",
};

interface DataProjectEntry {
  id: string;
  title: string;
  platform: "PDF Paper" | "Tableau Public" | "Sigma Computing";
  description: string;
  href?: string;
  external?: boolean;
  imagePath?: string;
  badge?: string;
}

export default function ProjectsPage() {
  const mappedDashboards: DataProjectEntry[] = DASHBOARDS.map((item) => ({
    id: item.id,
    title: item.questionTitle,
    platform: "Tableau Public" as const,
    description: item.description,
    href: item.tableauUrl,
    external: true,
    imagePath: item.imagePath,
  }));

  const treesEntry: DataProjectEntry = {
    id: "nyc-trees",
    title:
      "A Spatial Analysis of the Socioeconomic Factors Behind City Tree Stewardship",
    platform: "PDF Paper",
    description:
      "2015 NYC Street Tree Census and ACS tract spatial analysis (full 10-page paper).",
    href: "/papers/nyc-tree-stewardship.pdf",
    external: true,
    imagePath: "/projects/nyc-trees/tract-density.png",
  };

  const businessProject =
    mappedDashboards.find((d) =>
      /business|revenue|sales|membership|commerce|retail/i.test(`${d.id} ${d.title}`)
    ) ?? mappedDashboards[0];

  const musicProject =
    mappedDashboards.find((d) =>
      /music|spotify|audio|song|track|album/i.test(`${d.id} ${d.title}`)
    ) ?? mappedDashboards[1];

  const orderedTop = [businessProject, treesEntry, musicProject].filter(
    (entry): entry is DataProjectEntry => Boolean(entry)
  );
  const usedIds = new Set(orderedTop.map((e) => e.id));

  const catalog: DataProjectEntry[] = [
    ...orderedTop,
    ...mappedDashboards.filter((d) => !usedIds.has(d.id)),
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
      <main className="flex-1 w-full bg-[#f2f4fb] text-[#171a3d] pt-6 pb-12 sm:pt-8 sm:pb-16">
        <div className="w-full px-6 md:px-12 space-y-6">
          <div className="space-y-2 border-b-2 border-[#171a3d]/15 pb-5">
            <p className="text-sm font-bold">
              <Link href="/" className="underline text-[#2b3bd6]">
                ← Back to home
              </Link>
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="text-[2.25rem] sm:text-[3.25rem] leading-tight text-[#171a3d]">
                Data Projects
              </h1>
              <a
                href={SITE_CONFIG.links.tableau}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm sm:text-base font-bold underline text-[#2b3bd6]"
              >
                Full Tableau Public profile
              </a>
            </div>
            <p className="text-base sm:text-lg text-[#171a3d]/85 max-w-[64ch]">
              Unified repertoire of spatial research, Tableau Public workbooks, and
              upcoming Sigma Computing projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-8 items-start">
            {catalog.map((item) => {
              const artwork = (
                <>
                  {item.imagePath ? (
                    <Image
                      src={item.imagePath}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-[#171a3d] p-5 text-white border-t-4 border-t-[#2b3bd6]">
                      <span className="text-xs font-bold uppercase tracking-wider text-white/75">
                        {item.platform}
                      </span>
                      <div>
                        <p className="text-3xl font-black tracking-tight">
                          {item.badge ?? "APP"}
                        </p>
                        <p className="text-xs text-white/80 mt-1">
                          Repertoire Slot
                        </p>
                      </div>
                    </div>
                  )}
                </>
              );

              return (
                <article key={item.id} className="space-y-2.5">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12 hover:border-[#171a3d]/40 transition">
                    {item.href && item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block relative h-full w-full"
                      >
                        {artwork}
                      </a>
                    ) : item.href ? (
                      <Link href={item.href} className="block relative h-full w-full">
                        {artwork}
                      </Link>
                    ) : (
                      artwork
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#171a3d]/70">
                      {item.platform}
                    </p>
                    <h2 className="text-[1.2rem] sm:text-[1.3rem] leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#171a3d]/85 line-clamp-2">
                      {item.description}
                    </p>
                    <p className="pt-0.5 text-sm">
                      {item.href && item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold underline text-[#2b3bd6]"
                        >
                          {item.id === "nyc-trees"
                            ? "Open PDF"
                            : "Open on Tableau Public"}
                        </a>
                      ) : item.href ? (
                        <Link
                          href={item.href}
                          className="font-bold underline text-[#2b3bd6]"
                        >
                          Open
                        </Link>
                      ) : (
                        <span className="text-sm font-semibold text-[#171a3d]/60">
                          Coming to repertoire
                        </span>
                      )}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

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
  platform: "Spatial Research" | "Next.js App" | "Tableau Public" | "Sigma Computing";
  description: string;
  href?: string;
  external?: boolean;
  imagePath?: string;
  badge?: string;
  featured?: boolean;
}

function NycTreesCardArtwork() {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#f4f7fa] text-[#101b36]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 640 360" className="block h-full w-full">
        <rect x="0" y="0" width="640" height="360" fill="#f4f7fa" />
        <rect x="0" y="0" width="640" height="52" fill="#101b36" />
        <rect x="0" y="52" width="640" height="6" fill="#6e2336" />
        <text x="24" y="34" fill="#ffffff" fontSize="18" fontWeight="700" letterSpacing="2">
          NYC TREE STEWARDSHIP
        </text>
        <text x="616" y="33" textAnchor="end" fill="#f3c6d0" fontSize="12" fontWeight="700">
          FEATURED PAPER
        </text>
        <rect x="24" y="78" width="256" height="258" fill="#ffffff" stroke="#101b36" strokeOpacity="0.18" />
        <rect x="24" y="78" width="256" height="5" fill="#6e2336" />
        <text x="40" y="112" fill="#64748b" fontSize="11" fontWeight="700">TRACTS MODELED</text>
        <text x="40" y="148" fill="#101b36" fontSize="30" fontWeight="800">1,976</text>
        <text x="40" y="188" fill="#64748b" fontSize="11" fontWeight="700">MODEL 5 AIC</text>
        <text x="40" y="224" fill="#101b36" fontSize="26" fontWeight="800">3,403,255</text>
        <rect x="40" y="252" width="224" height="64" fill="#f8f2f4" stroke="#6e2336" strokeOpacity="0.3" />
        <text x="52" y="276" fill="#6e2336" fontSize="11" fontWeight="700">KEY DRIVER</text>
        <text x="52" y="302" fill="#101b36" fontSize="13" fontWeight="600">% Renters (+0.69)</text>
        <rect x="296" y="78" width="320" height="258" fill="#ffffff" stroke="#101b36" strokeOpacity="0.18" />
        <text x="316" y="110" fill="#101b36" fontSize="13" fontWeight="700">ACS Tract Associations (Model 5)</text>
        <text x="316" y="146" fill="#101b36" fontSize="12">Renters % (+)</text>
        <rect x="448" y="134" width="142" height="14" fill="#101b36" />
        <text x="316" y="186" fill="#101b36" fontSize="12">Median Income (+)</text>
        <rect x="448" y="174" width="108" height="14" fill="#24476e" />
        <text x="316" y="226" fill="#101b36" fontSize="12">Median Age (-)</text>
        <rect x="448" y="214" width="92" height="14" fill="#6e2336" />
        <text x="316" y="266" fill="#101b36" fontSize="12">Household Size (-)</text>
        <rect x="448" y="254" width="124" height="14" fill="#94a3b8" />
      </svg>
    </div>
  );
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
    platform: "Spatial Research",
    description:
      "2015 NYC Street Tree Census + ACS tract modeling with G/F clustering tests and Model 5 Poisson intensity estimates.",
    href: "/projects/nyc-trees",
    featured: true,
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
            {catalog.map((item) => (
              <article
                key={item.id}
                className={`space-y-2.5 ${
                  item.featured ? "ring-2 ring-[#6e2336] p-2.5 bg-white/60" : ""
                }`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12">
                  {item.imagePath ? (
                    <Image
                      src={item.imagePath}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top"
                    />
                  ) : item.id === "nyc-trees" ? (
                    <NycTreesCardArtwork />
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
                          Repertoire Slot
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6e2336]">
                    {item.featured ? `Main Feature · ${item.platform}` : item.platform}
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
                        Open on Tableau Public
                      </a>
                    ) : item.href ? (
                      <Link
                        href={item.href}
                        className="font-bold underline text-[#6e2336]"
                      >
                        Open research paper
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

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

function BroadwayCardArtwork() {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#f4f7fa] text-[#101b36]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 640 360" className="block h-full w-full">
        <rect x="0" y="0" width="640" height="360" fill="#f4f7fa" />
        <rect x="0" y="0" width="640" height="52" fill="#101b36" />
        <rect x="0" y="52" width="640" height="6" fill="#6e2336" />
        <text
          x="24"
          y="34"
          fill="#ffffff"
          fontSize="20"
          fontWeight="900"
          letterSpacing="3"
        >
          PLAYBILL ANALYTICS
        </text>
        <text
          x="616"
          y="33"
          textAnchor="end"
          fill="#f3c6d0"
          fontSize="13"
          fontWeight="700"
        >
          INTERACTIVE APP
        </text>
        <rect
          x="24"
          y="78"
          width="260"
          height="258"
          fill="#ffffff"
          stroke="#101b36"
          strokeOpacity="0.18"
        />
        <rect x="24" y="78" width="260" height="5" fill="#6e2336" />
        <text x="40" y="112" fill="#6e2336" fontSize="12" fontWeight="800">
          WEEKLY GROSS
        </text>
        <text x="40" y="146" fill="#101b36" fontSize="28" fontWeight="900">
          $45.7M
        </text>
        <text x="40" y="186" fill="#24476e" fontSize="12" fontWeight="800">
          MEAN CAPACITY
        </text>
        <text x="40" y="220" fill="#101b36" fontSize="28" fontWeight="900">
          88.4%
        </text>
        <rect
          x="40"
          y="252"
          width="228"
          height="64"
          fill="#f8f2f4"
          stroke="#6e2336"
          strokeOpacity="0.3"
        />
        <text x="52" y="278" fill="#6e2336" fontSize="12" fontWeight="800">
          HIGH / LOW
        </text>
        <text x="52" y="302" fill="#101b36" fontSize="14" fontWeight="700">
          HAMILTON · $3.2M
        </text>
        <rect
          x="304"
          y="78"
          width="312"
          height="258"
          fill="#ffffff"
          stroke="#101b36"
          strokeOpacity="0.18"
        />
        <line
          x1="336"
          y1="226"
          x2="592"
          y2="226"
          stroke="#6e2336"
          strokeDasharray="6 5"
          strokeOpacity="0.55"
        />
        <line
          x1="336"
          y1="306"
          x2="592"
          y2="306"
          stroke="#101b36"
          strokeOpacity="0.35"
        />
        <line
          x1="336"
          y1="112"
          x2="336"
          y2="306"
          stroke="#101b36"
          strokeOpacity="0.35"
        />
        <circle
          cx="402"
          cy="264"
          r="12"
          fill="#f4f7fa"
          stroke="#24476e"
          strokeWidth="3"
        />
        <circle
          cx="474"
          cy="214"
          r="16"
          fill="#f8f2f4"
          stroke="#6e2336"
          strokeWidth="3"
        />
        <circle
          cx="536"
          cy="168"
          r="22"
          fill="#6e2336"
          stroke="#101b36"
          strokeWidth="3"
        />
        <text
          x="536"
          y="134"
          textAnchor="middle"
          fill="#101b36"
          fontSize="13"
          fontWeight="800"
        >
          HAMILTON
        </text>
      </svg>
    </div>
  );
}

export default function ProjectsPage() {
  const catalog: DataProjectEntry[] = [
    {
      id: "broadway-app",
      title: "Which Broadway Shows Command Pricing Power and Fill the Room?",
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
              Unified repertoire of interactive web apps, Tableau Public
              workbooks, and upcoming Sigma Computing projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-8 items-start">
            {catalog.map((item) => (
              <article key={item.id} className="space-y-2.5">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12">
                  {item.imagePath ? (
                    <Image
                      src={item.imagePath}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top"
                    />
                  ) : item.id === "broadway-app" ? (
                    <BroadwayCardArtwork />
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
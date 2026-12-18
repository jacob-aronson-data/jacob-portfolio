import fs from "node:fs";
import path from "node:path";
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

interface BroadwayPreviewData {
  weekEnding: string;
  totalGross: number;
  showsCount: number;
  topShows: { show: string; gross: number }[];
}

function loadBroadwayPreview(): BroadwayPreviewData {
  const fallback: BroadwayPreviewData = {
    weekEnding: "2026-12-06",
    totalGross: 42_477_193,
    showsCount: 36,
    topShows: [
      { show: "Hamilton", gross: 3_191_215 },
      { show: "Other Desert Cities", gross: 2_658_083 },
      { show: "The Lion King", gross: 2_253_772 },
      { show: "Much Ado About Nothing", gross: 2_191_720 },
    ],
  };

  try {
    const dir = path.join(process.cwd(), "src", "data", "broadway");
    const indexPath = path.join(dir, "index.json");
    const idx = JSON.parse(fs.readFileSync(indexPath, "utf8")) as {
      latest?: string;
      weeks?: string[];
    };
    const latestWeek = idx.latest ?? idx.weeks?.[0];
    if (!latestWeek) return fallback;

    const snapPath = path.join(dir, `${latestWeek}.json`);
    const snap = JSON.parse(fs.readFileSync(snapPath, "utf8")) as {
      weekEnding?: string;
      summary?: { totalGross?: number; showsCount?: number };
      shows?: { show: string; gross: number }[];
    };

    const shows = [...(snap.shows ?? [])].sort((a, b) => b.gross - a.gross);
    return {
      weekEnding: snap.weekEnding ?? latestWeek,
      totalGross: snap.summary?.totalGross ?? fallback.totalGross,
      showsCount: snap.summary?.showsCount ?? shows.length,
      topShows: shows.slice(0, 4),
    };
  } catch {
    return fallback;
  }
}

function formatShortMoney(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${Math.round(n)}`;
}

function BroadwayCardArtwork({ preview }: { preview: BroadwayPreviewData }) {
  const maxGross = Math.max(1, preview.topShows[0]?.gross ?? 1);
  const leader = preview.topShows[0];
  const barColors = ["#101b36", "#64748b", "#94a3b8", "#cbd5e1"];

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
          fontSize="18"
          fontWeight="600"
          letterSpacing="2.5"
        >
          PLAYBILL ANALYTICS
        </text>
        <text
          x="616"
          y="33"
          textAnchor="end"
          fill="#f3c6d0"
          fontSize="12"
          fontWeight="600"
          letterSpacing="1.2"
        >
          {preview.weekEnding}
        </text>

        {/* Left summary column */}
        <rect
          x="24"
          y="78"
          width="244"
          height="258"
          fill="#ffffff"
          stroke="#101b36"
          strokeOpacity="0.18"
        />
        <rect x="24" y="78" width="244" height="5" fill="#6e2336" />
        <text x="40" y="112" fill="#64748b" fontSize="11" fontWeight="600">
          WEEKLY GROSS
        </text>
        <text x="40" y="148" fill="#101b36" fontSize="30" fontWeight="600">
          {formatShortMoney(preview.totalGross)}
        </text>
        <text x="40" y="188" fill="#64748b" fontSize="11" fontWeight="600">
          ACTIVE SHOWS
        </text>
        <text x="40" y="224" fill="#101b36" fontSize="30" fontWeight="600">
          {preview.showsCount}
        </text>
        <rect
          x="40"
          y="252"
          width="212"
          height="64"
          fill="#f8f2f4"
          stroke="#6e2336"
          strokeOpacity="0.3"
        />
        <text x="52" y="276" fill="#6e2336" fontSize="11" fontWeight="600">
          TOP GROSS
        </text>
        <text x="52" y="302" fill="#101b36" fontSize="13" fontWeight="500">
          {leader ? `${leader.show} · ${formatShortMoney(leader.gross)}` : "-"}
        </text>

        {/* Right linked bar preview */}
        <rect
          x="284"
          y="78"
          width="332"
          height="258"
          fill="#ffffff"
          stroke="#101b36"
          strokeOpacity="0.18"
        />
        <text x="304" y="108" fill="#101b36" fontSize="13" fontWeight="600">
          Linked Gross Bars
        </text>
        <text x="304" y="126" fill="#64748b" fontSize="11">
          Rank shifts (- same) · parenthesized WoW
        </text>

        {preview.topShows.map((row, idx) => {
          const yBase = 152 + idx * 45;
          const barWidth = Math.max(24, Math.round((row.gross / maxGross) * 292));
          return (
            <g key={row.show}>
              <text x="304" y={yBase} fill="#101b36" fontSize="12" fontWeight="500">
                {idx + 1}. {row.show}
              </text>
              <text
                x="596"
                y={yBase}
                textAnchor="end"
                fill="#334155"
                fontSize="12"
              >
                {formatShortMoney(row.gross)}
              </text>
              <rect
                x="304"
                y={yBase + 7}
                width={barWidth}
                height="11"
                fill={barColors[idx] ?? "#94a3b8"}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ProjectsPage() {
  const broadwayPreview = loadBroadwayPreview();

  const catalog: DataProjectEntry[] = [
    {
      id: "broadway-app",
      title: "Which Broadway Shows Command Pricing Power and Fill the Room?",
      platform: "Next.js App",
      description:
        "Weekly box office KPIs, parenthesized WoW deltas, per-show highs and lows, linked gross and ticket bar charts, and Show Card ledger.",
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
                    <BroadwayCardArtwork preview={broadwayPreview} />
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
import Image from "next/image";
import Link from "next/link";
import { DASHBOARDS } from "@/data/portfolio";

interface FeaturedTile {
  id: string;
  title: string;
  platform: "Next.js App" | "Tableau Public";
  description: string;
  href: string;
  external?: boolean;
  imagePath?: string;
}

function BroadwayThumbnail() {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#f8f5f6] text-[#101b36]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 640 400" className="block h-full w-full">
        <rect x="0" y="0" width="640" height="400" fill="#f4f7fa" />
        {/* Top playbill masthead */}
        <rect x="0" y="0" width="640" height="58" fill="#101b36" />
        <rect x="0" y="58" width="640" height="6" fill="#6e2336" />
        <text
          x="24"
          y="37"
          fill="#ffffff"
          fontSize="22"
          fontWeight="900"
          letterSpacing="3"
        >
          PLAYBILL ANALYTICS
        </text>
        <text
          x="616"
          y="36"
          textAnchor="end"
          fill="#f3c6d0"
          fontSize="14"
          fontWeight="700"
        >
          WEEKLY GROSSES
        </text>

        {/* Left mini KPI stack */}
        <rect x="24" y="84" width="180" height="86" fill="#ffffff" stroke="#101b36" strokeOpacity="0.18" />
        <rect x="24" y="84" width="180" height="5" fill="#6e2336" />
        <text x="38" y="112" fill="#6e2336" fontSize="12" fontWeight="800">WEEKLY GROSS</text>
        <text x="38" y="148" fill="#101b36" fontSize="26" fontWeight="900">$45.7M</text>

        <rect x="24" y="184" width="180" height="86" fill="#ffffff" stroke="#101b36" strokeOpacity="0.18" />
        <rect x="24" y="184" width="180" height="5" fill="#24476e" />
        <text x="38" y="212" fill="#24476e" fontSize="12" fontWeight="800">MEAN CAPACITY</text>
        <text x="38" y="248" fill="#101b36" fontSize="26" fontWeight="900">88.4%</text>

        <rect x="24" y="284" width="180" height="86" fill="#f8f2f4" stroke="#6e2336" strokeOpacity="0.3" />
        <text x="38" y="312" fill="#6e2336" fontSize="12" fontWeight="800">HIGH / LOW</text>
        <text x="38" y="338" fill="#101b36" fontSize="14" fontWeight="700">HAMILTON · $3.2M</text>
        <text x="38" y="358" fill="#475569" fontSize="12">FANTASTICKS · $338K</text>

        {/* Right demand vs pricing scatter preview */}
        <rect x="224" y="84" width="392" height="286" fill="#ffffff" stroke="#101b36" strokeOpacity="0.18" />
        <text x="244" y="112" fill="#101b36" fontSize="14" fontWeight="800">
          Demand vs. Pricing Power
        </text>
        <line x1="256" y1="238" x2="594" y2="238" stroke="#6e2336" strokeDasharray="6 5" strokeOpacity="0.55" />
        <line x1="256" y1="336" x2="594" y2="336" stroke="#101b36" strokeOpacity="0.35" />
        <line x1="256" y1="132" x2="256" y2="336" stroke="#101b36" strokeOpacity="0.35" />

        <circle cx="310" cy="306" r="10" fill="#f4f7fa" stroke="#24476e" strokeWidth="3" />
        <circle cx="366" cy="272" r="13" fill="#f4f7fa" stroke="#24476e" strokeWidth="3" />
        <circle cx="424" cy="244" r="16" fill="#f8f2f4" stroke="#6e2336" strokeWidth="3" />
        <circle cx="486" cy="186" r="22" fill="#6e2336" stroke="#101b36" strokeWidth="3" />
        <text x="516" y="190" fill="#101b36" fontSize="14" fontWeight="800">HAMILTON</text>
        <circle cx="548" cy="252" r="18" fill="#f8f2f4" stroke="#6e2336" strokeWidth="3" />
        <text x="512" y="284" fill="#6e2336" fontSize="13" fontWeight="700">WICKED</text>
        <circle cx="348" cy="154" r="12" fill="#f4f7fa" stroke="#24476e" strokeWidth="3" />
        <text x="368" y="158" fill="#24476e" fontSize="12" fontWeight="700">DESERT CITIES</text>
      </svg>
    </div>
  );
}

export default function DashboardGrid() {
  const safeDashboards = Array.isArray(DASHBOARDS) ? DASHBOARDS : [];
  const firstTableau = safeDashboards[0];
  const historyOfMusic =
    safeDashboards.find(
      (d) =>
        String(d.id ?? "").toLowerCase().includes("music") ||
        /music/i.test(String(d.questionTitle ?? ""))
    ) ??
    safeDashboards[2] ??
    safeDashboards[1] ??
    firstTableau;

  const featured: FeaturedTile[] = [
    {
      id: "broadway-app",
      title: "Which Broadway Shows Command Pricing Power and Fill the Room?",
      platform: "Next.js App",
      description:
        "Weekly grosses, period-over-period deltas, per-show highs and lows, capacity rankings, and an optional show spotlight.",
      href: "/projects/broadway",
    },
    ...(firstTableau
      ? [
          {
            id: firstTableau.id,
            title: firstTableau.questionTitle,
            platform: "Tableau Public" as const,
            description: firstTableau.description,
            href: firstTableau.tableauUrl,
            external: true,
            imagePath: firstTableau.imagePath,
          },
        ]
      : []),
    ...(historyOfMusic && historyOfMusic.id !== firstTableau?.id
      ? [
          {
            id: historyOfMusic.id,
            title: historyOfMusic.questionTitle,
            platform: "Tableau Public" as const,
            description: historyOfMusic.description,
            href: historyOfMusic.tableauUrl,
            external: true,
            imagePath: historyOfMusic.imagePath,
          },
        ]
      : []),
  ];

  return (
    <section
      id="projects"
      className="w-full bg-[#f2f4fb] text-[#171a3d] pt-6 pb-10 sm:pt-8 sm:pb-12"
    >
      <div className="w-full px-6 md:px-12 space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[1.75rem] sm:text-[2.25rem] leading-tight">
            Data Projects
          </h2>
          <Link
            href="/projects"
            className="text-sm sm:text-base font-bold underline text-[#2b3bd6] shrink-0"
          >
            View all Visualizations ({safeDashboards.length + 1})
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-start">
          {featured.map((item) => (
            <article key={item.id} className="space-y-2.5">
              <Link
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="block relative aspect-[16/9] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12 hover:border-[#6e2336] transition"
              >
                {item.imagePath ? (
                  <Image
                    src={item.imagePath}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <BroadwayThumbnail />
                )}
              </Link>

              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6e2336]">
                  {item.platform}
                </p>
                <h3 className="text-[1.15rem] sm:text-[1.25rem] leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-[#171a3d]/85 line-clamp-2">
                  {item.description}
                </p>
                <p className="pt-0.5 text-sm">
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold underline text-[#2b3bd6]"
                    >
                      Open on Tableau Public
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="font-bold underline text-[#6e2336]"
                    >
                      Open interactive dashboard
                    </Link>
                  )}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
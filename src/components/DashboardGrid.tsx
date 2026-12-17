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
  const grossBars = [
    { label: "HAMILTON", w: 312, active: true },
    { label: "OTHER DESERT CITIES", w: 264, active: false },
    { label: "MUCH ADO ABOUT NOTHING", w: 218, active: false },
    { label: "CURSED CHILD", w: 212, active: false },
    { label: "THE LION KING", w: 205, active: false },
  ];

  const ticketBars = [
    { label: "OTHER DESERT CITIES", w: 280, active: false },
    { label: "HAMILTON", w: 242, active: true },
    { label: "OH, MARY!", w: 154, active: false },
    { label: "MUCH ADO ABOUT NOTHING", w: 145, active: false },
    { label: "MJ", w: 138, active: false },
  ];

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#f4f5f7] text-[#101b36]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 640 360" className="block h-full w-full">
        <rect x="0" y="0" width="640" height="360" fill="#f4f5f7" />

        {/* Slim filter bar */}
        <rect x="18" y="16" width="604" height="34" fill="#ffffff" stroke="#101b36" strokeOpacity="0.14" />
        <rect x="18" y="16" width="604" height="3" fill="#101b36" />
        <rect x="32" y="26" width="68" height="14" fill="#101b36" />
        <text x="66" y="37" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="800">
          ALL SHOWS
        </text>
        <rect x="110" y="26" width="54" height="14" fill="#f8f2f4" stroke="#6e2336" strokeOpacity="0.35" />
        <text x="137" y="37" textAnchor="middle" fill="#6e2336" fontSize="9.5" fontWeight="700">
          TOP 10
        </text>
        <text x="608" y="37" textAnchor="end" fill="#64748b" fontSize="9.5" fontWeight="700">
          LINKED HIGHLIGHT
        </text>

        {/* Compact Best / Lowest strip */}
        <rect x="18" y="60" width="194" height="54" fill="#ffffff" stroke="#101b36" strokeOpacity="0.14" />
        <rect x="18" y="60" width="4" height="54" fill="#101b36" />
        <text x="32" y="77" fill="#64748b" fontSize="8.5" fontWeight="800">GROSS · BEST</text>
        <text x="32" y="95" fill="#101b36" fontSize="14" fontWeight="900">$3.23M</text>
        <text x="32" y="109" fill="#6e2336" fontSize="8.5" fontWeight="700">LOW · $338K</text>

        <rect x="223" y="60" width="194" height="54" fill="#ffffff" stroke="#101b36" strokeOpacity="0.14" />
        <rect x="223" y="60" width="4" height="54" fill="#6e2336" />
        <text x="237" y="77" fill="#64748b" fontSize="8.5" fontWeight="800">TICKET · BEST</text>
        <text x="237" y="95" fill="#101b36" fontSize="14" fontWeight="900">$352</text>
        <text x="237" y="109" fill="#6e2336" fontSize="8.5" fontWeight="700">LOW · $64</text>

        <rect x="428" y="60" width="194" height="54" fill="#ffffff" stroke="#101b36" strokeOpacity="0.14" />
        <rect x="428" y="60" width="4" height="54" fill="#101b36" />
        <text x="442" y="77" fill="#64748b" fontSize="8.5" fontWeight="800">ROOM FILL · BEST</text>
        <text x="442" y="95" fill="#101b36" fontSize="14" fontWeight="900">101%</text>
        <text x="442" y="109" fill="#6e2336" fontSize="8.5" fontWeight="700">LOW · 0%</text>

        {/* Left linked bar chart: Weekly Gross */}
        <rect x="18" y="126" width="296" height="218" fill="#ffffff" stroke="#101b36" strokeOpacity="0.14" />
        <text x="32" y="148" fill="#101b36" fontSize="12" fontWeight="900">
          Weekly Gross
        </text>
        {grossBars.map((bar, i) => {
          const y = 164 + i * 35;
          return (
            <g key={bar.label}>
              <text
                x="32"
                y={y + 9}
                fill={bar.active ? "#101b36" : "#475569"}
                fontSize="8.5"
                fontWeight={bar.active ? "800" : "600"}
              >
                {i + 1}. {bar.label}
              </text>
              <rect
                x="32"
                y={y + 13}
                width="268"
                height="13"
                fill={bar.active ? "#f8f2f4" : "#f4f5f7"}
              />
              <rect
                x="32"
                y={y + 13}
                width={Math.min(268, bar.w * 0.85)}
                height="13"
                fill={bar.active ? "#101b36" : "#94a3b8"}
              />
            </g>
          );
        })}

        {/* Right linked bar chart: Avg. Ticket Price */}
        <rect x="326" y="126" width="296" height="218" fill="#ffffff" stroke="#101b36" strokeOpacity="0.14" />
        <text x="340" y="148" fill="#101b36" fontSize="12" fontWeight="900">
          Avg. Ticket Price
        </text>
        {ticketBars.map((bar, i) => {
          const y = 164 + i * 35;
          return (
            <g key={bar.label}>
              <text
                x="340"
                y={y + 9}
                fill={bar.active ? "#6e2336" : "#475569"}
                fontSize="8.5"
                fontWeight={bar.active ? "800" : "600"}
              >
                {i + 1}. {bar.label}
              </text>
              <rect
                x="340"
                y={y + 13}
                width="268"
                height="13"
                fill={bar.active ? "#f8f2f4" : "#f4f5f7"}
              />
              <rect
                x="340"
                y={y + 13}
                width={Math.min(268, bar.w * 0.9)}
                height="13"
                fill={bar.active ? "#6e2336" : "#cbd5e1"}
              />
            </g>
          );
        })}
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
        "Linked side-by-side bar charts, Best/Lowest cards, and an optional playbill spotlight.",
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
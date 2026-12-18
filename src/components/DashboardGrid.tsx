import Image from "next/image";
import Link from "next/link";
import { DASHBOARDS } from "@/data/portfolio";

interface FeaturedTile {
  id: string;
  title: string;
  platform: "Spatial Research" | "Tableau Public";
  description: string;
  href: string;
  external?: boolean;
  imagePath?: string;
  featured?: boolean;
}

function NycTreesThumbnail() {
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
          fontWeight="800"
          letterSpacing="2"
        >
          NYC TREE STEWARDSHIP
        </text>
        <text
          x="616"
          y="33"
          textAnchor="end"
          fill="#f3c6d0"
          fontSize="12"
          fontWeight="700"
        >
          MAIN FEATURE
        </text>

        <rect
          x="24"
          y="78"
          width="256"
          height="258"
          fill="#ffffff"
          stroke="#101b36"
          strokeOpacity="0.18"
        />
        <rect x="24" y="78" width="256" height="5" fill="#6e2336" />
        <text x="40" y="112" fill="#64748b" fontSize="11" fontWeight="700">
          TRACTS MODELED
        </text>
        <text x="40" y="148" fill="#101b36" fontSize="30" fontWeight="900">
          1,976
        </text>
        <text x="40" y="188" fill="#64748b" fontSize="11" fontWeight="700">
          MODEL 5 AIC
        </text>
        <text x="40" y="224" fill="#101b36" fontSize="26" fontWeight="900">
          3,403,255
        </text>
        <rect
          x="40"
          y="252"
          width="224"
          height="64"
          fill="#f8f2f4"
          stroke="#6e2336"
          strokeOpacity="0.3"
        />
        <text x="52" y="276" fill="#6e2336" fontSize="11" fontWeight="700">
          KEY DRIVER
        </text>
        <text x="52" y="302" fill="#101b36" fontSize="13" fontWeight="700">
          % Renters (+0.69)
        </text>

        <rect
          x="296"
          y="78"
          width="320"
          height="258"
          fill="#ffffff"
          stroke="#101b36"
          strokeOpacity="0.18"
        />
        <text x="316" y="110" fill="#101b36" fontSize="13" fontWeight="800">
          ACS Tract Associations (Model 5)
        </text>
        <text x="316" y="146" fill="#101b36" fontSize="12">
          Renters % (+)
        </text>
        <rect x="448" y="134" width="142" height="14" fill="#101b36" />
        <text x="316" y="186" fill="#101b36" fontSize="12">
          Median Income (+)
        </text>
        <rect x="448" y="174" width="108" height="14" fill="#24476e" />
        <text x="316" y="226" fill="#101b36" fontSize="12">
          Median Age (-)
        </text>
        <rect x="448" y="214" width="92" height="14" fill="#6e2336" />
        <text x="316" y="266" fill="#101b36" fontSize="12">
          Household Size (-)
        </text>
        <rect x="448" y="254" width="124" height="14" fill="#94a3b8" />
      </svg>
    </div>
  );
}

export default function DashboardGrid() {
  const safeDashboards = Array.isArray(DASHBOARDS) ? DASHBOARDS : [];
  const businessDashboard =
    safeDashboards.find((d) =>
      /business|revenue|sales|membership|commerce|retail/i.test(
        `${d.id ?? ""} ${d.questionTitle ?? ""}`
      )
    ) ?? safeDashboards[0];

  const musicDashboard =
    safeDashboards.find(
      (d) =>
        String(d.id ?? "").toLowerCase().includes("music") ||
        /music/i.test(String(d.questionTitle ?? ""))
    ) ??
    safeDashboards[2] ??
    safeDashboards[1] ??
    businessDashboard;

  const treesFeature: FeaturedTile = {
    id: "nyc-trees",
    title:
      "A Spatial Analysis of the Socioeconomic Factors Behind City Tree Stewardship",
    platform: "Spatial Research",
    description:
      "2015 NYC Street Tree Census + ACS tract modeling with G/F clustering tests and Model 5 Poisson intensity estimates.",
    href: "/projects/nyc-trees",
    featured: true,
  };

  const ordered: FeaturedTile[] = [];
  if (businessDashboard) {
    ordered.push({
      id: businessDashboard.id,
      title: businessDashboard.questionTitle,
      platform: "Tableau Public",
      description: businessDashboard.description,
      href: businessDashboard.tableauUrl,
      external: true,
      imagePath: businessDashboard.imagePath,
    });
  }
  ordered.push(treesFeature);
  if (musicDashboard && musicDashboard.id !== businessDashboard?.id) {
    ordered.push({
      id: musicDashboard.id,
      title: musicDashboard.questionTitle,
      platform: "Tableau Public",
      description: musicDashboard.description,
      href: musicDashboard.tableauUrl,
      external: true,
      imagePath: musicDashboard.imagePath,
    });
  }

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
          {ordered.map((item) => (
            <article
              key={item.id}
              className={`space-y-2.5 ${
                item.featured ? "ring-2 ring-[#6e2336] p-2.5 bg-white/60" : ""
              }`}
            >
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
                  <NycTreesThumbnail />
                )}
              </Link>

              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6e2336]">
                  {item.featured ? `Main Feature · ${item.platform}` : item.platform}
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
                      Open research paper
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

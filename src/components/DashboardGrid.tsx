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
    imagePath: "/projects/nyc-trees/tract-density.png",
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
            <article key={item.id} className="space-y-2.5">
              <Link
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="block relative aspect-[16/9] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12 hover:border-[#171a3d]/40 transition"
              >
                {item.imagePath ? (
                  <Image
                    src={item.imagePath}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#171a3d] text-sm font-bold text-white">
                    NYC Tree Stewardship
                  </div>
                )}
              </Link>

              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#171a3d]/70">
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
                      className="font-bold underline text-[#2b3bd6]"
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

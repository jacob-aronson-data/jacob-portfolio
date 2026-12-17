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
      className="flex h-full w-full flex-col justify-between bg-[#101b36] text-white border-t-4 border-t-[#6e2336]"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between border-b border-white/15 px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest text-[#f3c6d0]">
        <span>Playbill Analytics</span>
        <span className="bg-[#6e2336] px-2 py-0.5 text-white">Live App</span>
      </div>
      <div className="px-5 py-4 space-y-1">
        <p className="text-2xl sm:text-3xl font-black tracking-tight leading-none">
          BROADWAY
        </p>
        <p className="text-xs sm:text-sm text-white/80">
          Weekly grosses, capacity, PoP deltas &amp; demand scatter
        </p>
      </div>
      <div className="grid grid-cols-3 border-t border-white/15 bg-[#171a3d] text-center text-[11px] font-semibold">
        <div className="py-2 border-r border-white/10">KPIs + PoP</div>
        <div className="py-2 border-r border-white/10">High / Low</div>
        <div className="py-2 text-[#f3c6d0]">Spotlight</div>
      </div>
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
      title: "Broadway Grosses & Capacity Dashboard",
      platform: "Next.js App",
      description:
        "Interactive weekly box office tracking, period-over-period comparisons, per-show extremes, and an optional production spotlight.",
      href: "/projects/broadway",
    },
  ];

  if (firstTableau) {
    featured.push({
      id: firstTableau.id,
      title: firstTableau.questionTitle,
      platform: "Tableau Public",
      description: firstTableau.description,
      href: firstTableau.tableauUrl,
      external: true,
      imagePath: firstTableau.imagePath,
    });
  }

  if (historyOfMusic && historyOfMusic.id !== firstTableau?.id) {
    featured.push({
      id: historyOfMusic.id,
      title: historyOfMusic.questionTitle,
      platform: "Tableau Public",
      description: historyOfMusic.description,
      href: historyOfMusic.tableauUrl,
      external: true,
      imagePath: historyOfMusic.imagePath,
    });
  }

  const totalCount = safeDashboards.length + 1;

  return (
    <section
      id="projects"
      className="w-full bg-[#f2f4fb] text-[#171a3d] pt-12 pb-20 sm:pt-16 sm:pb-24"
    >
      <div className="w-full px-6 md:px-12 space-y-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[2.25rem] sm:text-[3rem]">Data Projects</h2>
          <Link
            href="/projects"
            className="text-base font-bold underline text-[#2b3bd6] shrink-0"
          >
            View all Visualizations ({totalCount})
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          {featured.map((item) => (
            <article key={item.id} className="space-y-4">
              <Link
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="block relative aspect-[16/10] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12 hover:border-[#6e2336] transition"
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

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
                  {item.platform}
                </p>
                <h3 className="text-[1.4rem] leading-tight">{item.title}</h3>
                <p className="text-[1rem] text-[#171a3d]/85">{item.description}</p>
                <p className="pt-0.5">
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
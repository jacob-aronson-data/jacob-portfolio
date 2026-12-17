import Image from "next/image";
import Link from "next/link";
import { DASHBOARDS } from "@/data/portfolio";

interface DataProjectCard {
  id: string;
  title: string;
  platform: "Next.js App" | "Tableau Public" | "Sigma Computing";
  description: string;
  href: string;
  external?: boolean;
  imagePath?: string;
  badgeText?: string;
}

const FEATURED_DATA_PROJECTS: DataProjectCard[] = [
  {
    id: "broadway-analytics",
    title: "Broadway Grosses & Capacity Dashboard",
    platform: "Next.js App",
    description:
      "Weekly box office totals, PoP deltas, per-show highs and lows, demand-vs-price scatter plot, and optional show spotlight.",
    href: "/projects/broadway",
    badgeText: "BWY",
  },
  ...DASHBOARDS.slice(0, 2).map((item) => ({
    id: item.id,
    title: item.questionTitle,
    platform: "Tableau Public" as const,
    description: item.description,
    href: item.tableauUrl,
    external: true,
    imagePath: item.imagePath,
  })),
];

export default function DashboardGrid() {
  return (
    <section
      id="projects"
      className="w-full bg-[#f2f4fb] text-[#171a3d] pt-12 pb-20 sm:pt-16 sm:pb-24"
    >
      <div className="w-full px-6 md:px-12 space-y-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-[2.25rem] sm:text-[3rem]">Data Projects</h2>
          <div className="flex items-center gap-6 shrink-0">
            <Link
              href="/projects/broadway"
              className="text-base font-bold underline text-[#6e2336]"
            >
              Broadway App
            </Link>
            <Link
              href="/projects"
              className="text-base font-bold underline text-[#2b3bd6]"
            >
              View all Data Projects ({DASHBOARDS.length + 1})
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          {FEATURED_DATA_PROJECTS.map((item) => (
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
                  <div className="flex h-full w-full flex-col justify-between bg-[#fcf9fa] p-5 border-t-4 border-t-[#6e2336]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
                      {item.platform}
                    </span>
                    <div className="space-y-1">
                      <p className="text-3xl font-black tracking-tight text-[#171a3d]">
                        {item.badgeText ?? "APP"}
                      </p>
                      <p className="text-sm font-semibold text-[#171a3d]/80">
                        Interactive PoP &amp; Capacity Suite
                      </p>
                    </div>
                  </div>
                )}
              </div>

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
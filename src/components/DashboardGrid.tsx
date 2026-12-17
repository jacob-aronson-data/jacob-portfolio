import Image from "next/image";
import Link from "next/link";
import { DASHBOARDS } from "@/data/portfolio";

export default function DashboardGrid() {
  const previewDashboards = DASHBOARDS.slice(0, 3);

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
              Broadway Dashboard
            </Link>
            <Link
              href="/projects"
              className="text-base font-bold underline text-[#2b3bd6]"
            >
              View all Visualizations ({DASHBOARDS.length})
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          {previewDashboards.map((item) => (
            <article key={item.id} className="space-y-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-white border-2 border-[#171a3d]/12">
                <Image
                  src={item.imagePath}
                  alt={item.questionTitle}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top"
                />
              </div>

              <div className="space-y-2">
                <h3 className="text-[1.4rem] leading-tight">
                  {item.questionTitle}
                </h3>
                <p className="text-[1rem] text-[#171a3d]/85">
                  {item.description}
                </p>
                <p className="pt-0.5">
                  <a
                    href={item.tableauUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline text-[#2b3bd6]"
                  >
                    Open on Tableau Public
                  </a>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
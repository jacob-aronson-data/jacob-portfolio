import { Briefcase, MapPin } from "lucide-react";
import { EXPERIENCE } from "@/data/portfolio";

export default function ExperienceTimeline() {
  return (
    <section id="experience" className="w-full px-6 md:px-12 py-14">
      <div className="flex items-baseline gap-3 mb-8">
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--accent-primary)" }}
        >
          02
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight">
          Experience & Research
        </h2>
      </div>

      <div
        className="relative border-l ml-2 space-y-8"
        style={{ borderColor: "var(--border-muted)" }}
      >
        {EXPERIENCE.map((item) => (
          <div key={item.id} className="relative pl-6 sm:pl-8">
            <span
              className="absolute -left-[5px] top-2 w-2.5 h-2.5"
              style={{ backgroundColor: "var(--accent-highlight)" }}
            />

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h3 className="font-editorial text-2xl font-normal tracking-tight">
                    {item.role}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-wider mt-0.5">
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: "var(--accent-highlight)" }}
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      {item.organization}
                    </span>
                    {item.subLabel && (
                      <span style={{ color: "var(--text-secondary)" }}>
                        · {item.subLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className="text-xs sm:text-right shrink-0"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <p className="font-medium">{item.period}</p>
                  <p className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {item.location}
                  </p>
                </div>
              </div>

              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {item.summary}
              </p>

              <ul
                className="list-disc list-inside space-y-1 text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                {item.highlights.map((bullet, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {bullet}
                  </li>
                ))}
              </ul>

              <p
                className="pt-1 text-xs font-medium tracking-wide"
                style={{ color: "var(--accent-primary)" }}
              >
                {item.tags.join("  ·  ")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
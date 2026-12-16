import { Award } from "lucide-react";
import { CERTIFICATIONS, SKILLS } from "@/data/portfolio";

export default function SkillsCerts() {
  return (
    <section id="skills" className="w-full px-6 md:px-10 py-14">
      <div className="flex items-baseline gap-3 mb-8">
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "var(--accent-primary)" }}
        >
          03
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight">
          Toolkit & Credentials
        </h2>
      </div>

      <div className="space-y-8">
        {/* Technical Stack */}
        <div className="space-y-5">
          {Object.entries(SKILLS).map(([group, items]) => (
            <div
              key={group}
              className="pb-5 border-b"
              style={{ borderColor: "var(--border-muted)" }}
            >
              <h3
                className="text-xs uppercase tracking-widest font-semibold mb-2"
                style={{ color: "var(--accent-highlight)" }}
              >
                {group}
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--text-primary)" }}
              >
                {items.join("  ·  ")}
              </p>
            </div>
          ))}
        </div>

        {/* Verified Certifications */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4" style={{ color: "var(--accent-primary)" }} />
            <h3
              className="text-xs uppercase tracking-widest font-semibold"
              style={{ color: "var(--accent-highlight)" }}
            >
              Verified Certifications
            </h3>
          </div>

          <ul className="divide-y" style={{ borderColor: "var(--border-muted)" }}>
            {CERTIFICATIONS.map((cert) => (
              <li
                key={cert.name}
                className="py-3 first:pt-0 last:pb-0 flex items-baseline justify-between gap-3"
                style={{ borderColor: "var(--border-muted)" }}
              >
                <div>
                  <p className="text-sm font-medium leading-snug">{cert.name}</p>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {cert.issuer}
                  </p>
                </div>
                <span
                  className="text-[11px] uppercase tracking-wider font-semibold shrink-0"
                  style={{ color: "var(--accent-primary)" }}
                >
                  {cert.category}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
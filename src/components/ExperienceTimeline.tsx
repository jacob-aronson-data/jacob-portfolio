import { EXPERIENCE } from "@/data/portfolio";

export default function ExperienceTimeline() {
  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-[1.5rem] sm:text-[1.75rem]">The work history</h3>
        <span className="text-sm text-[#171a3d]/65">
          Click any role to expand
        </span>
      </div>

      <div className="border-t-2 border-[#171a3d]/15">
        {EXPERIENCE.map((job, idx) => (
          <details
            key={job.id}
            open={idx === 0}
            className="group border-b-2 border-[#171a3d]/15"
          >
            <summary className="py-3.5 px-2 -mx-2 hover:bg-[#171a3d]/[0.04] transition-colors text-[1rem] leading-snug">
              <span className="font-bold underline decoration-[#2b3bd6]/40 group-hover:decoration-[#ff6b4a]">
                {job.role}
              </span>
              , {job.organization}
              <span className="block pl-4 text-sm text-[#171a3d]/65 mt-0.5">
                {job.period}
              </span>
            </summary>

            <div className="pl-4 pb-5 pt-2 pr-2 space-y-2.5 text-[0.95rem] text-[#171a3d]/85 max-w-[62ch]">
              <p>{job.summary}</p>
              <ul className="list-disc pl-5 space-y-1.5">
                {job.highlights.map((bullet, bIdx) => (
                  <li key={bIdx}>{bullet}</li>
                ))}
              </ul>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
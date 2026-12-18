import WorkHistoryAccordion from "@/components/WorkHistoryAccordion";

const ROLES = [
  {
    id: "til",
    title: "Data Analytics Consultant, The Information Lab US",
    period: "Jan 2026 - Present",
    detail:
      "Completed The Data School's 4-month BI and consulting training, then moved into client work in Tableau, Tableau Next, and SQL.",
  },
  {
    id: "zrg",
    title: "Client Engagement, ZRG",
    period: "Jun 2026 - Nov 2026",
    subtitle: "Client engagement through The Information Lab.",
    detail:
      "Led a migration from Power BI to Tableau Next inside Salesforce's Data360 environment.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="w-full bg-white text-[#171a3d] border-t border-[#171a3d]/12 py-14 px-6 md:px-12"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-3xl font-bold">About</h2>
          <p className="text-base leading-relaxed text-[#171a3d]/90">
            I studied statistics at Carleton College, where I tutored stats and
            worked on range-guessing games with Prof. Rob Thompson. One summer
            at NC State I modeled deer population density, and later I taught
            beginner piano at Croton Harmon Music Academy.
          </p>
          <p className="text-base leading-relaxed text-[#171a3d]/90">
            Now I work as a data analytics consultant at The Information Lab US,
            mostly in SQL, Tableau, and Tableau Next. Outside work I write
            Between The Lines and follow sports, music history, and Broadway.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-3xl font-bold">The work history</h2>
            <span className="text-xs text-slate-500">Click any role to expand</span>
          </div>
          <WorkHistoryAccordion roles={ROLES} />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer
      id="contact"
      className="w-full bg-[#171a3d] text-white px-6 md:px-12 py-8 text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="font-bold">Say hello</span>
        <span className="text-white/75">New York · jacobaronson.com</span>
      </div>
    </footer>
  );
}
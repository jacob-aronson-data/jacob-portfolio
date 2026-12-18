import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/AboutAndFooter";
import { SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `NYC Tree Stewardship — ${SITE_CONFIG.name}`,
  description:
    "Spatial analysis of socioeconomic factors behind NYC street tree stewardship using 2015 Tree Census and ACS tract data.",
};

const MODEL_COEFFICIENTS = [
  { variable: "Percent Renters", estimate: "0.6926", pValue: "< 0.001" },
  { variable: "Median Income", estimate: "1.76e-5", pValue: "< 0.001" },
  { variable: "Median Age", estimate: "-0.0202", pValue: "< 0.001" },
  { variable: "Average Household Size", estimate: "-0.1727", pValue: "< 0.001" },
  { variable: "Median Year Moved", estimate: "-0.0200", pValue: "< 0.001" },
];

const AIC_ROWS = [
  { model: "Model 1", aic: "3,419,518" },
  { model: "Model 2", aic: "3,404,423" },
  { model: "Model 3", aic: "3,404,094" },
  { model: "Model 4", aic: "3,403,657" },
  { model: "Model 5 (Selected)", aic: "3,403,255" },
  { model: "Model 6 (Discarded)", aic: "3,390,437" },
];

export default function NycTreesProjectPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full bg-[#f2f4fb] text-[#171a3d] pt-6 pb-14 sm:pt-8 sm:pb-16">
        <div className="mx-auto max-w-5xl px-6 md:px-12 space-y-8">
          <div className="space-y-3 border-b-2 border-[#171a3d]/15 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm font-bold">
              <Link href="/projects" className="underline text-[#2b3bd6]">
                ← Back to Data Projects
              </Link>
              <a
                href="/papers/nyc-tree-stewardship.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#6e2336]"
              >
                Open full PDF (10 pages)
              </a>
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
              Featured Spatial Statistics Paper
            </p>
            <h1 className="text-[2rem] sm:text-[3rem] leading-tight text-[#171a3d]">
              A Spatial Analysis of the Socioeconomic Factors Behind City Tree Stewardship
            </h1>
            <p className="text-base sm:text-lg text-[#171a3d]/85 max-w-[70ch]">
              Point-process and Inhomogeneous Poisson Process modeling of New York City
              stewarded trees (2015 Tree Census) joined with American Community Survey
              (ACS) census-tract demographics.
            </p>
          </div>

          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border-2 border-[#171a3d]/15 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
                Tracts Analyzed
              </p>
              <p className="text-2xl font-black mt-1">1,976</p>
              <p className="text-xs text-[#171a3d]/75 mt-1">
                177 of 2,153 tracts excluded for missing ACS values
              </p>
            </div>
            <div className="bg-white border-2 border-[#171a3d]/15 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
                Selected Model
              </p>
              <p className="text-2xl font-black mt-1">Model 5</p>
              <p className="text-xs text-[#171a3d]/75 mt-1">
                5 discernible ACS predictors; Model 6 dropped for sign flip
              </p>
            </div>
            <div className="bg-white border-2 border-[#171a3d]/15 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
                Spatial Test
              </p>
              <p className="text-2xl font-black mt-1">Clustering</p>
              <p className="text-xs text-[#171a3d]/75 mt-1">
                G and F functions fall outside CSR envelopes
              </p>
            </div>
          </section>

          <section className="bg-white border-2 border-[#171a3d]/15 p-6 space-y-3">
            <h2 className="text-xl font-bold text-[#171a3d]">Abstract &amp; Takeaway</h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#171a3d]/85">
              Stewarded trees show strong spatial clustering across NYC rather than
              complete spatial randomness. In Model 5, higher renter share and median
              income associate with higher stewardship intensity, while higher median age,
              larger average household size, and more recent move-in years associate with
              lower intensity.
            </p>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border-2 border-[#171a3d]/15 p-5 space-y-3">
              <h2 className="text-lg font-bold text-[#171a3d]">
                Model 5 Coefficients (Wald p &lt; 0.001)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#171a3d]/20 text-left">
                      <th className="py-2 pr-3">Variable</th>
                      <th className="py-2 pr-3">Estimate</th>
                      <th className="py-2">p-value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MODEL_COEFFICIENTS.map((row) => (
                      <tr key={row.variable} className="border-b border-[#171a3d]/10">
                        <td className="py-2 pr-3">{row.variable}</td>
                        <td className="py-2 pr-3 font-mono">{row.estimate}</td>
                        <td className="py-2">{row.pValue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border-2 border-[#171a3d]/15 p-5 space-y-3">
              <h2 className="text-lg font-bold text-[#171a3d]">AIC Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#171a3d]/20 text-left">
                      <th className="py-2 pr-3">Model</th>
                      <th className="py-2">AIC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AIC_ROWS.map((row) => (
                      <tr key={row.model} className="border-b border-[#171a3d]/10">
                        <td className="py-2 pr-3">{row.model}</td>
                        <td className="py-2 font-mono">{row.aic}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="bg-white border-2 border-[#171a3d]/15 p-6 space-y-2">
            <h2 className="text-lg font-bold text-[#171a3d]">Methodological Caveats</h2>
            <p className="text-sm leading-relaxed text-[#171a3d]/85">
              CSR envelopes used 100 simulations due to compute limits, stewardship count
              was collapsed to binary presence/absence, 79 of 152,289 points were
              duplicated coordinates, and Model 6 was excluded despite lower AIC because
              adding population density flipped the renter-share sign and degraded the
              spatial fit.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

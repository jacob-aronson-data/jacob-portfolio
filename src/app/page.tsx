import Navbar from "@/components/Navbar";
import HeroCanvas from "@/components/HeroCanvas";
import DashboardGrid from "@/components/DashboardGrid";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import SkillsCerts from "@/components/SkillsCerts";
import { AboutSection, Footer } from "@/components/AboutAndFooter";
import { getRecentBlogPosts } from "@/lib/rss";

export default async function HomePage() {
  const recentPosts = await getRecentBlogPosts(3);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <HeroCanvas recentPosts={recentPosts} />
        <DashboardGrid />

        {/* Balanced Two-Column Broadsheet: 02 Experience (Left) | 03 Credentials + 04 About (Right) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12">
          <div
            className="lg:col-span-7 lg:border-r"
            style={{ borderColor: "var(--border-muted)" }}
          >
            <ExperienceTimeline />
          </div>
          <div className="lg:col-span-5 flex flex-col">
            <SkillsCerts />
            <AboutSection />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
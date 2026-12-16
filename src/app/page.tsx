import Navbar from "@/components/Navbar";
import HeroCanvas from "@/components/HeroCanvas";
import DashboardGrid from "@/components/DashboardGrid";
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
        <AboutSection />
      </main>
      <Footer />
    </>
  );
}
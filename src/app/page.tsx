import Navbar from "@/components/Navbar";
import HeroCanvas from "@/components/HeroCanvas";
import DashboardGrid from "@/components/DashboardGrid";
import { AboutSection, Footer } from "@/components/AboutAndFooter";
import { getAllBtlPosts } from "@/lib/between-the-lines";

export default function HomePage() {
  const recentPosts = getAllBtlPosts().slice(0, 3);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="[&>section]:py-6 sm:[&>section]:py-8">
          <HeroCanvas recentPosts={recentPosts} />
          <DashboardGrid />
        </div>
        <AboutSection />
      </main>
      <Footer />
    </>
  );
}
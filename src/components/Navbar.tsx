import Link from "next/link";
import { SITE_CONFIG } from "@/data/portfolio";

export default function Navbar() {
  return (
    <header className="w-full bg-[#171a3d] text-white">
      <div className="w-full px-6 md:px-12 h-14 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="font-bold tracking-tight text-base text-white no-underline hover:underline"
        >
          {SITE_CONFIG.name}
        </Link>

        <nav
          aria-label="Primary"
          className="flex items-center gap-6 sm:gap-8 text-sm sm:text-base font-bold"
        >
          <Link href="/projects" className="underline text-white">
            Visualizations
          </Link>
          <Link href="/projects/broadway" className="underline text-white">
            Broadway
          </Link>
          <Link href="/writing" className="underline text-white">
            Blogs
          </Link>
          <Link href="/#about" className="underline text-white">
            About Me
          </Link>
          <Link href="/#contact" className="underline text-white">
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
"use client";

import { useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/data/portfolio";

const NAV_LINKS = [
  { href: "/projects", label: "Visualizations" },
  { href: "/writing", label: "Blogs" },
  { href: "/#about", label: "About Me" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="w-full bg-[#171a3d] text-white">
      <div className="w-full px-6 md:px-12 h-14 flex items-center justify-between gap-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="font-bold tracking-tight text-base text-white no-underline hover:underline shrink-0"
        >
          {SITE_CONFIG.name}
        </Link>

        {/* Desktop nav: untouched */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 sm:gap-8 text-sm sm:text-base font-bold"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="underline text-white whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-primary-nav"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="md:hidden inline-flex items-center justify-center h-11 w-11 -mr-2 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
        >
          <span className="text-sm font-bold tracking-wide">
            {menuOpen ? "✕" : "☰"}
          </span>
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile primary"
          className="md:hidden border-t border-white/15 px-6 py-3 flex flex-col gap-3 text-base font-bold"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="py-1.5 underline text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
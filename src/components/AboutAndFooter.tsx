"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { siSnowflake, siAnthropic } from "simple-icons";
import { CERTIFICATIONS, CertificationItem, SITE_CONFIG } from "@/data/portfolio";
import ExperienceTimeline from "./ExperienceTimeline";

function SimpleIconSvg({ path, hex }: { path: string; hex: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5 shrink-0"
      aria-hidden="true"
      fill={`#${hex}`}
    >
      <path d={path} />
    </svg>
  );
}

function CertLogo({ brand }: { brand: CertificationItem["brand"] }) {
  if (brand === "snowflake") {
    return <SimpleIconSvg path={siSnowflake.path} hex={siSnowflake.hex} />;
  }
  if (brand === "ai") {
    return <SimpleIconSvg path={siAnthropic.path} hex={siAnthropic.hex} />;
  }

  return (
    <Image
      src={`/certs/${brand}.png`}
      alt=""
      width={22}
      height={22}
      className="w-[22px] h-[22px] object-contain shrink-0"
    />
  );
}

export function AboutSection() {
  return (
    <section
      id="about"
      className="w-full bg-[#f2f4fb] text-[#171a3d] py-16 sm:py-24 border-t-2 border-[#171a3d]/15"
    >
      <div className="w-full px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column: Heading, Headshot, Bio & Certifications */}
        <div className="lg:col-span-6 space-y-8">
          <h2 className="text-[2.25rem] sm:text-[3rem]">About</h2>

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <div className="w-40 sm:w-44 shrink-0 border-2 border-[#171a3d]/15 bg-white">
              <Image
                src="/headshot.jpg"
                alt="Jacob Aronson"
                width={480}
                height={480}
                className="w-full h-auto block object-cover aspect-square"
              />
            </div>

            <div className="space-y-4 max-w-[50ch] text-[#171a3d]/90">
              {SITE_CONFIG.aboutParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t-2 border-[#171a3d]/15 space-y-4">
            <h3 className="text-[1.25rem] sm:text-[1.4rem]">Certifications</h3>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CERTIFICATIONS.map((cert) => (
                <li
                  key={cert.name}
                  className="flex items-start gap-3 p-3 bg-white border border-[#171a3d]/12"
                >
                  <div className="pt-0.5">
                    <CertLogo brand={cert.brand} />
                  </div>
                  <div className="leading-snug">
                    <p className="font-bold text-sm text-[#171a3d]">
                      {cert.name}
                    </p>
                    <p className="text-xs text-[#171a3d]/65 mt-0.5">
                      {cert.issuer}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Work History */}
        <div className="lg:col-span-6">
          <ExperienceTimeline />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const [copied, setCopied] = useState(false);

  const mailtoHref = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
    "Hello from jacobaronson.com"
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer
      id="contact"
      className="w-full bg-[#171a3d] text-white py-14 sm:py-16"
    >
      <div className="w-full px-6 md:px-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Direct pitch & mailto CTA */}
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-[2.25rem] sm:text-[3rem] leading-tight text-white">
              Say hello
            </h2>

            <p className="text-base sm:text-lg leading-relaxed text-white/80 max-w-[46ch]">
              Always happy to talk about messy data models, Tableau design,
              sports analytics, or piano repertoire.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <a
                href={mailtoHref}
                className="inline-flex items-center justify-center bg-[#ffc53d] text-[#171a3d] font-bold px-5 py-3 no-underline hover:bg-[#ffd166] transition"
              >
                Email {SITE_CONFIG.email}
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="text-sm font-bold underline text-white/80 hover:text-white cursor-pointer"
              >
                {copied ? "Copied" : "Copy address"}
              </button>

              <span className="sr-only" aria-live="polite">
                {copied ? "Email copied to clipboard" : ""}
              </span>
            </div>
          </div>

          {/* Right: Balanced 2-column directory */}
          <div className="lg:col-span-6 lg:border-l-2 lg:border-white/15 lg:pl-12 grid grid-cols-2 gap-8 items-start">
            <div className="space-y-3">
              <h3 className="text-base text-[#ffc53d]">Writing &amp; Visuals</h3>
              <ul className="space-y-2.5 text-base font-bold">
                <li>
                  <Link
                    href={SITE_CONFIG.links.blog}
                    className="underline text-white hover:text-[#ffc53d]"
                  >
                    Between The Lines
                  </Link>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.links.tableau}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-white hover:text-[#ffc53d]"
                  >
                    Tableau Public
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-base text-[#ffc53d]">Code &amp; Profiles</h3>
              <ul className="space-y-2.5 text-base font-bold">
                <li>
                  <a
                    href={SITE_CONFIG.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-white hover:text-[#ffc53d]"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-white hover:text-[#ffc53d]"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Full-width bottom colophon */}
        <p className="text-sm text-white/60 pt-5 border-t border-white/15">
          {SITE_CONFIG.name} · Built in New York with Next.js &amp; Atkinson
          Hyperlegible.
        </p>
      </div>
    </footer>
  );
}

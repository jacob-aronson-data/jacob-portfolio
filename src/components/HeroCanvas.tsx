"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";
import { BlogPost } from "@/lib/rss";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface HeroCanvasProps {
  recentPosts: BlogPost[];
}

export default function HeroCanvas({ recentPosts }: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    const mouse = { x: -1000, y: -1000 };
    let nodes: NodePoint[] = [];

    const initNodes = () => {
      const count = Math.min(Math.floor((width * height) / 28000), 30);
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
      }));
    };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    resize();
    window.addEventListener("resize", resize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    canvas.addEventListener("mouseleave", handleMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");
      const navyRgb = isDark ? "148, 163, 184" : "11, 25, 44";
      const amberRgb = isDark ? "245, 158, 11" : "217, 119, 6";
      const maroonRgb = isDark ? "251, 113, 133" : "136, 19, 55";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${navyRgb}, ${(1 - dist / 150) * 0.08})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }

        const mdx = n.x - mouse.x;
        const mdy = n.y - mouse.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < 185) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${amberRgb}, ${(1 - mdist / 185) * 0.3})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle =
          i % 3 === 0 ? `rgba(${maroonRgb}, 0.3)` : `rgba(${navyRgb}, 0.2)`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <section
      className="relative w-full overflow-hidden border-b"
      style={{ borderColor: "var(--border-muted)" }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Crisp Tri-Color Accent Rule */}
      <div className="w-full h-1 grid grid-cols-12">
        <div className="col-span-6" style={{ backgroundColor: "#0B192C" }} />
        <div className="col-span-4" style={{ backgroundColor: "#881337" }} />
        <div className="col-span-2" style={{ backgroundColor: "#D97706" }} />
      </div>

      <div className="relative w-full px-6 md:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Identity & Direct Navigation */}
          <div className="lg:col-span-7 space-y-5">
            <p
              className="text-xs uppercase tracking-widest font-semibold"
              style={{ color: "var(--accent-highlight)" }}
            >
              {SITE_CONFIG.role} · The Information Lab US
            </p>

            <h1
              className="font-editorial text-5xl sm:text-6xl font-normal tracking-tight leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              {SITE_CONFIG.name}
            </h1>

            <p
              className="text-base sm:text-lg leading-relaxed max-w-2xl"
              style={{ color: "var(--text-secondary)" }}
            >
              {SITE_CONFIG.subheadline}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-6 text-sm font-semibold">
              <a
                href={SITE_CONFIG.links.tableau}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
              >
                <span>Tableau Public</span>
                <ArrowUpRight className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
              </a>
              <a
                href={SITE_CONFIG.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
              >
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
              </a>
              <a
                href={SITE_CONFIG.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5" style={{ color: "var(--accent-primary)" }} />
              </a>
            </div>
          </div>

          {/* Right Column: Live "Between The Lines" Dispatches Above the Fold */}
          <div
            className="lg:col-span-5 border-l-2 pl-6 space-y-4"
            style={{ borderColor: "var(--accent-highlight)" }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <p
                className="text-xs uppercase tracking-widest font-semibold"
                style={{ color: "var(--accent-highlight)" }}
              >
                Writing // Between The Lines
              </p>
              <a
                href={SITE_CONFIG.links.blog}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4 hover:opacity-75"
              >
                <span>All posts</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>

            <div className="divide-y" style={{ borderColor: "var(--border-muted)" }}>
              {recentPosts.slice(0, 3).map((post, idx) => (
                <a
                  key={`${post.link}-${idx}`}
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block py-3 first:pt-0 last:pb-0"
                  style={{ borderColor: "var(--border-muted)" }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-editorial text-lg leading-snug group-hover:underline">
                      {post.title}
                    </h2>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100"
                      style={{ color: "var(--accent-primary)" }}
                    />
                  </div>
                  <p
                    className="text-xs mt-1 line-clamp-1"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {post.pubDate ? `${post.pubDate} · ` : ""}
                    {post.excerpt}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
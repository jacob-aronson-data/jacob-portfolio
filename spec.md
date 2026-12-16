# Design & Technical Specification (`spec.md`)

## 1. Stack & File Tree
**Tech Stack:**
- **Framework:** Next.js 15+ (App Router, TypeScript)
- **Styling:** Tailwind CSS + CSS Variables for semantic theming
- **UI Primitives:** shadcn/ui (`Badge`, `Button`, `Card`, `Dialog`, `Tabs`, `Tooltip`) + Lucide React icons
- **RSS Parsing:** Build-time / ISR fetch of `https://jacob-aronson-data.github.io/feed.xml` via lightweight XML parser (`fast-xml-parser`) with graceful static fallback
- **Deployment:** Vercel (SSG / ISR, zero backend database)

**Project Directory Structure:**
```text
jacob-portfolio/
├── brand.md
├── requirements.md
├── spec.md
├── public/
│   ├── dashboards/
│   │   ├── membership-roi.png
│   │   ├── tale-of-two-halves.png
│   │   └── history-of-music.png
│   └── favicon.ico
└── src/
    ├── app/
    │   ├── layout.tsx          # Global fonts, metadata, dark-slate theme wrapper
    │   ├── page.tsx            # Single-page portfolio hub (server component fetching RSS)
    │   └── globals.css         # Tailwind directives + custom CSS design tokens
    ├── components/
    │   ├── Navbar.tsx          # Sticky glassmorphic top bar + quick anchor links + Blog link
    │   ├── HeroCanvas.tsx      # Subtle interactive "Harmonic Dot-Matrix" background + Hero copy
    │   ├── DashboardGrid.tsx   # Filterable/grid Tableau showcase + interactive Dialog modal
    │   ├── BlogFeed.tsx        # "Between The Lines" live RSS preview cards + CTA
    │   ├── ExperienceTimeline.tsx # Consulting, research, & teaching timeline
    │   ├── SkillsCerts.tsx     # Categorized BI stack & verified certifications
    │   ├── AboutSection.tsx    # Personal narrative connecting stats, consulting, & piano
    │   └── Footer.tsx          # One-click copy email + social links + minimal privacy note
    ├── data/
    │   └── portfolio.ts        # Structured content model (projects, experience, certs, skills)
    └── lib/
        └── rss.ts              # Safe RSS fetcher/parser for jacob-aronson-data.github.io/feed.xml
```

## 2. Architecture & Layout
**Single-Page Hub with Sticky Anchor Navigation:**
1. **`<Navbar/>` (Sticky Top):** Left: `JA // JACOB ARONSON` monospace wordmark. Right: `#work`, `#writing`, `#experience`, `#about`, plus highlighted external link `Between The Lines ↗` and a `Copy Email` pill button.
2. **`<HeroCanvas/>` (Above the Fold):** Full-bleed dark slate container with interactive harmonic dot-matrix canvas behind crisp left-aligned typography. Headline, 2-sentence bio, primary CTA (`Explore Dashboards`), secondary CTA (`Read Between The Lines ↗`), and quick-stat strip (`The Information Lab US` · `Carleton Stats` · `Tableau Certified`).
3. **`<DashboardGrid/>` (`#work`):** 2-column responsive grid on desktop (1-column on mobile). Features the 3 Tableau Public dashboards with high-res thumbnails, tool badges, 1-sentence analytical hook, `Interactive Preview` modal button (desktop), and `Open on Tableau Public ↗` button, plus 1 clean `"Next Up / In Progress"` placeholder slot for upcoming dbt/SQL work.
4. **`<BlogFeed/>` (`#writing`):** Pulls the 3 most recent posts from `https://jacob-aronson-data.github.io/feed.xml` (title, publish date, reading snippet, tags) rendered as sleek dark cards, paired with a prominent `Visit Between The Lines ↗` header action.
5. **`<ExperienceTimeline/>` (`#experience`):** Vertical timeline with subtle amber node markers covering:
   - *The Information Lab US* — Data Analytics Consultant (Jan 2026 – Present)
   - *ZRG* — Contract Data Analyst (Power BI -> Tableau Next & Salesforce Data360 migration)
   - *Croton Harmon Music Academy* — Piano Teacher (Jul 2025 – Dec 2025)
   - *Carleton College* — Statistics Lab Tutor & Game-Theory Undergraduate Researcher (2023 – 2025)
   - *North Carolina State University* — Undergraduate Statistical Researcher (Geospatial/ML Deer Population Modeling, Summer 2024)
6. **`<SkillsCerts/>` (`#skills`):** Two-column split: Left = Core Stack grouped by *BI & Visualization*, *Data Engineering & Warehousing*, and *Statistical Programming*; Right = Verified Certifications list with issuer badges.
7. **`<AboutSection/>` (`#about`):** Concise, warm 2-paragraph narrative connecting statistical problem-solving, teaching, and playing piano.
8. **`<Footer/>`:** Large copy-to-clipboard email block (`jacob.aronson33@gmail.com` with instant `"Copied to clipboard"` toast/state), LinkedIn, GitHub, Tableau Public, Blog link, and a 1-line static-site privacy note.

## 3. Design Tokens
**Color Palette (Warm Brass & Deep Slate):**
- `--bg-primary`: `#0F172A` (Deep Slate — main canvas)
- `--bg-surface`: `#1E293B` (Elevated Slate — cards & modals)
- `--bg-surface-hover`: `#263349` (Card hover state)
- `--border-subtle`: `#334155` (1px hairline borders)
- `--text-primary`: `#F8FAFC` (Crisp Off-White — headings & primary body, >15:1 contrast)
- `--text-secondary`: `#94A3B8` (Muted Slate — dates, metadata, secondary copy, >5.2:1 contrast)
- `--accent-primary`: `#F59E0B` (Warm Amber / Brass — primary CTAs, active markers, highlights)
- `--accent-hover`: `#FBBF24` (Bright Gold — hover state)
- `--accent-muted`: `rgba(245, 158, 11, 0.12)` (Subtle badge & dot-matrix glow tint)

**Typography:**
- **Display & Headings:** `Plus Jakarta Sans` (600, 700) — geometric, modern, highly legible
- **Body Copy:** `Inter` (400, 500) — clean, neutral reading comfort
- **Data / Tags / Wordmark:** `JetBrains Mono` (400, 500) — dates, tool tags, and coordinates

## 4. Motion & Interaction Inventory
- **Hero Harmonic Dot-Matrix (`HeroCanvas.tsx`):** Lightweight HTML5 `<canvas>` rendering a subtle grid of `#334155` dots. Moving the cursor gently illuminates nearby dots in `--accent-primary` (`#F59E0B`) with a smooth decay trail—evoking both data scatterplots and piano-roll notes. Automatically disabled if `prefers-reduced-motion: reduce` is active.
- **Dashboard Interactive Modal:** Clicking `Interactive Preview` on desktop opens a responsive `Dialog` embedding the Tableau Public viz via `https://public.tableau.com/views/...?:showVizHome=no&:embed=true` with a loading skeleton spinner. Hidden on viewports `< 768px` (replaced by direct `Open on Tableau Public ↗` button to prevent mobile clipping).
- **Card Hover States:** `150ms ease-out` border transition from `#334155` to `#F59E0B/50` and subtle `-2px` translateY lift.
- **Copy Email Button:** Clicking copies `jacob.aronson33@gmail.com` via `navigator.clipboard.writeText()`, swaps icon from `Copy` to `Check` in emerald/amber, and resets after `2000ms`.

## 5. Content Model (`src/data/portfolio.ts`)
- `DashboardItem`: `{ id, title, subtitle, category, description, tools: string[], imagePath, tableauUrl, embedUrl, featured: boolean }`
- `ExperienceItem`: `{ id, role, organization, location, period, summary, highlights: string[], tags: string[] }`
- `CertificationItem`: `{ name, issuer, category }`
- `BlogPost` (from RSS): `{ title, link, pubDate, excerpt, categories: string[] }`

## 6. Requirements Implementation & Guardrails
- **Security:** Zero secrets or database credentials in client bundle; `NEXT_PUBLIC_SITE_URL` read dynamically from environment with fallback to `https://jacob-aronson.vercel.app`. External links use `rel="noopener noreferrer"`.
- **Accessibility:** WCAG AA contrast verified across all slate/amber pairs; semantic `<header>`, `<main>`, `<section>`, `<article>`, and `<footer>` landmarks; keyboard-focusable modal with Escape-to-close; `alt` text required on all dashboard images.
- **Performance:** Next.js `<Image>` with explicit width/height and lazy loading below the fold; Tableau iframes never mount until the user explicitly opens a preview modal.

## 7. Out of Scope (v1)
- Supabase database or dynamic visitor-submitted forms/testimonials.
- Custom domain DNS configuration (deferred until post-launch verification).
- Full blog post hosting inside Next.js (remains hosted on `jacob-aronson-data.github.io`).
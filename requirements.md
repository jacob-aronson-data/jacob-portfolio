# Technical & UX Requirements

## Functional Requirements
**Core Pages / Sections (Single-Page Hub with Smooth Anchor Navigation + Dedicated Case Study/Detail Views if needed):**
1. **Hero:** Name, role, brief personal intro, primary CTAs (Explore Work, Read Blog), and visual motif subtly nodding to data + music.
2. **Featured Dashboards & Data Stories (Tableau Public):**
   - *Membership Overview and ROI Dashboard* (`https://public.tableau.com/app/profile/jacob.aronson/viz/MembershipActivityandRevenueEstimatesOverview/FinalDashboard`) — Executive KPI & revenue estimation dashboard.
   - *A Tale of Two Halves* (`https://public.tableau.com/app/profile/jacob.aronson/viz/ATaleofTwoHalves/ATaleofTwoHalvesDashboard`) — World Cup scoring infographic.
   - *A Brief History of Music* (`https://public.tableau.com/app/profile/jacob.aronson/viz/ABriefHistoryofMusic/HistoryofMusic`) — Interactive data storytelling piece bridging music history and data visualization.
   - Include a clean "TBD / Coming Soon" slot or expandable grid for future code/SQL/dbt projects.
3. **Writing (*Between The Lines* Integration):** Dedicated section featuring an external link to `https://jacob-aronson-data.github.io` (plus optional build-time RSS feed preview of recent posts from `feed.xml`).
4. **Experience & Research Timeline:** Highlights The Information Lab US, ZRG (Power BI -> Tableau Next migration), Carleton College (Statistics Lab Tutor & Undergraduate Research), NC State (Geospatial/ML Deer Population Research), and Croton Harmon Music Academy (Piano Teacher).
5. **Skills & Certifications:** Categorized badges for BI & Data Stack (Tableau, Tableau Next, SQL, Alteryx, Sigma, dbt, Snowflake, Power BI, R/Python) and verified certifications.
6. **About Me & "Off the Clock":** Brief personal narrative connecting statistics, teaching, and piano.
7. **Contact Footer:** One-click copy-to-clipboard email (`jacob.aronson33@gmail.com`) + direct links to LinkedIn, GitHub, Tableau Public, and *Between The Lines*.

**Interactive Features:**
- Modern dark-mode data terminal aesthetic (dark slate/charcoal background, crisp monospace data accents, subtle grid texture) with an optional light/dark mode toggle to harmonize with the Chirpy blog.
- Interactive dashboard preview cards with mobile-safe responsive handling (static preview / modal or clean responsive embed + direct "Open on Tableau Public" button so mobile users never hit horizontal clipping).
- Copy-to-clipboard email button with visual "Copied!" feedback state.

**Platform & Devices:**
- Mobile-first responsive across desktop, tablet, and smartphone viewports.

## Infrastructure & Deployment
**Hosting Platform:** Vercel (free Hobby tier, deploying initially to `.vercel.app` with custom domain support ready via `NEXT_PUBLIC_SITE_URL` env var).
**Preferred Stack / Framework:** Next.js (App Router), TypeScript, Tailwind CSS, and shadcn/ui components.
**Deployment & Environments:** Auto-deploy from GitHub `main` branch; preview deployments on pull requests.
**Database:** None required (static/SSG architecture—no Supabase overhead).

## Accessibility Requirements
**Compliance Target:** WCAG AA minimum.
**Typography & Colour:** High-contrast dark slate palette with colour-blind-safe accent colours (e.g., warm amber/gold or cyan-teal highlights), readable sans-serif body font paired with clean monospace headers/tags.
**Navigation & Media:** Semantic HTML landmarks, mandatory alt-text on all dashboard thumbnails, keyboard-navigable focus rings, and `prefers-reduced-motion` support for any animations.

## Security & Data Hygiene
**Secrets Management:** No hardcoded URLs or keys; use `NEXT_PUBLIC_SITE_URL` environment variable for canonical/OG metadata.
**Third-Party Embeds:** Lazy-load Tableau Public iframes/scripts only on user interaction or viewport entry; include a concise privacy note if Vercel Analytics is enabled.

## Performance & SEO
**Performance Budget:** Fast initial load (sub-2s LCP), Next.js `<Image>` optimization (WebP/AVIF).
**SEO Baselines:** Dynamic OpenGraph tags, semantic headings, custom favicon, and `sitemap.xml`.
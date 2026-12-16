export interface DashboardItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  tools: string[];
  imagePath: string;
  tableauUrl: string;
  embedPath: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  subLabel?: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  category: string;
}

export const SITE_CONFIG = {
  name: "Jacob Aronson",
  role: "Data Analytics Consultant",
  location: "New York, NY",
  taglineLeft: "CLEAR METRICS,",
  taglineRight: "HONEST VISUALS.",
  subheadline:
    "Data Analytics Consultant at The Information Lab US. Carleton College statistics graduate, pianist, and writer at Between The Lines.",
  email: "jacob.aronson33@gmail.com",
  links: {
    blog: "https://jacob-aronson-data.github.io",
    blogRss: "https://jacob-aronson-data.github.io/feed.xml",
    tableau: "https://public.tableau.com/app/profile/jacob.aronson/vizzes",
    github: "https://github.com/jacob-aronson-data",
    linkedin: "https://www.linkedin.com/in/jacob-aronson-745173260/",
  },
  aboutParagraphs: [
    "I work as a Data Analytics Consultant at The Information Lab US, helping teams clean up tangled reporting environments and build dashboards people actually use. I studied statistics at Carleton College, and most of my day-to-day work centers on Tableau, Tableau Next, SQL, and migrating legacy BI systems without losing the underlying business logic.",
    "Before consulting full-time, I spent nearly two years tutoring statistics students at Carleton, modeled local deer populations using spatial statistics at NC State, and taught beginner piano in Croton-on-Hudson. Outside of client work, I publish visual essays on music history and World Cup scoring on Tableau Public and write about analytics on my blog, Between The Lines.",
  ],
};

export const DASHBOARDS: DashboardItem[] = [
  {
    id: "membership-roi",
    index: "01",
    title: "Membership Overview & ROI",
    subtitle: "Executive KPI & Revenue Estimation",
    category: "Consulting & BI",
    description:
      "Tracks member activity trends alongside revenue projections so stakeholders can evaluate retention drivers and net return across cohorts.",
    tools: ["Tableau", "KPI Design", "Revenue Modeling"],
    imagePath: "/dashboards/Membership Overview.png",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/MembershipActivityandRevenueEstimatesOverview/FinalDashboard",
    embedPath: "MembershipActivityandRevenueEstimatesOverview/FinalDashboard",
  },
  {
    id: "tale-of-two-halves",
    index: "02",
    title: "A Tale of Two Halves",
    subtitle: "World Cup Scoring Infographic",
    category: "Sports Analytics",
    description:
      "Maps when goals happen across World Cup matches, contrasting cautious first halves with late-game surges in a long-form visual layout.",
    tools: ["Tableau", "Sports Analytics", "Infographic"],
    imagePath: "/dashboards/A Tale of Two Halves Dashboard.png",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/ATaleofTwoHalves/ATaleofTwoHalvesDashboard",
    embedPath: "ATaleofTwoHalves/ATaleofTwoHalvesDashboard",
  },
  {
    id: "history-of-music",
    index: "03",
    title: "A Brief History of Music",
    subtitle: "Interactive Data Storytelling",
    category: "Data Storytelling",
    description:
      "Connects musical eras, instrumentation, and structural shifts over time, combining a background in piano education with interactive visual design.",
    tools: ["Tableau", "Data Storytelling", "Custom Layout"],
    imagePath: "/dashboards/History of Music.png",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/ABriefHistoryofMusic/HistoryofMusic",
    embedPath: "ABriefHistoryofMusic/HistoryofMusic",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "til-us",
    role: "Data Analytics Consultant",
    organization: "The Information Lab US",
    location: "New York, NY",
    period: "Jan 2026 – Present",
    summary:
      "Completed The Data School's 4-month intensive BI and consulting training before embedding with enterprise clients to deliver scalable analytics.",
    highlights: [
      "Build production dashboards and semantic data assets in Tableau, Tableau Next, and SQL tailored to stakeholder workflows.",
      "Translate ambiguous business questions into validated, repeatable reporting standards.",
    ],
    tags: ["Tableau", "Tableau Next", "SQL"],
  },
  {
    id: "zrg",
    role: "Data Analytics Consultant (BI Migration Lead)",
    organization: "ZRG",
    subLabel: "Client Engagement via The Information Lab US",
    location: "New York, NY",
    period: "Jun 2026 – Nov 2026",
    summary:
      "Led a full-scale migration from Power BI to Tableau Next inside Salesforce's Data360 environment.",
    highlights: [
      "Parsed legacy Power BI models, rebuilt visualizations and metrics in Tableau Next, and validated every number across the BI suite.",
      "Assisted with governance translation and created playbooks for embedding live dashboards directly into daily employee workflows.",
    ],
    tags: ["Tableau Next", "Salesforce Data360", "Power BI Migration"],
  },
  {
    id: "croton-piano",
    role: "Piano Teacher",
    organization: "Croton Harmon Music Academy",
    location: "Croton-on-Hudson, NY",
    period: "Jul 2025 – Dec 2025",
    summary:
      "Taught individualized piano lessons to beginner students, pairing core music theory and technique with repertoire tailored to each student's interests.",
    highlights: [
      "Designed structured practice progressions that kept new learners engaged while building sight-reading and rhythmic fundamentals.",
    ],
    tags: ["Music Education", "Curriculum"],
  },
  {
    id: "carleton",
    role: "Statistics Lab Tutor & Undergraduate Researcher",
    organization: "Carleton College",
    location: "Northfield, MN",
    period: "Sep 2023 – Jun 2025",
    summary:
      "Coached students across introductory and upper-level statistics courses while conducting mathematical game-theory research.",
    highlights: [
      "Tutored students in statistical inference, experimental design, and programming in R and Python over nearly two academic years.",
      "Collaborated with Prof. Rob Thompson to design scoring rules for interval-based estimation games balancing player intuition with mirror accuracy constraints.",
    ],
    tags: ["Statistics", "R / Python", "Game Theory"],
  },
  {
    id: "nc-state",
    role: "Undergraduate Statistical Researcher",
    organization: "North Carolina State University",
    location: "Raleigh, NC",
    period: "May 2024 – Jul 2024",
    summary:
      "Applied machine learning and spatial statistics to model local deer population density and geographic distribution.",
    highlights: [
      "Processed geospatial datasets and ran spatial simulation models to estimate wildlife distribution patterns.",
    ],
    tags: ["Spatial Statistics", "Machine Learning"],
  },
];

export const SKILLS = {
  "BI & Visualization": [
    "Tableau",
    "Tableau Next",
    "Power BI",
    "Sigma Computing",
    "Dashboard Governance",
    "Data Storytelling",
  ],
  "Data Engineering & SQL": [
    "SQL",
    "dbt",
    "Snowflake",
    "Alteryx Designer",
    "Salesforce Data360",
    "Data Modeling",
  ],
  "Statistics & Code": [
    "R",
    "Python",
    "Spatial Statistics",
    "Statistical Inference",
    "Git & GitHub",
    "Jekyll & Next.js",
  ],
};

export const CERTIFICATIONS: CertificationItem[] = [
  {
    name: "Tableau Certified Data Analyst",
    issuer: "Salesforce / Tableau",
    category: "BI & Analytics",
  },
  {
    name: "Alteryx Designer Core Certified",
    issuer: "Alteryx",
    category: "Data Engineering",
  },
  {
    name: "dbt Fundamentals",
    issuer: "dbt Labs",
    category: "Data Engineering",
  },
  {
    name: "Sigma Partner Delivery Fundamentals",
    issuer: "Sigma Computing",
    category: "BI & Analytics",
  },
  {
    name: "Hands-On Essentials: Data Warehousing Workshop",
    issuer: "Snowflake",
    category: "Data Engineering",
  },
  {
    name: "AI Fluency Framework & Foundations",
    issuer: "Certificate of Completion",
    category: "AI & Cloud",
  },
];
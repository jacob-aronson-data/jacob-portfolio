export interface DashboardItem {
  id: string;
  questionTitle: string;
  description: string;
  imagePath: string;
  tableauUrl: string;
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
  highlights: string[];
}

export interface CertificationItem {
  name: string;
  issuer: string;
  brand: "tableau" | "alteryx" | "dbt" | "sigma" | "snowflake" | "ai";
}

export const SITE_CONFIG = {
  name: "Jacob Aronson",
  heroSentence:
    "I build clear dashboards, model messy datasets, and use data to test assumptions and bring objectivity to complex questions.",
  email: "jacob.aronson33@gmail.com",
  links: {
    blog: "/between-the-lines",
    tableau: "https://public.tableau.com/app/profile/jacob.aronson/vizzes",
    github: "https://github.com/jacob-aronson-data",
    linkedin: "https://www.linkedin.com/in/jacob-aronson-745173260/",
  },
  aboutParagraphs: [
    "I studied statistics at Carleton, where I also tutored it and worked on how to score a guess that comes as a range. I've modeled where deer live in North Carolina and taught beginner piano in Croton-on-Hudson.",
    "These days I'm a consultant at The Information Lab US, mostly in Tableau, Tableau Next and SQL.",
  ],
};

export const SITE_METADATA = {
  siteUrl: "https://www.jacobaronson.com",
  name: "Jacob Aronson",
  title: "Jacob Aronson",
  description:
    "I build actionable business dashboards at the Information Lab, and spend my free time tracking sports, music, and Broadway stats.",
  openGraphImageAlt: "Jacob Aronson — Data analytics in New York",
};

export const CERTIFICATIONS: CertificationItem[] = [
  {
    name: "Tableau Certified Data Analyst",
    issuer: "Salesforce / Tableau",
    brand: "tableau",
  },
  {
    name: "Alteryx Designer Core Certified",
    issuer: "Alteryx",
    brand: "alteryx",
  },
  {
    name: "dbt Fundamentals",
    issuer: "dbt Labs",
    brand: "dbt",
  },
  {
    name: "Sigma Partner Delivery Fundamentals",
    issuer: "Sigma Computing",
    brand: "sigma",
  },
  {
    name: "Hands-On Essentials: Data Warehousing",
    issuer: "Snowflake",
    brand: "snowflake",
  },
  {
    name: "AI Fluency Framework & Foundations",
    issuer: "Anthropic",
    brand: "ai",
  },
];

export const DASHBOARDS: DashboardItem[] = [
  {
    id: "membership-roi",
    questionTitle: "How does member activity translate into projected revenue?",
    description:
      "Tracks member activity trends alongside revenue projections so stakeholders can evaluate retention drivers and net return across cohorts.",
    imagePath: "/dashboards/Membership Overview.png",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/MembershipActivityandRevenueEstimatesOverview/FinalDashboard",
    featured: true,
  },
  {
    id: "tale-of-two-halves",
    questionTitle: "When do World Cup goals actually happen?",
    description:
      "Maps when goals happen across World Cup matches, contrasting cautious first halves with late-game surges in a long-form visual layout.",
    imagePath: "/dashboards/A Tale of Two Halves Dashboard.png",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/ATaleofTwoHalves/ATaleofTwoHalvesDashboard",
  },
  {
    id: "history-of-music",
    questionTitle: "How has music instrumentation evolved across eras?",
    description:
      "Connects musical eras, instrumentation, and structural shifts over time, combining a background in piano education with interactive visual design.",
    imagePath: "/dashboards/History of Music.png",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/ABriefHistoryofMusic/HistoryofMusic",
  },
  {
    id: "social-media-demographics",
    questionTitle: "How do demographics shape social media usage?",
    description:
      "Analyzes 2025 Pew Research survey data across political affiliation and age groups to show how user bases diverge across major platforms.",
    imagePath: "/dashboards/Politics.jpg",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/techuse_17788768873160/Politics",
  },
  {
    id: "nyc-squirrels",
    questionTitle: "Where are squirrels spotted across NYC neighborhood parks?",
    description:
      "Maps 2020 NYC Squirrel Census sightings across eight Manhattan and Brooklyn parks in a small-multiples spatial view.",
    imagePath: "/dashboards/Page 2.jpg",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/AWindowIntotheLivesofNYCSquirrels/Page2",
  },
  {
    id: "gbbo-difficulty",
    questionTitle: "What actually makes a Great British Bake Off recipe difficult?",
    description:
      "Compares ingredient counts, step complexity, and dietary restrictions across GBBO recipes with a head-to-head recipe explorer.",
    imagePath: "/dashboards/Baking Difficulty.png",
    tableauUrl:
      "https://public.tableau.com/app/profile/jacob.aronson/viz/GreatBritishBake-OffRecipeDifficultyAnalysis/BakingDifficulty",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "til-us",
    role: "Data Analytics Consultant",
    organization: "The Information Lab US",
    period: "Jan 2026 – Present",
    summary:
      "Completed The Data School's 4-month intensive BI and consulting training before embedding with enterprise clients to deliver scalable analytics.",
    highlights: [
      "Build production dashboards and semantic data assets in Tableau, Tableau Next, and SQL tailored to stakeholder workflows.",
      "Translate ambiguous business questions into validated, repeatable reporting standards.",
    ],
  },
  {
    id: "zrg",
    role: "Data Analytics Consultant (BI Migration Lead)",
    organization: "ZRG",
    period: "Jun 2026 – Nov 2026",
    summary:
      "Led a full-scale migration from Power BI to Tableau Next inside Salesforce's Data360 environment.",
    highlights: [
      "Parsed legacy Power BI models, rebuilt visualizations and metrics in Tableau Next, and validated every number across the BI suite.",
      "Assisted with governance translation and created playbooks for embedding live dashboards directly into daily employee workflows.",
    ],
  },
  {
    id: "croton-piano",
    role: "Piano Teacher",
    organization: "Croton Harmon Music Academy",
    period: "Jul 2025 – Dec 2025",
    summary:
      "Taught individualized piano lessons to beginner students, pairing core music theory and technique with repertoire tailored to each student's interests.",
    highlights: [
      "Designed structured practice progressions that kept new learners engaged while building sight-reading and rhythmic fundamentals.",
    ],
  },
  {
    id: "carleton",
    role: "Statistics Lab Tutor & Undergraduate Researcher",
    organization: "Carleton College",
    period: "Sep 2023 – Jun 2025",
    summary:
      "Coached students across introductory and upper-level statistics courses while conducting mathematical game-theory research.",
    highlights: [
      "Tutored students in statistical inference, experimental design, and programming in R and Python over nearly two academic years.",
      "Collaborated with Prof. Rob Thompson to design scoring rules for interval-based estimation games balancing player intuition with mirror accuracy constraints.",
    ],
  },
  {
    id: "nc-state",
    role: "Undergraduate Statistical Researcher",
    organization: "North Carolina State University",
    period: "May 2024 – Jul 2024",
    summary:
      "Applied machine learning and spatial statistics to model local deer population density and geographic distribution.",
    highlights: [
      "Processed geospatial datasets and ran spatial simulation models to estimate wildlife distribution patterns.",
    ],
  },
];
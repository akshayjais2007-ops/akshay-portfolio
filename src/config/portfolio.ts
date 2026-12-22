export interface ProjectItem {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  impact: string;
  stack: string[];
  accent: string;
  tilt: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  summary: string;
  badges: string[];
  side: "left" | "right";
}

export interface OpenSourceItem {
  repo: string;
  prLabel: string;
  title: string;
  summary: string;
  tags: string[];
  url: string;
  status: "Merged" | "Shipped";
}

export const PROFILE = {
  firstName: "Akshay",
  fullName: "Akshay Jaiswal",
  role: "Full-Stack Engineer & Creative Developer",
  tagline:
    "I build interactive 3D web experiences, AI tools, and fast full-stack products that people actually remember.",
  nowBuilding: "Autonomous Mac Agent & Aakar Studio",
  location: "India",
  email: "akshayjais2007@gmail.com",
  whatsapp: "918303052580",
  githubUsername: "akshayjais2007-ops",
  github: "https://github.com/akshayjais2007-ops",
  linkedin: "https://www.linkedin.com/in/akshayjais/",
  agencyUrl: "https://aakar-studio-3d.vercel.app",
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "aakar-studio",
    tag: "3D WEBGL FLAGSHIP",
    title: "Aakar Studio 3D",
    subtitle: "Walk-in 3D Creative Agency",
    description:
      "Scroll-choreographed 3D architectural studio with a custom rigged Creative Director guide, proximity sliding glass doors, real-time PBR materials, hand-synced desk mice, and live project scoping.",
    impact: "60fps static WebGL flagship · Auto-Tour & Case-Study Lightbox",
    stack: ["Next.js 16", "Three.js", "GSAP", "Blender", "TypeScript"],
    accent: "#2563eb",
    tilt: "md:-rotate-2",
    liveUrl: "https://aakar-studio-3d.vercel.app",
    githubUrl: "https://github.com/akshayjais2007-ops/aakar-studio-3d",
  },
  {
    id: "safar",
    tag: "AI & DETERMINISTIC LEDGER",
    title: "SAFAR",
    subtitle: "Indian Day-Trip & Budget Planner",
    description:
      "Budget-first Indian travel planner pairing deterministic ₹ ledger verification with OpenStreetMap routing, realistic transit timing, and curated city itineraries.",
    impact: "Zero-hallucination ₹ budget math + interactive route maps",
    stack: ["React", "TypeScript", "FastAPI", "Leaflet", "Python"],
    accent: "#0ea5e9",
    tilt: "md:rotate-1",
    liveUrl: "https://safar-travel-planner.onrender.com/",
    githubUrl: "https://github.com/akshayjais2007-ops/safar-travel-planner",
  },
  {
    id: "hostel-connect",
    tag: "CAMPUS PLATFORM",
    title: "Hostel Connect",
    subtitle: "Real-Time Student Community App",
    description:
      "Unified hostel utility platform built for daily campus life—live notices, roommate coordination, maintenance tracking, and instant resident chat.",
    impact: "Real-time Firebase sync for daily student workflows",
    stack: ["TypeScript", "Vite", "Firebase", "Tailwind CSS"],
    accent: "#4f46e5",
    tilt: "md:-rotate-1",
    liveUrl: "https://hostel-connect-4029.ai.studio/",
    githubUrl: "https://github.com/akshayjais2007-ops/hostel-connect-app",
  },
  {
    id: "the-forestta",
    tag: "HOSPITALITY FLAGSHIP",
    title: "The Forestta",
    subtitle: "Editorial Scroll-Story · Gurugram",
    description:
      "Mobile-first editorial web flagship for a botanical dining destination in Sector 54, Gurugram—combining fluid Lenis scroll choreography with tactile luxury typography.",
    impact: "Custom agency build · Zero templates · Static-fast export",
    stack: ["Next.js", "GSAP", "Lenis", "Tailwind CSS"],
    accent: "#16a34a",
    tilt: "md:rotate-2",
  },
];

export const OPEN_SOURCE: OpenSourceItem[] = [
  {
    repo: "TanbirRamim/open-source-radar",
    prLabel: "PR #981 · Merged",
    title: "Issue & Repo Radar Tracker + WCAG/ARIA Focus",
    summary:
      "Built the end-to-end 'Track this' workflow with localStorage persistence (RadarTracker), progressive status controls, full keyboard/ARIA accessibility, light/dark/print styling, and Node unit tests.",
    tags: ["TypeScript", "Accessibility", "Unit Tests"],
    url: "https://github.com/TanbirRamim/open-source-radar/pull/981",
    status: "Merged",
  },
  {
    repo: "akshayjais2007-ops/hackathon-hunter",
    prLabel: "Manifest V3 · v1.1.0",
    title: "Hackathon Hunter Chrome Extension",
    summary:
      "Zero-API-key dark-mode browser extension that surfaces free, online, India-accessible student hackathons directly inside Google Search with verified registration deadlines.",
    tags: ["Chrome MV3", "JavaScript", "Zero-API"],
    url: "https://github.com/akshayjais2007-ops",
    status: "Shipped",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: "2026 — PRESENT",
    role: "Founder & Lead Engineer",
    org: "Aakar Studio",
    summary:
      "Designing and engineering custom, mobile-first websites, 3D scroll stories, and full-stack web apps for businesses and brands.",
    badges: ["Next.js", "Three.js", "GSAP"],
    side: "left",
  },
  {
    period: "2025 — PRESENT",
    role: "Full-Stack & AI Builder",
    org: "Independent & Open Source",
    summary:
      "Shipping end-to-end web products, Chrome extensions, deterministic AI planners, and merged open-source features with unit tests.",
    badges: ["TypeScript", "FastAPI", "Firebase"],
    side: "right",
  },
  {
    period: "2026 — 2030",
    role: "B.Tech in Computer Science & Engineering (AI)",
    org: "Vedam School of Technology, Gurugram",
    summary:
      "CSE (AI) undergraduate focusing on software engineering, Java (OOP), Discrete Mathematics, DSA, DBMS, and applied AI web systems.",
    badges: ["CSE (AI)", "DSA & OOP", "Web Systems"],
    side: "left",
  },
];

export const SKILLS = [
  "Next.js",
  "React",
  "TypeScript",
  "Three.js / WebGL",
  "GSAP & Lenis",
  "Tailwind CSS",
  "Python",
  "FastAPI",
  "Node.js",
  "PostgreSQL",
  "Drizzle ORM",
  "Firebase",
  "Blender",
  "Git & GitHub",
];

export const ALTITUDE_STOPS = [
  { id: "hero", label: "Hero", alt: "30,000 ft", range: [0, 0.14] },
  { id: "about", label: "About", alt: "22,000 ft", range: [0.14, 0.30] },
  { id: "work", label: "Work", alt: "15,000 ft", range: [0.30, 0.50] },
  { id: "opensource", label: "Open Source", alt: "10,000 ft", range: [0.50, 0.64] },
  { id: "experience", label: "Journey", alt: "4,500 ft", range: [0.64, 0.84] },
  { id: "contact", label: "Touchdown", alt: "0 ft", range: [0.84, 1.01] },
];

export const CROWD_LINES = [
  "Building in public.",
  "Open to SWE & internship roles.",
  "Need a flagship site? Ask Aakar Studio.",
  "Press ⌘K anywhere to fast-travel.",
  "Finally, some real traffic.",
];

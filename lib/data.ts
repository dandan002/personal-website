export const PERSONAL = {
  name: "Daniel Jung",
  title: "ECE + Applied Physics @ Princeton",
  bio: "Doing finance and tech, building on the side.",
  email: "dandan002@duck.com",
  github: "https://github.com/dandan002",
  linkedin: "https://linkedin.com/in/danieljung010",
  location: "Princeton, NJ",
};

export const EDUCATION = [
  {
    school: "Princeton University",
    degree: "B.S.E. Electrical & Computer Engineering",
    minor: "Minor in Computer Science and Finance",
    period: "Aug 2022 – May 2026",
  },
];

export const EXPERIENCE = [
  {
    role: "Undergraduate Researcher + Course Assistant",
    org: "Princeton de Leon Lab",
    period: "Sep 2025 – May 2026",
    desc: "Superconductor research on tantalum alloys for improved qubit coherence.",
  },
  {
    role: "Markets Intern",
    org: "HSBC",
    period: "Jun – Aug 2025",
    desc: "Equity derivatives and FX institutional sales; built internal trading tools and analytics dashboards.",
  },
  {
    role: "Data Intern",
    org: "FERC",
    period: "Jun – Aug 2024",
    desc: "Grid impact analysis; trained neural networks for fault detection.",
  },
  {
    role: "Investment Analyst Intern",
    org: "Hanwha CVC",
    period: "Jun – Aug 2023",
    desc: "Built 20+ investment models across cleantech and security sectors.",
  },
];

export const SKILLS = {
  languages: ["C", "C++", "Python", "MS SQL", "LaTeX", "MATLAB"],
  tools: ["Git", "Docker", "UNIX", "KiCAD", "React", "Next.js"],
  spoken: ["English (native)", "Korean (TOPIK Level 6)"],
};

export const INVOLVEMENT = [
  { org: "Princeton Impact Capital Finance", role: "Chief Investment Officer" },
  { org: "Tiger Investments", role: "Portfolio Manager" },
  { org: "Fed Challenge", role: "Labor Researcher" },
  { org: "James Madison Program", role: "Undergraduate Fellow" },
  { org: "COS Council", role: "Finance Chair" },
  { org: "Korean Students’ Association", role: "" },
  { org: "Asian American Student Association", role: "" },
  { org: "E-Club Forge", role: "" },
];

const GITHUB = "https://github.com/dandan002";

export type Project = {
  name: string;
  summary: string;
  url: string;
  image: string;
  alt: string;
};

/** Cards in the opening wheel, in order. */
export const PROJECTS: Project[] = [
  {
    name: "scholes",
    summary: "A medieval trading-hall game that teaches FX options.",
    url: `${GITHUB}/scholes`,
    image: "/work/card-scholes.webp",
    alt: "Scholes title screen: a walled hill town",
  },
  {
    name: "globetime",
    summary: "Spin a 3D Earth and figure out if it's too late to Slack Tokyo.",
    url: `${GITHUB}/globetime`,
    image: "/work/card-globe.webp",
    alt: "GlobeTime: a dark globe beside a list of city times",
  },
  {
    name: "laser-turret",
    summary: "A car that tracks a target, follows it, and points a laser at it.",
    url: `${GITHUB}/laser-turret`,
    image: "/work/card-robot.webp",
    alt: "The robot car seen from above",
  },
  {
    name: "copyroom",
    summary: "Email for AI agents, on your own domain and your own server.",
    url: `${GITHUB}/copyroom`,
    image: "/work/card-copyroom.webp",
    alt: "CopyRoom dashboard",
  },
  {
    name: "split",
    summary: "Scan a receipt, assign the items, settle up after the trip.",
    url: `${GITHUB}/split`,
    image: "/work/card-split.webp",
    alt: "Split app on two phones",
  },
  {
    name: "nosh",
    summary: "Restaurant and cafe management: seating, orders, kitchen.",
    url: `${GITHUB}/nosh`,
    image: "/work/card-nosh.webp",
    alt: "nosh seating plan",
  },
  {
    name: "The Korea discount",
    summary: "What Japan’s governance reforms say about Korean valuations.",
    url: `${GITHUB}/kor-discount`,
    image: "/work/card-korea.webp",
    alt: "Chart of price-to-book ratios",
  },
  {
    name: "Tantalum alloys",
    summary: "Superconductor research for improved qubit coherence.",
    url: `${GITHUB}/TaRe-Analysis-Code`,
    image: "/work/card-sem.webp",
    alt: "Electron microscope image of a tantalum alloy",
  },
];

/** The "What I built" list. Each entry's scene lives in components/Built.tsx, in the same order. */
export const FEATURED = [
  {
    name: "scholes",
    description: "A medieval trading-hall game that teaches FX options, from spot to vanna and volga.",
    url: `${GITHUB}/scholes`,
  },
  {
    name: "globetime",
    description: "A fun UI for time zone calculations. Is it too late to Slack Tokyo?",
    url: `${GITHUB}/globetime`,
  },
  {
    name: "laser-turret",
    description: "A robot car that tracks a target, follows up to a point, and points a laser at it. Built for ECE 302 at Princeton, with Yiying Zhang.",
    url: `${GITHUB}/laser-turret`,
  },
  {
    name: "copyroom",
    description: "Email for AI agents, on your own domain and your own server. You verify a domain once, then each agent gets a real address to send, receive and reply from.",
    url: `${GITHUB}/copyroom`,
  },
];

/** The "Also" grid. */
export const MORE: Project[] = [
  {
    name: "Tantalum alloys for qubits",
    summary: "Superconductor research for improved qubit coherence, at the Princeton de Leon Lab.",
    url: `${GITHUB}/TaRe-Analysis-Code`,
    image: "/work/card-sem.webp",
    alt: "Electron microscope image of a tantalum alloy film",
  },
  {
    name: "split",
    summary: "Scan a receipt, assign the items, and settle up after the trip.",
    url: `${GITHUB}/split`,
    image: "/work/card-split.webp",
    alt: "Split app on two phones",
  },
  {
    name: "nosh",
    summary: "Restaurant and cafe management: seating, orders and kitchen display.",
    url: `${GITHUB}/nosh`,
    image: "/work/card-nosh.webp",
    alt: "nosh seating plan and waitlist",
  },
  {
    name: "The Korea discount",
    summary: "Replication package for a paper on corporate governance reform.",
    url: `${GITHUB}/kor-discount`,
    image: "/work/card-korea.webp",
    alt: "Chart of price-to-book ratios, 2004 to 2024",
  },
];

/** Projects without a picture. */
export const TEXT_ONLY = [
  {
    name: "quanta",
    summary: "Fitness tracker for the 75 Hard program, native on iOS.",
    url: `${GITHUB}/quanta`,
  },
];

export const FOOD = {
  heading: "Eating my way around.",
  blurb: "I keep a running list of places I’ve been and want to go — hit me up for recs.",
  mapsList: "https://maps.app.goo.gl/HnVFL9gccERuvyZH7",
  beli: "https://beliapp.co/app/itsdaniel",
  /** Places named on the map before anyone points at it. Names must match lib/food.json. */
  labels: ["Tomi Jazz", "Raoul's"],
};

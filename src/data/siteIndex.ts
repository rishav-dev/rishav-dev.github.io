/**
 * Everything on the site, in one list.
 *
 * The search panel (press /), the timeline on the home page and the "Start
 * here" section all read from this, so a page that exists is never more than
 * one search away. Built from profile.ts, so adding a project or a role there
 * adds it here too.
 */
import {
  DEGREES,
  HONORS,
  KINNOVATION,
  PERSON,
  PITCHES,
  PROJECTS,
  ROLES,
  VENTURES,
} from "@/data/profile";
import { RESUME } from "@/data/resume";
import { LAB_PAGES } from "@/lab/pages";

export type Group =
  | "Start here"
  | "Try something"
  | "Projects"
  | "Experience"
  | "ProDose design lab"
  | "Ventures"
  | "Awards"
  | "Education"
  | "On the home page"
  | "Elsewhere";

export const GROUP_ORDER: Group[] = [
  "Start here",
  "Try something",
  "Projects",
  "Experience",
  "ProDose design lab",
  "Ventures",
  "Awards",
  "Education",
  "On the home page",
  "Elsewhere",
];

/** Where an entry sits on the timeline. */
export type Lane = "study" | "work" | "build" | "win";

export interface IndexItem {
  id: string;
  group: Group;
  title: string;
  /** One line, shown under the title. */
  text: string;
  href?: string;
  /** Things that do something rather than go somewhere. */
  action?: "ask";
  external?: boolean;
  download?: boolean;
  /** A short tag: what you get when you open it. */
  tag?: string;
  /** Extra words people might search for. */
  keywords?: string;
  /** For the timeline: year-month, e.g. "2025-05". No `to` means a single moment. */
  when?: { from: string; to?: string; ongoing?: boolean };
  lane?: Lane;
  /** Short label for the timeline, where the title is long. */
  short?: string;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Sep 2025" or "Dec 2027 (expected)" to "2025-09". "Present" gives undefined. */
function ym(label: string): string | undefined {
  const m = label.toLowerCase().match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/);
  if (!m) return undefined;
  const month = MONTHS.indexOf(m[1]) + 1;
  return `${m[2]}-${String(month).padStart(2, "0")}`;
}

const SHORT_ROLE: Record<string, string> = {
  prodose: "ProDose",
  "steve-fisher": "Steve Fisher",
  "simple-coaching": "Simple Coaching",
  intercare: "Intercare",
  gdsc: "GDSC talk",
  dietrick: "VT Dining",
  "zad-holding": "Zad Holding",
};

const SHORT_PROJECT: Record<string, string> = {
  "senate-forecast-2026": "Senate forecast",
  "living-draft": "Living Draft",
  "reddit-mental-health": "Reddit NLP",
  "campus-safety-corpus": "Campus safety",
  "billboard-hot-100": "Billboard",
  "nim-agent": "Nim agent",
};

const SHORT_SCHOOL: Record<string, string> = {
  "University of Massachusetts Amherst": "UMass Amherst, M.S.",
  "The University of Texas at Austin": "UT Austin",
  "Virginia Tech": "Virginia Tech, B.S.",
};

const start: IndexItem[] = [
  {
    id: "start",
    group: "Start here",
    title: "The short version",
    text: "Who I am, what I'm doing now and the best things to look at, on one screen.",
    href: "/#start",
    tag: "1 min",
    keywords: "summary overview about intro tldr recruiter",
  },
  {
    id: "resume-pdf",
    group: "Start here",
    title: "Resume (PDF)",
    text: `One page, updated ${RESUME.updated}.`,
    href: RESUME.pdf,
    download: true,
    tag: "PDF",
    keywords: "cv download",
  },
  {
    id: "resume-page",
    group: "Start here",
    title: "Resume, on the page",
    text: "The same resume as a web page, with a Word version too.",
    href: "/resume/",
    tag: "Page",
    keywords: "cv word docx",
  },
  {
    id: "email",
    group: "Start here",
    title: "Email me",
    text: PERSON.email,
    href: `mailto:${PERSON.email}`,
    tag: "Email",
    keywords: "contact hire reach",
  },
  {
    id: "ask",
    group: "Start here",
    title: "Ask the assistant",
    text: "Ask anything about my work and get an answer from what's on this site.",
    action: "ask",
    tag: "⌘K",
    keywords: "chat chatbot question ai",
  },
];

const tryThings: IndexItem[] = [
  {
    id: "try-simulator",
    group: "Try something",
    title: "Drop pills through eight dispenser designs",
    text: "The ProDose physics simulator. Pick a design and a pill and watch it jam, double drop or work.",
    href: "/work/prodose/simulation/simulator/",
    tag: "Interactive",
    keywords: "prodose simulation physics matter.js pill dispenser",
  },
  {
    id: "try-living-draft",
    group: "Try something",
    title: "Talk to The Living Draft",
    text: "The life journal from HackUMass XIV, running in your browser with a sample notebook.",
    href: "/HackUMass-Living-draft/",
    external: true,
    tag: "Live demo",
    keywords: "hackumass journal memories demo",
  },
  {
    id: "try-forecast",
    group: "Try something",
    title: "Every 2026 Senate race, and how we did",
    text: "Our chances for all 35 races next to who actually won.",
    href: "/projects/senate-forecast-2026/#races",
    tag: "Charts",
    keywords: "election forecast senate map results polls",
  },
  {
    id: "try-bench",
    group: "Try something",
    title: "The dispenser test bench",
    text: "2,067 simulated trials comparing the eight designs on jams, misses and damage.",
    href: "/work/prodose/simulation/bench/",
    tag: "Charts",
    keywords: "prodose trials results comparison",
  },
];

const projects: IndexItem[] = PROJECTS.map((p) => ({
  id: `project-${p.slug}`,
  group: "Projects",
  title: p.name,
  text: p.summary,
  href: `/projects/${p.slug}/`,
  tag: p.demo ? "Write-up + demo" : "Write-up",
  keywords: `${p.context} ${p.stack.join(" ")}`,
  when: p.when,
  lane: "build",
  short: SHORT_PROJECT[p.slug] ?? p.name,
}));

const roles: IndexItem[] = [...ROLES]
  .sort((a, b) => b.order - a.order)
  .map((r) => ({
    id: `work-${r.slug}`,
    group: "Experience",
    title: `${r.org}`,
    text: `${r.title}, ${r.start} to ${r.end}. ${r.summary}`,
    href: `/work/${r.slug}/`,
    tag: r.links?.some((l) => l.kind === "demo") ? "Role + lab" : "Role",
    keywords: `${r.title} ${r.place} ${r.stack.join(" ")}`,
    when: { from: ym(r.start) ?? "2021-01", to: ym(r.end), ongoing: r.end === "Present" },
    lane: "work",
    short: SHORT_ROLE[r.slug] ?? r.org,
  }));

const lab: IndexItem[] = LAB_PAGES.map((p) => ({
  id: `lab-${p.slug}`,
  group: "ProDose design lab",
  title: p.title,
  text: p.description,
  href: p.route,
  tag: p.app ? "Interactive" : "Lab page",
  keywords: `prodose ${p.label}`,
}));

const ventures: IndexItem[] = VENTURES.map((v) => {
  const internal = v.internal?.[0]?.href;
  return {
    id: `venture-${v.slug}`,
    group: "Ventures",
    title: v.name,
    text: `${v.stage}. ${v.line}`,
    href: internal ?? v.href ?? "/#ventures",
    external: !internal && Boolean(v.href),
    tag: v.stage,
    keywords: `kinnovation ${v.award ?? ""} ${v.body}`,
  };
});

const pitchWins: IndexItem[] = PITCHES.map((p) => ({
  id: `award-${p.id}`,
  group: "Awards",
  title: `${p.venture}: ${p.competition ?? "Award"}`,
  text: `${p.amount}${p.placing ? `, ${p.placing.toLowerCase()}` : ""}. ${p.center}, ${p.institution}, ${p.dateLabel}.`,
  href: "/#awards",
  tag: p.amount,
  keywords: `pitch prize competition ${p.school}`,
  when: { from: p.date.slice(0, 7) },
  lane: "win",
  short: `${p.venture} ${p.amount}`,
}));

const honors: IndexItem[] = HONORS.map((h) => ({
  id: `honor-${h.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  group: "Awards",
  title: h.name,
  text: `${h.by}, ${h.year}. ${h.body}`,
  href: "/#recognition",
  tag: h.year,
  keywords: "recognition honor",
  when: { from: h.date },
  lane: "win",
  short: h.name
    .replace("Winning Team, Senate Forecast Challenge", "Forecast win")
    .replace("Entrepreneurs Accelerator Program", "Accelerator")
    .replace("The Action Taker Award", "Action Taker"),
}));

const education: IndexItem[] = DEGREES.map((d) => ({
  id: `edu-${d.school.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  group: "Education",
  title: d.school,
  text: `${d.credential} ${d.field}, ${d.start} to ${d.end}.${d.grade ? ` ${d.grade}.` : ""}`,
  href: "/#education",
  tag: d.credential,
  keywords: d.coursework.join(" "),
  when: { from: ym(d.start) ?? "2021-01", to: ym(d.end) },
  lane: "study",
  short: SHORT_SCHOOL[d.school] ?? d.school,
}));

const sections: IndexItem[] = [
  ["start", "Start here", "The short version, and the best things to open."],
  ["thesis", "About me", "Why I came to data from psychology."],
  ["pipeline", "How I work", "Behavior, data, model, decision."],
  ["work", "Experience", "Every job, newest first."],
  ["projects", "Projects", "Six projects with public code."],
  ["skills", "Skills", "Languages, libraries and methods."],
  ["methods", "Methods, live", "A Monte Carlo re-run, a regression and an A/B test, running in your browser."],
  ["code", "Code you can read", "The repositories behind the work on this site."],
  ["ventures", "Ventures", `${KINNOVATION.name}, with ${KINNOVATION.cofounder.name}.`],
  ["awards", "Pitch wins", "Six pitch prizes, with photos of the checks."],
  ["recognition", "Recognition", "Awards and programs outside the pitch wins."],
  ["education", "Education", "UMass Amherst, UT Austin and Virginia Tech."],
  ["contact", "Contact", "Email, LinkedIn and what I'm looking for."],
].map(([id, title, text]) => ({
  id: `section-${id}`,
  group: "On the home page" as const,
  title,
  text,
  href: `/#${id}`,
  tag: "Section",
}));

const elsewhere: IndexItem[] = [
  { id: "linkedin", group: "Elsewhere", title: "LinkedIn", text: PERSON.linkedin.replace("https://www.", ""), href: PERSON.linkedin, external: true, tag: "Profile" },
  { id: "github", group: "Elsewhere", title: "GitHub", text: PERSON.github.replace("https://", ""), href: PERSON.github, external: true, tag: "Code" },
  { id: "kinnovation", group: "Elsewhere", title: KINNOVATION.name, text: KINNOVATION.site.replace("https://", ""), href: KINNOVATION.site, external: true, tag: "Studio" },
  { id: "kinjal", group: "Elsewhere", title: KINNOVATION.cofounder.name, text: "My co-founder's site.", href: KINNOVATION.cofounder.href, external: true, tag: "Site" },
];

export const SITE_INDEX: IndexItem[] = [
  ...start,
  ...tryThings,
  ...projects,
  ...roles,
  ...lab,
  ...ventures,
  ...pitchWins,
  ...honors,
  ...education,
  ...sections,
  ...elsewhere,
];

/* --------------------------------------------------------------------------
   Search
   -------------------------------------------------------------------------- */

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9$%.,\s]/g, " ");

/**
 * Every word of the query has to appear somewhere in the entry. Matches in the
 * title count most, then the tag and group, then the description and keywords.
 */
export function searchIndex(query: string, items: IndexItem[] = SITE_INDEX): IndexItem[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return items;

  const scored: { item: IndexItem; score: number; order: number }[] = [];
  items.forEach((item, order) => {
    const title = norm(item.title);
    const meta = norm(`${item.tag ?? ""} ${item.group}`);
    const body = norm(`${item.text} ${item.keywords ?? ""}`);
    let score = 0;
    for (const w of words) {
      if (title.startsWith(w)) score += 12;
      else if (new RegExp(`\\b${w.replace(/[.$]/g, "\\$&")}`).test(title)) score += 8;
      else if (title.includes(w)) score += 5;
      else if (meta.includes(w)) score += 3;
      else if (body.includes(w)) score += 1;
      else return;
    }
    scored.push({ item, score, order });
  });
  return scored.sort((a, b) => b.score - a.score || a.order - b.order).map((s) => s.item);
}

/** Entries that belong on the timeline, earliest first. */
export const TIMELINE_ITEMS = SITE_INDEX.filter((i) => i.when && i.lane).sort((a, b) =>
  (a.when?.from ?? "").localeCompare(b.when?.from ?? ""),
);

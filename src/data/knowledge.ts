/**
 * Offline knowledge base.
 *
 * No model, no network. Questions are scored against each entry's keywords and
 * the best match above a threshold is returned verbatim, which means the
 * offline assistant can only ever say things written here by hand.
 *
 * This is the floor, not the fallback of last resort. It runs when the Worker
 * is not configured, unreachable, rate-limited, or slow, and on a site whose
 * whole point is that it works, an assistant that degrades to *worse but still
 * correct* answers beats one that degrades to a spinner.
 *
 * To teach it something: add an entry. To change what it says: edit `answer`.
 */

export interface Entry {
  id: string;
  /** Terms that pull a question toward this entry. Lowercase, singular. */
  keywords: string[];
  /** Shown as a suggested prompt when `suggest` is true. */
  question: string;
  suggest?: boolean;
  /** Each string renders as its own paragraph. */
  answer: string[];
}

export const ENTRIES: Entry[] = [
  {
    id: "who",
    question: "Who is Rishav?",
    suggest: true,
    keywords: [
      "who", "about", "summary", "bio", "intro", "introduce", "rishav",
      "chakravarty", "background", "yourself", "himself",
    ],
    answer: [
      "Rishav Chakravarty is a master's student in Data Analytics & Computational Social Science at UMass Amherst, graduating in Fall 2027. He is based in Amherst, Massachusetts, and works on data analytics, business and product analytics, and applied data science.",
      "His background combines data analytics, psychology, computer science and business. He has consulting experience in analytics and digital strategy, worked with behavioral data at Intercare Therapy, and is product manager for ProDose, a smart medication dispenser in development. He is also co-founder of Kinnovation Group, a venture studio.",
    ],
  },
  {
    id: "why-hire",
    question: "Why should we hire him?",
    suggest: true,
    keywords: [
      "why", "hire", "hiring", "recruit", "strength", "fit", "unique",
      "different", "stand", "value", "candidate", "best", "good", "suited",
    ],
    answer: [
      "A few things stand out. He has formal quantitative training from UT Austin and the UMass DACSS program, and consulting experience analyzing customer and operational data, building KPI dashboards and supporting digital strategy at Steve Fisher Consulting and Simple Coaching.",
      "He also has a behavioral background: a psychology degree with a computer science minor, and behavioral data work at Intercare Therapy under HIPAA. He works in Python, SQL, R and Power BI.",
      "His projects are public, so you can check them. The site links seven of his repositories, including a 2026 Senate forecast that called 33 of 35 races right and won his UMass forecasting group's challenge, The Living Draft from HackUMass XIV, and an NLP analysis of 10,360 Reddit posts and comments with raw data included so you can re-run it.",
    ],
  },
  {
    id: "education",
    question: "What did he study?",
    suggest: true,
    keywords: [
      "education", "degree", "school", "university", "college", "study",
      "studied", "master", "bachelor", "umass", "amherst", "dacss", "virginia",
      "tech", "texas", "austin", "psychology", "coursework", "graduate",
    ],
    answer: [
      "Three, in order. B.S. in Psychology with a Minor in Computer Science from Virginia Tech (August 2021 to May 2024). Postgraduate Diploma in Data Science & Business Analytics from UT Austin (January to September 2024). M.S. in Data Analytics & Computational Social Science from UMass Amherst (September 2025 to December 2027, expected), where he has a 4.0 GPA so far.",
      "The DACSS program combines data analytics with social science methods, including network analysis, experimental design and causal inference.",
    ],
  },
  {
    id: "experience",
    question: "Where has he worked?",
    suggest: true,
    keywords: [
      "experience", "work", "worked", "job", "role", "career", "employer",
      "history", "where", "position", "company",
    ],
    answer: [
      "Currently: Product Manager for ProDose, a smart medication dispenser in development, with a UMass Amherst senior capstone team (since September 2026). Before that: Data Analytics & Strategy Consultant at Steve Fisher Consulting (May 2025 to April 2026) and Digital Strategy & Analytics Consultant at Simple Coaching Inc. (May to August 2025).",
      "Earlier: Behavioral Health Technician at Intercare Therapy, featured speaker for Google Developer Student Clubs, Dietrick Student Manager at Virginia Tech Dining Services (August 2021 to April 2024), and a data analytics internship at Zad Holding Company in Doha, Qatar (March to August 2021), which included a client analytics project for Ooredoo Qatar.",
      "Ask about any one of them by name and I will go deeper.",
    ],
  },
  {
    id: "projects",
    question: "What has he built?",
    suggest: true,
    keywords: [
      "project", "built", "build", "portfolio", "made", "github", "code",
      "sample", "work sample",
    ],
    answer: [
      "The newest is The Living Draft, which he built with Kinjal Pandey at HackUMass XIV in November 2026: a private, voice-first journal for your whole life that keeps your words, estimates when each memory happened without inventing a date, and files it in the right chapter. There's a live demo on his site that runs entirely in the browser.",
      "Before that came a forecast of the 2026 U.S. Senate races, built with three teammates for UMass's election forecasting group and published on Dr. Brian Adler's Substack. It gave Democrats a 79.5% chance of controlling the Senate, they won it, it picked the winner in 33 of 35 races, and it won the group's challenge.",
      "The one to start with for data analysis is his Reddit analysis. He collected 10,360 posts and comments from mental health subreddits, scored them with three sentiment methods, and compared logistic regression, a linear SVM and a random forest. Apart from mental health itself, the biggest topics were news and politics and social media, and money and housing came up too.",
      "He also built an interactive scroll story with D3 and Three.js on how the Billboard Hot 100 changed between 2000 and 2023, using chart data joined to Spotify audio features.",
      "Two more are public too: a set of scrapers that combines campus safety alerts from ten universities into one dataset (519 documents, with the source recorded for every row), and a misere Nim agent that uses minimax with alpha-beta pruning and stays inside a one-second move limit.",
    ],
  },
  {
    id: "ml",
    question: "What's his machine learning experience?",
    suggest: true,
    keywords: [
      "machine", "learning", "ml", "model", "modelling", "modeling", "ai",
      "tensorflow", "deep", "neural", "predictive", "algorithm",
    ],
    answer: [
      "Supervised and unsupervised, applied rather than research-track. The clearest example is public: TF-IDF features into logistic regression, a linear SVM and a random forest over 10,360 Reddit records, with three separate sentiment methods underneath. Logistic regression and the random forest tied at 91.25 percent accuracy and 0.871 F1. Every figure is in the repository.",
      "Beyond that: ERGMs for network data, ANOVA against designed experiments, clustering on financial time series, and classical adversarial search in the Nim agent. He tends to run more than one method and report where they disagree.",
    ],
  },
  {
    id: "kinnovation",
    question: "What is Kinnovation Group?",
    suggest: true,
    keywords: [
      "kinnovation", "studio", "venture", "startup", "founder", "cofounder",
      "co-founder", "entrepreneur", "company", "kinjal", "pandey",
    ],
    answer: [
      "Kinnovation Group is a venture studio Rishav co-founded with Kinjal Pandey. It's what the two of them work on outside jobs and classes.",
      "Seven ventures, none of them a launched product. Karnah (an in-kind donation platform in development), CalendAI (a scheduling app in development), AsmiTrace (research on using machine learning to match neurodivergent kids with therapies that worked for similar cases), ProDose (a smart medication dispenser in development), NutriNavigator (a nutrition app prototype in Flutter), Trendify AI (a concept) and Witness (a concept). Four of them have won pitch prizes.",
      "None has disclosed revenue or users, and none is fundraising.",
    ],
  },
  {
    id: "pitches",
    question: "What has he won?",
    suggest: true,
    keywords: [
      "award", "won", "win", "honor", "honour", "prize", "prizes", "recognition",
      "grant", "competition", "pitch", "pitches", "upitch", "minute", "money",
      "cash", "funding", "total", "berthiaume", "apex",
    ],
    answer: [
      "Six pitch prizes, $5,050 in total, all won with Kinjal Pandey. Three of them came in Fall 2026 for ProDose, $3,500 in all.",
      "For ProDose: $1,500 and second place at the Food Innovation Challenge (Advanced) and $1,500 and second place at the Tech Challenge, both in November 2026, and $500 and third place out of 30 at Minute Pitch in October 2026. All three are run by the Berthiaume Center for Entrepreneurship at UMass Amherst, and the site has photos of the checks.",
      "Earlier: $750 and second place for Karnah at UPitch Spring 2026, run by the UMass Amherst Entrepreneurship Club. A $300 Future Founder Startup Award for Trendify AI at Minute Pitch in October 2025. And a $500 KickStart VT seed grant for CalendAI from the Apex Center for Entrepreneurs at Virginia Tech.",
      "Outside pitching: his team won Dr. Brian Adler's 2026 Senate Forecast Challenge at UMass, he holds The Action Taker Award from LISC Massachusetts and the IXL Center for the digital upgrades he led during their Digital Growth Accelerator, and he was selected for the Franklin County CDC Entrepreneurs Accelerator in 2026.",
    ],
  },
  {
    id: "stack",
    question: "What's his technical stack?",
    suggest: true,
    keywords: [
      "stack", "skill", "tool", "technology", "language", "python", "sql", "r",
      "javascript", "docker", "react", "power", "bi", "know", "proficient",
      "framework",
    ],
    answer: [
      "Analytics: data analysis, business analytics, product analytics, customer analytics and A/B testing. Statistics and modeling: statistical analysis, predictive modeling, causal inference, NLP, regression, clustering and time series.",
      "Languages and BI: Python, SQL, R and Power BI, plus JavaScript, TypeScript and Java. Libraries: pandas, NumPy, statsmodels, scikit-learn, Transformers, NLTK, Matplotlib, Plotly Dash and D3.js. Apps and data: React, Node.js, SQLite, MongoDB and Git. Each skill on the site links to the project, job or course where he used it.",
    ],
  },
  {
    id: "psychology",
    question: "Why does the psychology background matter?",
    suggest: true,
    keywords: [
      "psychology", "psych", "behavior", "behaviour", "behavioral", "behavioural",
      "aba", "intercare", "therapy", "clinical", "autism", "neurodivergent",
      "matter", "relevant",
    ],
    answer: [
      "It gives him experience collecting and interpreting behavioral data. At Intercare Therapy he collected and analyzed behavioral data during Applied Behavior Analysis sessions and used client progress to inform session-level adjustments under clinical supervision and HIPAA.",
      "He brings that attention to how data is collected, and what it can and cannot show, to his analytics work.",
    ],
  },
  {
    id: "contact",
    question: "How do I get in touch?",
    suggest: true,
    keywords: [
      "contact", "email", "reach", "hire", "available", "availability",
      "linkedin", "github", "resume", "cv", "opportunity", "internship",
      "looking", "connect", "message", "touch",
    ],
    answer: [
      "Email rishavchakravarty18@gmail.com. He is on LinkedIn at linkedin.com/in/rishav-dsc and GitHub at github.com/rishav-dev, and his resume is on the Resume page of this site, with PDF and Word downloads.",
      "He is currently interested in internships and co-ops during his master's program, as well as future full-time opportunities in data analytics, business analytics, product analytics, applied data science, research, BI and analytics consulting. He graduates in December 2027.",
    ],
  },
  {
    id: "location",
    question: "Where is he based?",
    keywords: ["location", "based", "live", "city", "state", "relocate", "remote", "amherst"],
    answer: [
      "Amherst, Massachusetts, where he is doing the DACSS master's at UMass. He has previously worked in San Diego, Boston, Blacksburg, for a firm in Menifee, California, and in Doha, Qatar.",
    ],
  },
  {
    id: "consulting",
    question: "What did he do at Steve Fisher Consulting?",
    keywords: ["steve", "fisher", "consulting", "legal", "law", "menifee"],
    answer: [
      "He was Data Analytics & Strategy Consultant there from May 2025 to April 2026. It's a construction litigation consulting firm, and he analyzed inquiry, engagement, retention and conversion data to find where prospective clients were dropping out of the intake process.",
      "He built KPI dashboards for client acquisition and operations and predictive models that flag matters likely to need attention early. He also rebuilt the firm's website and automated the intake, scheduling and reporting work that used to be done by hand. After that, new client inquiries rose 37% and the firm's administrative workload fell 43%.",
    ],
  },
  {
    id: "prodose",
    question: "What is ProDose?",
    keywords: ["prodose", "dispenser", "medication", "pill", "capstone", "simulation", "simulator", "product", "manager"],
    answer: [
      "ProDose is a smart medication dispensing system in development, designed to automate scheduled dispensing of tablets and capsules. Rishav is the product manager, working with a five-person UMass Amherst Mechanical & Industrial Engineering senior capstone team on CAD, 3D-printed prototypes, testing and design refinement.",
      "Before anything was built, he wrote a physics simulator for eight dispensing designs and ran 2,067 simulated dispense trials, counting jams, double drops, missed pills and damaged pills, to decide what to prototype. The whole design lab is on this site: the simulator, a test bench, a sensing lab, a design comparison and a research page.",
      "ProDose won $3,500 across three UMass competitions in Fall 2026: second place at the Food Innovation Challenge, second place at the Tech Challenge and third place at Minute Pitch.",
    ],
  },
  {
    id: "zad",
    question: "What did he do at Zad Holding?",
    keywords: ["zad", "holding", "ooredoo", "qatar", "doha", "intern", "internship", "telecom", "data", "plan"],
    answer: [
      "He was a Data Analytics Intern at Zad Holding Company in Doha, Qatar, from March to August 2021. He built datasets, database structures and Power BI reporting workflows to support operational analysis, automated parts of the reporting process, and used statistical and cost-benefit analysis to compare business scenarios.",
      "As part of the internship he completed a client analytics project for Ooredoo Qatar, using customer usage data, statistical inference and Power BI to develop a mobile data-plan recommendation.",
    ],
  },
  {
    id: "senate-forecast",
    question: "What is the Senate forecast?",
    keywords: ["senate", "forecast", "forecasting", "election", "midterm", "polls", "polling", "adler", "substack", "probability", "democrats", "republicans", "simulation", "monte", "carlo"],
    answer: [
      "It is a forecast of all 35 U.S. Senate races on the 2026 ballot, built by Rishav with teammates Isaiah Wood, Jake Wilkinson and Xiaowen Guo for Dr. Brian Adler's election forecasting group at UMass Amherst. Dr. Adler published it on his Substack, The YIMBY Manifesto.",
      "Its final run on October 30, 2026 gave Democrats a 79.5% chance of controlling the Senate, with 53 Democratic seats the most likely outcome and 80% of simulations between 49 and 56. It runs 50,000 simulations on 576 polls from 28 states, blends them with a fundamentals estimate for each state, and is tested on 322 statewide races from 2020 and 2022.",
      "Democrats won the Senate, and on November 5 Dr. Adler announced that Team 3's model came the closest of the four in the group, so the team won the challenge. After Alaska was called on November 17, it had the right winner in 33 of the 35 races. The two misses were South Carolina and Mississippi, both Democratic upsets. The full results are on the project page.",
    ],
  },
  {
    id: "living-draft",
    question: "What is The Living Draft?",
    keywords: ["living", "draft", "hackumass", "hackathon", "journal", "memory", "memories", "diary", "voice", "notebook", "demo", "app"],
    answer: [
      "The Living Draft is a private, voice-first journal for your whole life that Rishav built with Kinjal Pandey at HackUMass XIV in November 2026. You say or type a memory from any age, in any order. It keeps your exact words, writes a readable version, estimates roughly when it happened without inventing a date, notices who was there, and files it in the right chapter of your life.",
      "If you tell a memory again, both tellings are kept and the changes are labeled. A rule-based TypeScript engine reads every memory instantly, and an optional writing helper adds a language model, either Qwen3 4B on your own computer or a hosted model with your own key.",
      "There's a live demo on his site that runs entirely in the browser, with a made-up sample notebook to explore. The code is public on GitHub.",
    ],
  },
  {
    id: "site",
    question: "Where should I start on this site?",
    suggest: true,
    keywords: [
      "start", "site", "website", "page", "navigate", "find", "search", "where",
      "look", "first", "menu", "everything", "map", "timeline", "demo", "try",
    ],
    answer: [
      "The Start here section near the top of the home page has the short version, four short write-ups, the things you can try, and a timeline of everything he's done that you can click through.",
      "You can also press / on any page, or use Search (Menu on a phone), to search everything on the site: projects, jobs, awards, the ProDose design lab and each section of the home page.",
      "If you only have time for one thing, read the Senate forecast write-up or try the ProDose simulator.",
    ],
  },
];

/* ==========================================================================
   Matching
   ========================================================================== */

const SYNONYMS: Record<string, string[]> = {
  ml: ["machine", "learning"],
  ai: ["artificial", "intelligence"],
  cv: ["computer", "vision"],
  uni: ["university", "school"],
  grad: ["graduate", "master"],
  psych: ["psychology", "behavioral", "behavioural"],
  vt: ["virginia", "tech"],
  umass: ["massachusetts", "amherst"],
  job: ["work", "role", "experience"],
  jobs: ["work", "role", "experience"],
};

export interface Match {
  entry: Entry;
  score: number;
}

/**
 * Best entry for a query, or null when nothing clears the bar.
 *
 * The threshold matters more than the scoring. Returning a weak match reads as
 * the assistant misunderstanding the question, which is worse than it saying
 * plainly that the answer is not in its notes.
 */
export function retrieve(query: string): Match | null {
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const terms = new Set(words);
  for (const w of words) {
    for (const s of SYNONYMS[w] ?? []) terms.add(s);
    if (w.endsWith("s") && w.length > 3) terms.add(w.slice(0, -1));
  }

  let best: Match | null = null;

  for (const entry of ENTRIES) {
    let score = 0;
    for (const t of terms) {
      if (entry.keywords.includes(t)) score += 3;
      else if (entry.keywords.some((k) => k.startsWith(t) && t.length > 3)) score += 1;
      if (entry.question.toLowerCase().includes(t) && t.length > 3) score += 1;
    }
    if (!best || score > best.score) best = { entry, score };
  }

  return best && best.score >= 3 ? best : null;
}

export const SUGGESTIONS = ENTRIES.filter((e) => e.suggest);

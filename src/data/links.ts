/**
 * Where every chip on the site goes.
 *
 * A skill or tool chip links to the place it was actually used: a project, a
 * job, a live demo or the course where I learned it. On the page that already
 * is that evidence, it links to the tool's own site instead. Coursework links
 * to the course listing at each school, scrolled to the course where the
 * browser supports it.
 */

/** A text fragment: browsers that support it scroll to and highlight the words. */
const at = (text: string) =>
  `#:~:text=${encodeURIComponent(text).replace(/-/g, "%2D")}`;

const DACSS_CORE = "https://www.umass.edu/public-policy/dacss-academics-and-advising/dacss-core-courses";
const DACSS_TECH = "https://www.umass.edu/public-policy/dacss-academics-and-advising/dacss-technical-courses";
export const DACSS_HOME = "https://www.umass.edu/social-sciences/academics/dacss";
const UT_PROGRAM = "https://onlineexeced.mccombs.utexas.edu/online-data-science-business-analytics-course";
const VT_CS = "https://catalog.vt.edu/course-descriptions/cs/";
const VT_STAT = "https://catalog.vt.edu/course-descriptions/stat/";
const VT_MATH = "https://catalog.vt.edu/course-descriptions/math/";

export interface Course {
  href: string;
  /** The catalog number, where the school publishes one for this course. */
  code?: string;
}

export const COURSES: Record<string, Course> = {
  /* UMass Amherst, DACSS. Courses without their own listing go to the program. */
  "Machine Learning for Social Scientists": {
    href: DACSS_CORE + at("DACSS 756 Machine Learning for Social Scientists"),
    code: "DACSS 756",
  },
  "Causal Inference": { href: DACSS_TECH + at("DACSS 790C Causal Inference"), code: "DACSS 790C" },
  "Text as Data": { href: DACSS_TECH + at("DACSS 758 Text as Data"), code: "DACSS 758" },
  "Network Inference": { href: DACSS_TECH + at("DACSS 790N Network Inference"), code: "DACSS 790N" },
  "Quantitative Analysis": {
    href: DACSS_CORE + at("DACSS 603: Introduction to Quantitative Analysis"),
    code: "DACSS 603",
  },
  "Data Science Fundamentals": { href: DACSS_CORE + at("DACSS 601: Data Science Fundamentals"), code: "DACSS 601" },
  "Research Design": { href: DACSS_CORE + at("DACSS 602: Research Design"), code: "DACSS 602" },
  "Social Media Analysis": { href: DACSS_HOME },

  /* UT Austin. The program publishes one curriculum page, not course pages. */
  "Applied Statistics": { href: UT_PROGRAM },
  "Exploratory Data Analysis": { href: UT_PROGRAM },
  "Data Visualization": { href: UT_PROGRAM },
  "Regression & Predictive Modeling": { href: UT_PROGRAM },
  "Machine Learning": { href: UT_PROGRAM },
  "Time Series Forecasting": { href: UT_PROGRAM },
  "SQL & Database Management": { href: UT_PROGRAM },
  "Python for Data Science": { href: UT_PROGRAM },
  "Model Tuning & Validation": { href: UT_PROGRAM },

  /* Virginia Tech, from the university catalog. */
  "Software Design": { href: VT_CS + at("Introduction to Software Design") },
  "Data Structures & Algorithms": { href: VT_CS + at("Data Structures and Algorithms") },
  "Human-Computer Interaction": { href: VT_CS + at("Introduction to Human-Computer Interaction") },
  "Computer Organization": { href: VT_CS + at("Introduction to Computer Organization") },
  "Computational Thinking": { href: VT_CS + at("Introduction to Computational Thinking") },
  "Problem Solving in Computer Science": { href: VT_CS + at("Introduction to Problem Solving in Computer Science") },
  "Statistics for Social Science": { href: VT_STAT + at("Statistics for Social Science") },
  "Discrete Mathematics": { href: VT_MATH + at("Introduction to Discrete Mathematics") },
  "Calculus": { href: VT_MATH + at("Calculus of a Single Variable") },
};

/** Where a skill was used. Pages on this site first. */
const USED: Record<string, string> = {
  /* Analytics */
  "Data analysis": "/projects/reddit-mental-health/",
  "Business analytics": "/work/zad-holding/",
  "Product analytics": "/work/prodose/",
  "Customer analytics": "/work/simple-coaching/",
  "Customer journey analysis": "/work/simple-coaching/",
  "A/B testing": "/#me-ab",
  "KPI dashboards": "/work/steve-fisher/",
  "Web analytics": "/work/simple-coaching/",
  SEO: "/work/simple-coaching/",
  "Content strategy": "/work/simple-coaching/",

  /* Statistics and models */
  "Statistical analysis": "/work/zad-holding/",
  "Statistical inference": "/#me-regression",
  "Predictive modeling": "/work/steve-fisher/",
  "Causal inference": COURSES["Causal Inference"].href,
  NLP: "/projects/reddit-mental-health/",
  Regression: "/#me-regression",
  Clustering: "/projects/reddit-mental-health/",
  "Time series": "/projects/billboard-hot-100/",
  "Experimental design": "/#me-ab",
  "Monte Carlo simulation": "/#me-mc",
  "Machine learning": "/projects/reddit-mental-health/",
  Simulation: "/work/prodose/simulation/simulator/",
  Minimax: "/projects/nim-agent/",
  "Alpha-beta pruning": "/projects/nim-agent/",
  Memoization: "/projects/nim-agent/",

  /* Languages */
  Python: "https://github.com/rishav-dev?tab=repositories&language=python",
  SQL: "/work/zad-holding/",
  R: COURSES["Data Science Fundamentals"].href,
  "Power BI": "/work/zad-holding/",
  JavaScript: "/projects/billboard-hot-100/",
  TypeScript: "/projects/living-draft/",
  Java: VT_CS + at("Software Design and Data Structures"),
  Kotlin: "/projects/living-draft/",

  /* Libraries */
  pandas: "/projects/senate-forecast-2026/",
  Pandas: "/projects/senate-forecast-2026/",
  NumPy: "/projects/senate-forecast-2026/",
  SciPy: "/projects/senate-forecast-2026/",
  statsmodels: "/projects/senate-forecast-2026/",
  Matplotlib: "/projects/senate-forecast-2026/",
  "scikit-learn": "/projects/reddit-mental-health/",
  Transformers: "/projects/reddit-mental-health/",
  NLTK: "/projects/reddit-mental-health/",
  "NLTK VADER": "/projects/reddit-mental-health/",
  PRAW: "/projects/reddit-mental-health/",
  "Plotly Dash": "/projects/reddit-mental-health/",
  "D3.js": "/projects/billboard-hot-100/",
  "Three.js": "/projects/billboard-hot-100/",
  "three.js": "/projects/living-draft/",
  BeautifulSoup: "/projects/campus-safety-corpus/",
  "pdfminer.six": "/projects/campus-safety-corpus/",
  cloudscraper: "/projects/campus-safety-corpus/",
  requests: "/projects/campus-safety-corpus/",
  statnet: COURSES["Network Inference"].href,

  /* Web and engineering */
  React: "/projects/living-draft/",
  "Node.js": "/projects/living-draft/",
  Express: "/projects/living-draft/",
  Vite: "/projects/living-draft/",
  SQLite: "/projects/living-draft/",
  "llama.cpp": "/projects/living-draft/",
  "Transformers.js": "/projects/living-draft/",
  MongoDB: "https://kinnovationgroup.com/calendai",
  Git: "https://github.com/rishav-dev",

  /* Product and hardware */
  "Product management": "/work/prodose/",
  Prototyping: "/work/prodose/simulation/bench/",
  CAD: "/work/prodose/simulation/design/",
  "3D printing": "/work/prodose/",

  /* Behavioral work */
  ABA: "/work/intercare/",
  HIPAA: "/work/intercare/",
  "Behavioral data collection": "/work/intercare/",
  "Survey instruments": COURSES["Research Design"].href,

  /* People */
  "Public speaking": "/work/gdsc/",
  "Team leadership": "/work/dietrick/",
  Operations: "/work/dietrick/",
  Training: "/work/dietrick/",
};

/** The next place it shows up, for when the page you're on is the first one. */
const ALSO: Record<string, string> = {
  "Product management": "/work/prodose/simulation/design/",
  "3D printing": "https://www.umass.edu/social-sciences/news/2026minutepitch",
  "Predictive modeling": "/projects/senate-forecast-2026/",
  "KPI dashboards": "/projects/reddit-mental-health/",
  "Customer journey analysis": "/work/steve-fisher/",
  "Web analytics": "/#me-ab",
  "Content strategy": "/#recognition",
  "Behavioral data collection": "/#pipeline",
  "Team leadership": "/projects/senate-forecast-2026/",
  Operations: "/work/steve-fisher/",
  Training: "/work/gdsc/",
  SQL: "/projects/reddit-mental-health/",
  "Statistical analysis": "/#me-regression",
  "Business analytics": "/work/steve-fisher/",
  "Power BI": "/work/gdsc/",
};

/** The tool's own site, for when the page you're on is already the evidence. */
const DOCS: Record<string, string> = {
  Python: "https://www.python.org/",
  pandas: "https://pandas.pydata.org/",
  Pandas: "https://pandas.pydata.org/",
  NumPy: "https://numpy.org/",
  SciPy: "https://scipy.org/",
  statsmodels: "https://www.statsmodels.org/",
  Matplotlib: "https://matplotlib.org/",
  "scikit-learn": "https://scikit-learn.org/",
  Transformers: "https://huggingface.co/docs/transformers",
  "Transformers.js": "https://huggingface.co/docs/transformers.js",
  NLTK: "https://www.nltk.org/",
  "NLTK VADER": "https://www.nltk.org/howto/sentiment.html",
  PRAW: "https://praw.readthedocs.io/",
  "Plotly Dash": "https://dash.plotly.com/",
  "D3.js": "https://d3js.org/",
  "Three.js": "https://threejs.org/",
  "three.js": "https://threejs.org/",
  React: "https://react.dev/",
  Vite: "https://vite.dev/",
  TypeScript: "https://www.typescriptlang.org/",
  JavaScript: "https://developer.mozilla.org/docs/Web/JavaScript",
  "Node.js": "https://nodejs.org/",
  Express: "https://expressjs.com/",
  SQLite: "https://sqlite.org/",
  "llama.cpp": "https://github.com/ggml-org/llama.cpp",
  Kotlin: "https://kotlinlang.org/",
  BeautifulSoup: "https://www.crummy.com/software/BeautifulSoup/",
  "pdfminer.six": "https://pdfminersix.readthedocs.io/",
  cloudscraper: "https://github.com/VeNoMouS/cloudscraper",
  requests: "https://requests.readthedocs.io/",
  "Power BI": "https://www.microsoft.com/power-platform/products/power-bi",
  R: "https://www.r-project.org/",
  statnet: "https://statnet.org/",
  Git: "https://git-scm.com/",
  MongoDB: "https://www.mongodb.com/",
  "Monte Carlo simulation": "/#me-mc",
  Regression: "/#me-regression",
  "A/B testing": "/#me-ab",
  SEO: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
  ABA: "https://www.bacb.com/about-behavior-analysis/",
  HIPAA: "https://www.hhs.gov/hipaa/index.html",
  "Public speaking": "https://developers.google.com/community/gdsc",
  Minimax: "https://en.wikipedia.org/wiki/Minimax",
  "Alpha-beta pruning": "https://en.wikipedia.org/wiki/Alpha%E2%80%93beta_pruning",
  Memoization: "https://en.wikipedia.org/wiki/Memoization",
};

export interface ChipLink {
  href: string;
  external: boolean;
}

const isExternal = (href: string) => /^https?:/.test(href);

/** Strip the hash and trailing slash, so /x/ and /x/#y count as the same page. */
const pageOf = (href: string) => href.split("#")[0].replace(/\/$/, "") || "/";

/**
 * Where a chip should go. `here` is the current page, so a chip never links
 * back to the page it sits on.
 */
export function chipLink(name: string, here?: string): ChipLink | null {
  /* A link to the page you're already on goes nowhere. Anchors to the live
     demos on the home page still count, since they scroll somewhere. */
  const elsewhere = (href?: string) =>
    href && !(here && !isExternal(href) && !href.includes("#") && pageOf(href) === pageOf(here)) ? href : undefined;
  const pick = elsewhere(USED[name]) ?? elsewhere(ALSO[name]) ?? DOCS[name];
  return pick ? { href: pick, external: isExternal(pick) } : null;
}

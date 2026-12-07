/**
 * Every fact on this site comes from this file.
 *
 * THE RULE: every number has a source a visitor can open, or it says where it
 * came from. Code you can read, datasets you can download, prize checks that
 * were photographed and ceremonies on video. The two consulting figures
 * (Steve Fisher) are the firm's own before-and-after numbers, the same ones on
 * my LinkedIn, and they're labeled that way.
 *
 * Voice: first person, plain, no em dashes. Write it the way he would say it out loud.
 */

/* ==========================================================================
   Identity
   ========================================================================== */

export const PERSON = {
  name: "Rishav Chakravarty",
  short: "Rishav",
  location: "Amherst, Massachusetts",
  email: "rishavchakravarty18@gmail.com",
  phone: "443-214-4881",
  linkedin: "https://www.linkedin.com/in/rishav-dsc",
  github: "https://github.com/rishav-dev",
  site: "https://www.rishavchakravarty.com",
} as const;

export const THESIS = {
  line: "I got into data to figure out why people do what they do.",
  body:
    "I started in psychology at Virginia Tech, with a computer science minor. In my last semester I " +
    "started a postgraduate diploma in data science and business analytics at UT Austin, and now I'm " +
    "doing an M.S. in Data Analytics and Computational Social Science at UMass Amherst. I've used that mix in ABA " +
    "therapy sessions, at two consulting jobs, on a Senate forecast and on a medication dispenser.",
} as const;

export const HERO = {
  /* Two lines. The second takes the gradient. */
  lines: ["Data analyst,", "trained in psychology."],
  kicker:
    "I'm an M.S. student in Data Analytics & Computational Social Science at UMass Amherst, graduating " +
    "in Fall 2027. I mostly work in Python, SQL, R and Power BI, on analytics, research and product work.",
  role: "Data Analytics · Business & Product Analytics · Applied Data Science",
} as const;

/* ==========================================================================
   The pipeline
   ========================================================================== */

export interface Stage {
  id: string;
  index: string;
  title: string;
  verb: string;
  body: string;
  hue: string;
  tools: string[];
}

export const PIPELINE: Stage[] = [
  {
    id: "behavior",
    index: "01",
    title: "Behavior",
    verb: "Observe",
    body:
      "My first data work was behavioral. I recorded prompts and responses during Applied Behavior " +
      "Analysis sessions under clinical supervision and HIPAA. It showed me that data depends on how and " +
      "where it was collected, which I check at the start of every project.",
    hue: "--indigo",
    tools: ["ABA", "Experimental design", "Survey instruments"],
  },
  {
    id: "data",
    index: "02",
    title: "Data",
    verb: "Build",
    body:
      "Most of the work happens here. I collected 10,360 Reddit posts and comments through the API, " +
      "joined Billboard chart history to Spotify audio features, and built the datasets and Power BI " +
      "reporting at an internship in Doha.",
    hue: "--cyan",
    tools: ["Python", "SQL", "PRAW", "Pandas", "Power BI"],
  },
  {
    id: "model",
    index: "03",
    title: "Model",
    verb: "Test",
    body:
      "I've used regression, clustering, classification, NLP and exponential random graph models. I " +
      "usually compare a few methods on the same problem and look at where they disagree, which helps " +
      "show how much to trust a result.",
    hue: "--indigo",
    tools: ["scikit-learn", "statsmodels", "R", "statnet", "Transformers"],
  },
  {
    id: "decision",
    index: "04",
    title: "Decision",
    verb: "Ship",
    body:
      "A result only matters if the person deciding can read it. I've built Power BI dashboards for a " +
      "consulting firm, a D3 scroll story about pop music and the simulator the ProDose team used to pick " +
      "a design.",
    hue: "--cyan",
    tools: ["Power BI", "D3.js", "Plotly Dash", "Three.js", "React"],
  },
];

/* ==========================================================================
   Work
   ========================================================================== */

export interface Role {
  slug: string;
  org: string;
  orgHref?: string;
  title: string;
  start: string;
  end: string;
  order: number;
  place: string;
  /** One line, on the index. */
  summary: string;
  /** The detail, in his voice. */
  detail: string[];
  /** What he actually did. */
  did: string[];
  /** What changed because of it, where there's a number for it. */
  impact?: { value: string; label: string }[];
  stack: string[];
  kind: "work" | "speaking";
  /** Extra links on the detail page. "demo" is an on-site page. */
  links?: { label: string; href: string; kind: "repo" | "site" | "data" | "demo" }[];
}

export const ROLES: Role[] = [
  {
    slug: "prodose",
    org: "ProDose",
    title: "Product Manager",
    start: "Sep 2026",
    end: "Present",
    order: 202609,
    place: "Amherst, MA",
    summary:
      "I'm the product manager for a smart medication dispenser that a five-person UMass engineering capstone team is building.",
    detail: [
      "ProDose is a dispenser that gives out scheduled tablets and capsules on its own, straight from the " +
        "original bottles. It's being built by a five-person senior capstone team in Mechanical & Industrial " +
        "Engineering at UMass Amherst, and I lead product development.",
      "Before anything got built, I wrote a physics simulator for eight dispensing designs and ran 2,067 " +
        "simulated dispense trials, counting jams, double drops, missed pills and damaged pills. We used " +
        "the results to decide which mechanism to prototype. The whole design lab is on " +
        "this site: the simulator, the test bench and the comparison.",
      "Day to day, I turn product requirements and test results into decisions about the mechanism, " +
        "sensing, CAD, 3D-printed prototypes, testing and how people will actually use it.",
      "ProDose won $3,500 across three UMass competitions in Fall 2026: second place at the Food Innovation " +
        "Challenge, second place at the Tech Challenge and third place at Minute Pitch.",
    ],
    did: [
      "Built a physics simulator to compare eight dispensing designs",
      "Ran 2,067 simulated trials counting jams, double drops, misses and damage",
      "Turn requirements and test results into hardware decisions",
      "$3,500 from three UMass competitions in Fall 2026",
    ],
    stack: ["Simulation", "Product management", "CAD", "3D printing", "Prototyping"],
    kind: "work",
    links: [
      { label: "Design lab", href: "/work/prodose/simulation/", kind: "demo" },
      { label: "Simulator", href: "/work/prodose/simulation/simulator/", kind: "demo" },
      { label: "Test bench", href: "/work/prodose/simulation/bench/", kind: "demo" },
      { label: "Sensing lab", href: "/work/prodose/simulation/sensing/", kind: "demo" },
      { label: "Bottle, chute and cleaning labs", href: "/work/prodose/simulation/labs/", kind: "demo" },
      { label: "Design decision", href: "/work/prodose/simulation/design/", kind: "demo" },
      { label: "Research", href: "/work/prodose/simulation/research/", kind: "demo" },
      { label: "Physics check", href: "/work/prodose/simulation/physics-check/", kind: "demo" },
    ],
  },
  {
    slug: "steve-fisher",
    org: "Steve Fisher Consulting",
    title: "Data Analytics & Strategy Consultant",
    start: "May 2025",
    end: "Apr 2026",
    order: 202505,
    place: "Menifee, CA",
    summary:
      "Analytics, a website rebuild and automation for a construction litigation consulting firm. New client inquiries rose 37% and admin work fell 43%.",
    detail: [
      "Steve Fisher Consulting is a construction litigation consulting firm. I went through its inquiry, " +
        "engagement, retention and conversion data to find where prospective clients were dropping out of " +
        "the intake process.",
      "I built KPI dashboards for client acquisition and operations, and predictive models that flag matters " +
        "likely to need attention, so they could be dealt with earlier.",
      "I also rebuilt the firm's website and automated the intake, scheduling and reporting work that used " +
        "to be done by hand. The numbers above are the firm's own before-and-after figures for those two changes.",
    ],
    did: [
      "Rebuilt the firm's website",
      "Automated intake, scheduling and reporting",
      "Found where prospective clients dropped out of intake",
      "Built KPI dashboards and predictive models that flag matters early",
    ],
    impact: [
      { value: "+37%", label: "new client inquiries after the website rebuild" },
      { value: "−43%", label: "administrative workload after automating intake, scheduling and reporting" },
    ],
    stack: ["Python", "SQL", "Power BI", "Statistical analysis", "Predictive modeling"],
    kind: "work",
  },
  {
    slug: "simple-coaching",
    org: "Simple Coaching Inc.",
    title: "Digital Strategy & Analytics Consultant",
    start: "May 2025",
    end: "Aug 2025",
    order: 202504.5,
    place: "Boston, MA (remote)",
    summary:
      "Analytics, website and customer experience work for a coaching and wellness business, which I kept doing after the LISC Digital Growth Accelerator ended.",
    detail: [
      "I first worked with Simple Coaching through the LISC Digital Growth Accelerator in spring 2025, where " +
        "I received the Action Taker Award. After the program ended I kept working with them directly on " +
        "digital strategy, analytics and the customer experience.",
      "I looked at customer journeys, website traffic, engagement and conversion data to find where people " +
        "were getting stuck on the service pages and in outreach, then used SEO and performance data to " +
        "decide which website changes and content to do first.",
      "I also helped plan how to position and roll out new wellness workshops and client programs.",
    ],
    did: [
      "Analyzed the customer journey, traffic and conversions",
      "Used SEO and performance data to set website and content priorities",
      "Helped position and roll out new workshops and client programs",
      "Action Taker Award from the LISC Digital Growth Accelerator",
    ],
    stack: ["SEO", "Web analytics", "Customer journey analysis", "Content strategy"],
    kind: "work",
  },
  {
    slug: "intercare",
    org: "Intercare Therapy",
    orgHref: "https://www.intercaretherapy.com/",
    title: "Behavioral Health Technician",
    start: "Jan 2025",
    end: "Jun 2025",
    order: 202501,
    place: "San Diego, CA",
    summary:
      "Ran Applied Behavior Analysis therapy sessions under clinical supervision and recorded behavioral data during them.",
    detail: [
      "I ran Applied Behavior Analysis sessions under clinical supervision, and collected and analyzed " +
        "behavioral data during them. That data showed how a client was progressing, and we used it to " +
        "adjust the sessions that came after.",
      "The sessions used reinforcement schedules, prompt fading, task analysis and other standard ABA " +
        "methods. I worked closely with caregivers and the clinical staff, and all of it was under HIPAA.",
    ],
    did: [
      "Recorded behavioral data and used it to adjust sessions",
      "Used reinforcement schedules, prompt fading and task analysis",
      "Worked with caregivers and clinical staff",
      "Handled client data under HIPAA",
    ],
    stack: ["ABA", "HIPAA", "Behavioral data collection"],
    kind: "work",
  },
  {
    slug: "gdsc",
    org: "Google Developer Student Clubs",
    orgHref: "https://developers.google.com/community/gdsc",
    title: "Featured Speaker, AI for Mental Health",
    start: "Aug 2023",
    end: "Nov 2023",
    order: 202308,
    place: "Blacksburg, VA",
    summary: "A talk for more than 150 people on using machine learning to personalize mental health care.",
    detail: [
      "I gave a talk at Google Developer Student Clubs to more than 150 people on how machine learning " +
        "could tailor mental health interventions to the person, and how behavioral science and machine " +
        "learning fit together in health technology.",
      "I made Power BI charts to walk the audience through the analytics side.",
    ],
    did: [
      "Covered how behavioral science and machine learning fit together in health tech",
      "Made Power BI charts to explain the analytics concepts",
    ],
    stack: ["Machine learning", "Power BI", "Public speaking"],
    kind: "speaking",
  },
  {
    slug: "dietrick",
    org: "Virginia Tech Dining Services",
    orgHref: "https://dining.vt.edu/",
    title: "Dietrick Student Manager",
    start: "Aug 2021",
    end: "Apr 2024",
    order: 202108,
    place: "Blacksburg, VA",
    summary: "Student manager at Dietrick, a high-volume dining hall at Virginia Tech, through most of my undergrad.",
    detail: [
      "I was a student manager at Dietrick, a high-volume dining hall at Virginia Tech, from my first " +
        "semester until a month before I graduated. I managed daily operations, trained and supervised " +
        "staff, and gave them feedback on their work.",
      "I was also responsible for keeping the hall up to customer-service and food-safety standards " +
        "during busy service.",
    ],
    did: [
      "Managed daily operations",
      "Trained and supervised staff and gave performance feedback",
      "Kept customer-service and food-safety standards",
    ],
    stack: ["Team leadership", "Operations", "Training"],
    kind: "work",
  },
  {
    slug: "zad-holding",
    org: "Zad Holding Company Q.P.S.C.",
    orgHref: "https://www.zadholding.com/",
    title: "Data Analytics Intern",
    start: "Mar 2021",
    end: "Aug 2021",
    order: 202103,
    place: "Doha, Qatar",
    summary: "A data analytics internship at a Qatari holding company, including a customer analytics project for Ooredoo Qatar.",
    detail: [
      "I built datasets, database structures and Power BI reports for operational analysis, and automated " +
        "parts of the reporting that people had been doing by hand.",
      "I used statistical and cost-benefit analysis to compare business scenarios and back up " +
        "recommendations.",
      "I also did a client project for Ooredoo Qatar, using customer usage data, statistical inference and " +
        "Power BI to recommend mobile data plans.",
    ],
    did: [
      "Built datasets, database structures and Power BI reports",
      "Compared business scenarios with statistical and cost-benefit analysis",
      "Automated parts of the reporting process",
      "Recommended mobile data plans for Ooredoo Qatar from customer usage data",
    ],
    stack: ["Power BI", "SQL", "Statistical analysis", "Statistical inference"],
    kind: "work",
  },
];

/* ==========================================================================
   Education
   ========================================================================== */

export interface Degree {
  school: string;
  href: string;
  credential: string;
  field: string;
  start: string;
  end: string;
  place: string;
  /** Only where it says something the line above it doesn't. */
  note?: string;
  coursework: string[];
  /** Only where it appears on the resume too. */
  grade?: string;
}

export const DEGREES: Degree[] = [
  {
    school: "University of Massachusetts Amherst",
    href: "https://www.umass.edu/social-sciences/academics/dacss",
    credential: "M.S.",
    field: "Data Analytics & Computational Social Science",
    start: "Sep 2025",
    end: "Dec 2027 (expected)",
    place: "Amherst, MA",
    grade: "4.0 GPA",
    note:
      "The program pairs statistics, machine learning and data visualization with social science research " +
      "methods.",
    coursework: [
      "Machine Learning for Social Scientists",
      "Causal Inference",
      "Text as Data",
      "Network Inference",
      "Quantitative Analysis",
      "Data Science Fundamentals",
      "Research Design",
      "Social Media Analysis",
    ],
  },
  {
    school: "The University of Texas at Austin",
    href: "https://www.mccombs.utexas.edu/",
    credential: "Postgraduate Diploma",
    field: "Data Science & Business Analytics",
    start: "Jan 2024",
    end: "Sep 2024",
    place: "Austin, TX",
    note: "An applied data science and business analytics program. I started it in my last semester at Virginia Tech and finished it that September.",
    coursework: [
      "Applied Statistics",
      "Exploratory Data Analysis",
      "Data Visualization",
      "Regression & Predictive Modeling",
      "Machine Learning",
      "Time Series Forecasting",
      "SQL & Database Management",
      "Python for Data Science",
      "Model Tuning & Validation",
    ],
  },
  {
    school: "Virginia Tech",
    href: "https://www.vt.edu/",
    credential: "B.S.",
    field: "Psychology, Minor in Computer Science",
    start: "Aug 2021",
    end: "May 2024",
    place: "Blacksburg, VA",
    coursework: [
      "Software Design",
      "Data Structures & Algorithms",
      "Human-Computer Interaction",
      "Computer Organization",
      "Computational Thinking",
      "Problem Solving in Computer Science",
      "Statistics for Social Science",
      "Discrete Mathematics",
      "Calculus",
    ],
  },
];

/* ==========================================================================
   Projects

   `repo` is what makes a project verifiable. Where there is no repo, the
   project is still listed, but it does not get a headline number, because
   there would be no way for anyone to check it.
   ========================================================================== */

export interface Project {
  slug: string;
  name: string;
  context: string;
  year: string;
  /** Only set where a public repository backs it. */
  result: { value: string; label: string } | null;
  summary: string;
  detail: string[];
  /** What it does, as short lines. */
  did?: string[];
  stack: string[];
  viz: "sentiment" | "series" | "corpus" | "tree" | "forecast" | "memories";
  /** Public repository. Its presence is what allows a headline number. */
  repo?: string;
  /** Public dataset the work is built on, where there is one. */
  source?: { label: string; href: string };
  table?: { caption: string; head: string[]; rows: (string | number)[][] };
  /** Figures shown as large numbers on the project page, instead of the single `result`. */
  metrics?: { value: string; label: string }[];
  /** Public write-ups and posts about the work. */
  links?: { label: string; href: string }[];
  /** A working version people can open and use. */
  demo?: { label: string; href: string };
  /** Year and month it ran, for the timeline. */
  when: { from: string; to?: string };
  /** The three-line summary at the top of the project page. */
  tldr: { problem: string; approach: string; result: string };
}

export const PROJECTS: Project[] = [
  {
    slug: "senate-forecast-2026",
    tldr: {
      problem: "Forecast all 35 U.S. Senate races on the 2026 ballot, and who would control the Senate.",
      approach: "Weighted 576 polls, built a starting guess from past results, blended the two and ran 50,000 linked simulations in Python.",
      result: "79.5% for Democratic control, and they won it. The winner in 33 of 35 races, and our team won the group’s challenge.",
    },
    name: "2026 U.S. Senate Forecast",
    when: { from: "2026-09", to: "2026-10" },
    context: "UMass Amherst, Election Forecasting Group",
    year: "2026",
    result: { value: "79.5%", label: "chance Democrats win the Senate. They did." },
    summary:
      "With three teammates, I forecast all 35 U.S. Senate races on the 2026 ballot for Dr. Brian Adler's election forecasting group at UMass. It picked the winner in 33 of 35 races, and our team won the group's challenge.",
    detail: [
      "Isaiah Wood, Jake Wilkinson, Xiaowen Guo and I built this for the election forecasting group Dr. Adler " +
        "started at UMass in Fall 2026. He published it on his Substack, The YIMBY Manifesto, as the first of " +
        "several Senate forecasts. I led the team and wrote the forecasting model in Python.",
    ],
    stack: ["Python", "pandas", "NumPy", "SciPy", "statsmodels", "Monte Carlo simulation"],
    viz: "forecast",
    repo: "https://github.com/rishav-dev/senate-forecast-2026",
    metrics: [
      { value: "79.5%", label: "chance Democrats control the Senate" },
      { value: "33 of 35", label: "races where we picked the winner" },
      { value: "53", label: "most likely Democratic seats (80% range: 49 to 56)" },
      { value: "576", label: "polls, from 28 states" },
    ],
    links: [
      { label: "Read the forecast on The YIMBY Manifesto", href: "https://yimbymanifesto.substack.com/p/the-first-of-several-us-senate-forecasts" },
      { label: "Dr. Adler's post on LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7522663003503255552/" },
    ],
  },
  {
    slug: "living-draft",
    tldr: {
      problem: "Journals expect you to start at the beginning, but memories don’t come back in order.",
      approach: "A rule-based TypeScript engine reads each memory for age, people and feelings, with an optional language model on top. Built with Kinjal Pandey.",
      result: "A working app with a live demo. On a small test set, the engine placed 17 of 17 memories at the right age.",
    },
    name: "The Living Draft",
    when: { from: "2026-11" },
    context: "HackUMass XIV",
    year: "2026",
    result: null,
    summary:
      "A private journal for your whole life that you can talk to. You say a memory from any age, in any order, and it keeps your words, works out roughly when it happened, notices who was there and files it in the right chapter. We built it at HackUMass XIV, and you can try it in your browser.",
    detail: [
      "I built The Living Draft with Kinjal Pandey at HackUMass XIV in November 2026, and I designed the " +
        "journal and the way you search your memories. The idea is a journal for your whole life that you " +
        "don't have to fill in from the beginning. You say or type a memory from any age, in any order, and " +
        "it finds where it belongs.",
      "It keeps your exact words and also writes a cleaned-up version you'd want to read later. It works out " +
        "roughly when something happened without making up a date, so \"I was eight or nine\" stays a range " +
        "and \"I don't know when\" stays an open question. It notices who was there and what they were to " +
        "you, and puts the memory in the right chapter of your life.",
      "If you tell the same memory again later, both tellings are kept side by side and the app shows what " +
        "changed: a new detail, something left out, or a part that now disagrees with the first telling. When " +
        "two tellings disagree it asks you how to keep them instead of deciding which one is true.",
      "Two layers read every memory. A rule-based engine written in TypeScript runs instantly on every save " +
        "and points to the exact words behind each guess. On top of that there's an optional writing helper, " +
        "either Qwen3 4B running on your own computer or a hosted model you connect with your own key. Ask, " +
        "Compare and Threads only answer from what you've recorded, and they cite the memories they used.",
    ],
    did: [
      "Talk or type a memory, then review everything before it's saved",
      "Age ranges instead of made-up dates, and open questions when it can't tell",
      "Every retelling kept, with the changes labeled",
      "People and places with their own pages, a 3D globe and a 3D map of threads between memories",
      "Ask and Compare answers that cite the memories they came from",
      "Music for each memory, read-aloud with an open voice model, and phone and watch apps",
    ],
    stack: ["TypeScript", "React", "Vite", "SQLite", "three.js", "Node.js", "Express", "llama.cpp", "Transformers.js", "Kotlin"],
    viz: "memories",
    repo: "https://github.com/rishav-dev/HackUMass-Living-draft",
    demo: { label: "Try the live demo", href: "/HackUMass-Living-draft/" },
    metrics: [
      { value: "48", label: "memories in the sample notebook, ages 4 to 23" },
      { value: "28", label: "feelings the writing helper can pick from" },
      { value: "17 of 17", label: "test memories placed at the right age" },
    ],
    table: {
      caption:
        "How the rule-based engine did on a small, made-up, hand-labeled test set (docs/evaluation.md in the repo). It's a sanity check, not a benchmark.",
      head: ["Check", "Result", "Rate"],
      rows: [
        ["Memories placed at the right age", "17 of 17", "100%"],
        ["\"Same memory\" suggestions that were right", "11 of 11", "100%"],
        ["Real repeats it found", "11 of 16", "69%"],
        ["Separate events kept apart", "14 of 14", "100%"],
        ["Changes between tellings labeled right", "15 of 16", "94%"],
      ],
    },
  },
  {
    slug: "reddit-mental-health",
    tldr: {
      problem: "What do people talk about in online mental health communities, and do sentiment tools agree on it?",
      approach: "Collected 10,360 posts and comments with the Reddit API, scored each three ways, trained three classifiers and ran BERTopic.",
      result: "The methods disagree sharply: 70%, 41% and 22% negative. The classifiers reached 91.25% accuracy, and the biggest other topics were politics and social media.",
    },
    name: "What People Say About Mental Health on Reddit",
    when: { from: "2026-01", to: "2026-05" },
    context: "UMass Amherst",
    year: "2026",
    result: { value: "10,360", label: "posts and comments analyzed" },
    summary:
      "I collected more than 10,000 posts and comments from mental health subreddits, then compared how three sentiment tools and three classifiers read them. The code and data are all in the repo.",
    detail: [
      "I built this to see what people actually talk about in online mental health communities. It's also " +
        "the easiest project to check: the repository has the collection script, the raw and scored data, " +
        "the model results and the dashboard.",
      "I used the Reddit API to collect 670 posts and 8,890 comments from r/Anxiety, r/depression and " +
        "r/mentalhealth, plus 800 timestamped posts from those three and r/offmychest for tracking change " +
        "over time. That's 10,360 items, and I scored every one with three sentiment methods: VADER, TextBlob and a " +
        "HuggingFace transformer. I used three because lexicon-based tools and fine-tuned models often " +
        "disagree on text this personal, and I wanted to see where.",
      "Then I trained three classifiers on TF-IDF features. Logistic regression and the random forest tied " +
        "at 91.25% accuracy (0.871 F1), and the linear SVM got 90.63% (0.868 F1). They're close enough that " +
        "the choice of model matters less than what the labels actually capture.",
      "The topic modeling surprised me most. Apart from two big clusters about mental health itself, the " +
        "largest topics in the comments were news and politics and social media, and money and housing came " +
        "up too.",
    ],
    stack: ["Python", "PRAW", "scikit-learn", "NLTK VADER", "Transformers", "Plotly Dash"],
    viz: "sentiment",
    repo: "https://github.com/rishav-dev/reddit-mental-health-analysis",
    table: {
      caption: "Classifier comparison, TF-IDF features. Figures are in ml_model_results.csv in the repo.",
      head: ["Model", "Accuracy", "Precision", "Recall", "F1"],
      rows: [
        ["Logistic Regression", "0.9125", "0.8327", "0.9125", "0.8708"],
        ["Random Forest", "0.9125", "0.8327", "0.9125", "0.8708"],
        ["Linear SVM", "0.9063", "0.8322", "0.9063", "0.8676"],
      ],
    },
  },
  {
    slug: "campus-safety-corpus",
    tldr: {
      problem: "Every university publishes its crime alerts differently, so there’s no dataset you can compare across campuses.",
      approach: "A scraper for each of ten schools, with retries, rate limits and a fallback to annual reports, recording the source of every row.",
      result: "519 documents in one dataset, every row traceable to the page it came from.",
    },
    name: "Campus Safety Alerts Dataset",
    when: { from: "2026-01", to: "2026-05" },
    context: "UMass Amherst, DACSS 758",
    year: "2026",
    result: { value: "519", label: "safety documents from 10 universities" },
    summary:
      "Every university publishes its crime alerts differently, so I wrote a scraper for each of ten schools and combined the results into one dataset you can compare across campuses.",
    detail: [
      "Every university publishes safety notices in its own way, so a single crawler doesn't work. I wrote " +
        "a separate scraper for each of ten schools: ASU, Ohio State, Penn State, UC Berkeley, UMass " +
        "Amherst, UNC Chapel Hill, UT Austin, UW Madison, University of Florida and University of " +
        "Washington.",
      "The dataset has 519 documents: 473 individual alert notices, 32 from alert feeds, 11 annual " +
        "security reports and 3 crime logs. 506 came from web pages and 13 from PDFs. Some campuses don't " +
        "keep a public archive of alerts, so for those the scraper falls back to the annual security " +
        "report, and a record_family column marks which kind each row is so they can be analyzed separately.",
      "It also had to be dependable. The scraper retries failed requests, waits between pages so it " +
        "doesn't overload university servers, and uses cloudscraper for sites that block ordinary " +
        "requests. Every row stores the source URL, the archive URL, a content hash and a timestamp, so " +
        "any number taken from the dataset can be traced back to the page it came from.",
    ],
    stack: ["Python", "BeautifulSoup", "pdfminer.six", "cloudscraper", "requests"],
    viz: "corpus",
    repo: "https://github.com/rishav-dev/campus-safety-alerts",
    table: {
      caption: "What the scraper collected, by record family. Counts are from university_incident_reports.csv.",
      head: ["Record family", "Documents"],
      rows: [
        ["Alert notices", "473"],
        ["Alert feeds", "32"],
        ["Annual security reports", "11"],
        ["Crime logs", "3"],
      ],
    },
  },
  {
    slug: "billboard-hot-100",
    tldr: {
      problem: "How did pop music change from 2000 to 2023?",
      approach: "Joined Billboard Hot 100 entries to Spotify audio features and built a guided scroll story in D3 and Three.js.",
      result: "An interactive story with yearly trends, a 3D view of the audio features and artist pages.",
    },
    name: "How Pop Music Changed, 2000 to 2023",
    when: { from: "2025-09", to: "2025-12" },
    context: "UMass Amherst, DACSS 690S",
    year: "Fall 2025",
    result: { value: "24", label: "years of Billboard charts" },
    summary:
      "An interactive scroll-through of how the Billboard Hot 100 changed over 24 years, built from chart data joined to Spotify audio features, using D3 and Three.js.",
    detail: [
      "I built this as a guided scroll-through instead of a dashboard. As you scroll, it covers long-term " +
        "trends in danceability, energy, acousticness and valence, then how what makes a song chart has " +
        "shifted, and ends with a 3D view for patterns you can't see with two features at a time.",
      "The data is Billboard Hot 100 entries from 2000 to 2023, joined to Spotify audio features. I cleaned " +
        "it into three JSON layers (by track, by year and by artist) so the page can switch between levels " +
        "of detail without more network requests. Missing values are left out rather than estimated, so " +
        "the charts only show recorded data.",
      "D3 draws the 2D charts, an IntersectionObserver triggers the scroll steps, and Three.js handles the " +
        "multi-dimensional views. There are also artist pages for Taylor Swift, Drake and The Weeknd.",
    ],
    stack: ["D3.js", "Three.js", "JavaScript", "Python"],
    viz: "series",
    repo: "https://github.com/rishav-dev/billboard-hot100-scrollytelling",
    source: {
      label: "Billboard Hot 100 with audio features (Kaggle)",
      href: "https://www.kaggle.com/datasets/suparnabiswas/billboard-hot-1002000-2023-data-with-features",
    },
  },
  {
    slug: "nim-agent",
    tldr: {
      problem: "Play misere Nim well with only one second per move.",
      approach: "Iterative-deepening minimax with alpha-beta pruning, a transposition table and move ordering from an evaluation function written for misere play.",
      result: "It always answers in time, stopping at 0.82 seconds with a safe move already worked out.",
    },
    name: "Misere Nim Game Agent",
    when: { from: "2026-05", to: "2026-08" },
    context: "UMass Amherst",
    year: "2026",
    result: { value: "0.82s", label: "search cutoff per move, under the 1s limit" },
    summary:
      "A game-playing agent for misere Nim, where whoever takes the last stick loses. It searches ahead with minimax and alpha-beta pruning and always answers within the one-second move limit.",
    detail: [
      "In misere Nim you can take any number of sticks from one pile, and whoever takes the last stick " +
        "loses. That flips the usual strategy near the end of the game, which is why a proper search is " +
        "worth writing.",
      "The agent uses iterative-deepening minimax with alpha-beta pruning and a transposition table keyed " +
        "on the sorted pile sizes. Move ordering comes from an evaluation function I wrote for misere play, " +
        "and it does most of the pruning, since alpha-beta without good ordering is close to plain minimax.",
      "The server allows one second per move, so the agent stops searching at 0.82 seconds and checks the " +
        "clock as it goes. Before searching, it works out a safe fallback move, so if time runs out it " +
        "still returns a legal move instead of timing out.",
    ],
    stack: ["Python", "Minimax", "Alpha-beta pruning", "Memoization"],
    viz: "tree",
    repo: "https://github.com/rishav-dev/nim-agent",
  },
];

/* ==========================================================================
   Kinnovation
   ========================================================================== */

export const KINNOVATION = {
  name: "Kinnovation Group",
  role: "Co-founder",
  cofounder: { name: "Kinjal Pandey", href: "https://kinjalpandey.com/" },
  site: "https://kinnovationgroup.com",
  line: "Seven ventures I've started with my co-founder, Kinjal Pandey.",
  body:
    "It's what the two of us work on outside jobs and classes. None of them has launched yet, so each one " +
    "is marked as a concept, a prototype or in development. Four of them have won pitch prizes.",
} as const;

export interface Venture {
  slug: string;
  name: string;
  line: string;
  stage: string;
  award?: string;
  body: string;
  hue: string;
  /** Shown on the homepage; the rest sit behind "View all ventures". */
  featured?: boolean;
  /** Where the card goes. */
  href?: string;
  /** What's at `href`, when it isn't the venture's page on kinnovationgroup.com. */
  hrefLabel?: string;
  repo?: string;
  /** Pages on this site, for ventures without one on kinnovationgroup.com. */
  internal?: { label: string; href: string }[];
}

export const VENTURES: Venture[] = [
  {
    slug: "prodose",
    name: "ProDose",
    line: "A dispenser that gives out scheduled doses straight from the original pill bottles.",
    stage: "In development",
    award: "$3,500 from three UMass competitions, Fall 2026",
    featured: true,
    body:
      "I'm the product manager, working with a five-person UMass Amherst senior capstone team. I built the " +
      "physics simulator we used to pick a dispensing design, and you can try it on this site.",
    hue: "--cyan",
    href: "/work/prodose/",
    hrefLabel: "The ProDose page",
    internal: [{ label: "Try the simulator", href: "/work/prodose/simulation/simulator/" }],
  },
  {
    slug: "karnah",
    name: "Karnah",
    line: "An in-kind donation platform that matches donated goods with what nonprofits need.",
    stage: "In development",
    award: "$750, second place at UPitch Spring 2026",
    featured: true,
    body:
      "It's meant to get usable goods to the places that actually need them and make donations easier to " +
      "trace. Through the MIT I-Corps Spark program we interviewed donors and nonprofits about where " +
      "donations get stuck, and used what we heard to narrow the target market and the product " +
      "requirements.",
    hue: "--indigo",
    href: "https://kinnovationgroup.com/karnah",
  },
  {
    slug: "calendai",
    name: "CalendAI",
    line: "A calendar app that adapts when your day changes.",
    stage: "In development",
    award: "$500 KickStart VT seed grant",
    featured: true,
    body:
      "The idea is to schedule from a model of how you actually behave instead of fixed rules. I was the behavioral " +
      "data analyst, working on predictive modeling and A/B tests of prototype features using AWS, " +
      "MongoDB, Node and React.",
    hue: "--cyan",
    href: "https://kinnovationgroup.com/calendai",
  },
  {
    slug: "asmitrace",
    name: "AsmiTrace",
    line: "Research on using machine learning to match neurodivergent kids with therapies that worked for similar cases.",
    stage: "In development",
    featured: true,
    body:
      "We use clustering and supervised learning on behavioral data to see how a child's traits, the " +
      "therapy chosen and the outcome relate, and whether similar cases point to options worth trying. " +
      "It's a research project, not a product.",
    hue: "--indigo",
    href: "https://kinnovationgroup.com/measmi",
  },
  {
    slug: "trendify",
    name: "Trendify AI",
    line: "A concept for matching social media trends with clips already in your photo library.",
    stage: "Concept",
    award: "$300 Future Founder Startup Award, Minute Pitch",
    body:
      "The idea is to track what's trending, index your existing photo and video library, and match the " +
      "two. The hard part would be finding the right few seconds inside tens of thousands of files.",
    hue: "--cyan",
    /* Trendify has no page on kinnovationgroup.com yet, so the card goes to
       Isenberg's write-up of the competition, which describes it. */
    href: "https://www.isenberg.umass.edu/news/big-ideas-one-minute-umass-amherst-students-shine-minute-pitch-competition",
    hrefLabel: "Isenberg's write-up",
  },
  {
    slug: "nutri-navigator",
    name: "NutriNavigator",
    line: "A nutrition app prototype that plans meals around your schedule and location.",
    stage: "Prototype",
    body:
      "I built the Flutter and Dart client. It plans around what actually gets in the way of eating well: " +
      "whether a place is healthy, open, affordable and close enough to reach in the time you have.",
    hue: "--indigo",
    href: "https://kinnovationgroup.com/nutri-navigator",
    repo: "https://github.com/rishav-dev/nutri-navigator-app",
  },
  {
    slug: "witness-platform",
    name: "Witness",
    line: "A concept for a neutral record of eyewitness accounts, released only with consent.",
    stage: "Concept",
    body:
      "The idea is to record witness accounts while they're still fresh and release them only with " +
      "consent from everyone involved. It would be a neutral record of what people saw, not a place to " +
      "rate people.",
    hue: "--cyan",
    href: "https://kinnovationgroup.com/witness-platform",
  },
];

/* --------------------------------------------------------------------------
   Pitch wins

   Every figure is read off the presentation check in the photograph where
   there is one: the amount, the date and the competition. Placings come from
   the published results. Newest first.
   -------------------------------------------------------------------------- */

export interface Pitch {
  id: string;
  ventureSlug: string;
  venture: string;
  amount: string;
  placing?: string;
  competition?: string;
  center: string;
  school: string;
  institution: string;
  date: string;
  dateLabel: string;
  hue: string;
  /** The check being handed over. */
  photo?: { src: string; alt: string; width: number; height: number };
  /** Public records of the win: the ceremony video, news stories, the event page. First is the best. */
  evidence: { label: string; href: string; kind: "video" | "article" | "page" }[];
}

const AWARDS_NIGHT_2026 = {
  label: "Awards night video, Berthiaume Center",
  href: "https://www.youtube.com/watch?v=kdapbdVCYfc",
  kind: "video",
} as const;
const AWARDS_NIGHT_PAGE = {
  label: "Awards night event page, Isenberg",
  href: "https://www.isenberg.umass.edu/calendar/2026-innovation-entrepreneurship-academy-awards-night",
  kind: "page",
} as const;
const SBS_STORY = {
  label: "UMass College of Social & Behavioral Sciences story",
  href: "https://www.umass.edu/social-sciences/news/2026minutepitch",
  kind: "article",
} as const;

export const PITCHES: Pitch[] = [
  {
    id: "prodose-food",
    ventureSlug: "prodose",
    venture: "ProDose",
    amount: "$1,500",
    placing: "Second place",
    competition: "Food Innovation Challenge (Advanced)",
    center: "Berthiaume Center for Entrepreneurship",
    school: "Isenberg School of Management",
    institution: "UMass Amherst",
    date: "2026-11-19",
    dateLabel: "November 2026",
    hue: "--cyan",
    photo: {
      src: "/images/awards/prodose-food-innovation.webp",
      alt: "ProDose receiving a $1,500 check for the Advanced track of the Food Innovation Challenge, November 19, 2026",
      width: 836,
      height: 471,
    },
    evidence: [
      AWARDS_NIGHT_2026,
      AWARDS_NIGHT_PAGE,
    ],
  },
  {
    id: "prodose-tech",
    ventureSlug: "prodose",
    venture: "ProDose",
    amount: "$1,500",
    placing: "Second place",
    competition: "Tech Challenge",
    center: "Berthiaume Center for Entrepreneurship",
    school: "Isenberg School of Management",
    institution: "UMass Amherst",
    date: "2026-11-19",
    dateLabel: "November 2026",
    hue: "--indigo",
    photo: {
      src: "/images/awards/prodose-tech-challenge.webp",
      alt: "ProDose receiving a $1,500 check at the UMass Amherst Technology Challenge, November 19, 2026",
      width: 1600,
      height: 798,
    },
    evidence: [
      AWARDS_NIGHT_2026,
      AWARDS_NIGHT_PAGE,
    ],
  },
  {
    id: "prodose-minute",
    ventureSlug: "prodose",
    venture: "ProDose",
    amount: "$500",
    placing: "Third place of 30",
    competition: "Minute Pitch",
    center: "Berthiaume Center for Entrepreneurship",
    school: "Isenberg School of Management",
    institution: "UMass Amherst",
    date: "2026-10-13",
    dateLabel: "October 2026",
    hue: "--cyan",
    photo: {
      src: "/images/awards/prodose-minute-pitch.webp",
      alt: "ProDose receiving a $500 check at the Minute Pitch competition, October 13, 2026",
      width: 1255,
      height: 697,
    },
    evidence: [
      { label: "Minute Pitch 2026 video, Berthiaume Center", href: "https://www.youtube.com/watch?v=7tMHoEuVz_U", kind: "video" },
      SBS_STORY,
      { label: "Event page, Isenberg", href: "https://www.isenberg.umass.edu/calendar/2026-minute-pitch-competition", kind: "page" },
    ],
  },
  {
    id: "karnah-upitch",
    ventureSlug: "karnah",
    venture: "Karnah",
    amount: "$750",
    placing: "Second place",
    competition: "UPitch Spring 2026",
    center: "UMass Amherst Entrepreneurship Club",
    school: "Sponsored by the Berthiaume Center for Entrepreneurship",
    institution: "UMass Amherst",
    date: "2026-04-24",
    dateLabel: "April 2026",
    hue: "--indigo",
    evidence: [
      SBS_STORY,
      { label: "UMass Amherst Entrepreneurship Club", href: "https://www.linkedin.com/company/umassentreclub", kind: "page" },
    ],
  },
  {
    id: "trendify-minute",
    ventureSlug: "trendify",
    venture: "Trendify AI",
    amount: "$300",
    placing: "Future Founder Startup Award",
    competition: "Minute Pitch",
    center: "Berthiaume Center for Entrepreneurship",
    school: "Isenberg School of Management",
    institution: "UMass Amherst",
    date: "2025-10-16",
    dateLabel: "October 2025",
    hue: "--cyan",
    evidence: [
      {
        label: "Isenberg story naming the winners",
        href: "https://www.isenberg.umass.edu/news/big-ideas-one-minute-umass-amherst-students-shine-minute-pitch-competition",
        kind: "article",
      },
      { label: "Minute Pitch 2025 video, Berthiaume Center", href: "https://www.youtube.com/watch?v=jOdqfTRK1Jc", kind: "video" },
    ],
  },
  {
    id: "calendai-kickstart",
    ventureSlug: "calendai",
    venture: "CalendAI",
    amount: "$500",
    placing: "Seed grant",
    competition: "KickStart VT",
    center: "Apex Center for Entrepreneurs",
    school: "Pamplin College of Business",
    institution: "Virginia Tech",
    date: "2024-11-06",
    dateLabel: "November 2024",
    hue: "--indigo",
    /* Virginia Tech doesn't publish KickStart VT winners, so this is the
       program page that describes the grant. */
    evidence: [{ label: "KickStart VT program page, Apex Center", href: "https://apex.vt.edu/programs/kickstart-vt.html", kind: "page" }],
  },
];

/** Computed, so it cannot fall out of step with the list. */
export const PITCH_TOTAL = `$${PITCHES.reduce(
  (sum, p) => sum + Number(p.amount.replace(/[^0-9.]/g, "")),
  0,
).toLocaleString("en-US")}`;

/**
 * The proof strip under the hero. Each claim links to the page that backs it,
 * and nothing goes here that cannot be checked there.
 */
export const HERO_PROOF: {
  value: string;
  label: string;
  href: string;
  /** Which small chart sits under the number. */
  spark: "senate" | "seats" | "bench" | "prizes" | "reddit" | "roles";
}[] = [
  { value: "33 of 35", label: "Senate races called right", href: "/projects/senate-forecast-2026/#how-it-did", spark: "senate" },
  { value: "56", label: "Democratic seats won, the top of our 49 to 56 range", href: "/projects/senate-forecast-2026/#how-it-did", spark: "seats" },
  { value: "2,067", label: "simulated dispenser trials", href: "/work/prodose/simulation/bench/", spark: "bench" },
  { value: PITCH_TOTAL, label: "in pitch competition awards", href: "/#awards", spark: "prizes" },
  { value: "10,360", label: "Reddit posts and comments analyzed", href: "/projects/reddit-mental-health/", spark: "reddit" },
  { value: "7", label: "jobs and talks since 2021", href: "/#work", spark: "roles" },
];

/* ==========================================================================
   Recognition
   ========================================================================== */

export interface Honor {
  name: string;
  body: string;
  by: string;
  byHref?: string;
  year: string;
  /** Year and month, for the timeline. */
  date: string;
  prize?: string;
}

/** Recognition outside the pitch wins, which live with the ventures. Newest first. */
export const HONORS: Honor[] = [
  {
    name: "Winning Team, Senate Forecast Challenge",
    body:
      "Four teams in Dr. Brian Adler's forecasting group built Senate models. Ours came the closest, and " +
      "picked the winner in 33 of 35 races.",
    by: "Dr. Brian Adler, UMass Amherst",
    byHref: "https://yimbymanifesto.substack.com/p/the-first-of-several-us-senate-forecasts",
    year: "2026",
    date: "2026-11",
  },
  {
    name: "Entrepreneurs Accelerator Program",
    body:
      "I was picked for the Spring 2026 cohort, which ran from March to May. It covered business strategy, " +
      "market positioning and venture planning for early-stage ventures, with mentors throughout.",
    by: "Franklin County CDC",
    byHref: "https://www.fccdc.org/",
    year: "2026",
    date: "2026-05",
  },
  {
    name: "The Action Taker Award",
    body:
      "Given during the LISC Digital Growth Accelerator for following through on the website, analytics and " +
      "customer journey changes for Simple Coaching.",
    by: "LISC Massachusetts and the IXL Center",
    byHref: "https://www.lisc.org/massachusetts/",
    year: "2025",
    date: "2025-05",
  },
];

/* --------------------------------------------------------------------------
   In their words

   Short lines from people who saw the work. Public posts and stories link to
   the original. Emails can't be linked, so they're named by the sender's role
   and organization only: no names, addresses or anything else about the
   person who wrote them.
   -------------------------------------------------------------------------- */

export interface Mention {
  quote: string;
  /** Who said it: a public name for public posts, a role for emails. */
  who: string;
  where: string;
  date: string;
  /** What it was about. */
  about: string;
  href?: string;
  /** For emails, which can't be linked: the work it's about, on this site. */
  related?: string;
  kind: "story" | "post" | "email";
}

export const MENTIONS: Mention[] = [
  {
    kind: "story",
    quote: "Chakravarty built a physics simulator that models eight different pill-dispensing concepts",
    who: "UMass College of Social & Behavioral Sciences",
    where: "umass.edu",
    date: "Nov 6, 2026",
    about: "A story on ProDose's Minute Pitch prize and Karnah's UPitch win",
    href: "https://www.umass.edu/social-sciences/news/2026minutepitch",
  },
  {
    kind: "post",
    quote: "have done some seriously impressive work. Well done, team!",
    who: "Dr. Brian Adler, DACSS & Public Policy",
    where: "LinkedIn",
    date: "Nov 1, 2026",
    about: "Sharing our Senate forecast, which he published on his Substack",
    href: "https://www.linkedin.com/feed/update/urn:li:activity:7522663003503255552/",
  },
  {
    kind: "email",
    quote: "have come the closest with their election forecast!",
    who: "Faculty lead, UMass election forecasting group",
    where: "Email to the group",
    date: "Nov 5, 2026",
    about: "Announcing our team as the winner, two days after the election",
    related: "/projects/senate-forecast-2026/",
  },
  {
    kind: "email",
    quote: "Your creativity, confidence, and idea promise inspired the audience.",
    who: "Berthiaume Center for Entrepreneurship",
    where: "Award email",
    date: "Oct 17, 2025",
    about: "Trendify AI's Future Founder Startup Award at Minute Pitch",
    related: "/#award-trendify-minute",
  },
  {
    kind: "email",
    quote: "You did a great job showing your pitching skills to the judges",
    who: "UMass Amherst Entrepreneurship Club",
    where: "Prize email",
    date: "Apr 28, 2026",
    about: "Karnah's second place at UPitch",
    related: "/#award-karnah-upitch",
  },
];

/* ==========================================================================
   Stack
   ========================================================================== */

export interface SkillGroup {
  label: string;
  items: string[];
}

export const STACK: SkillGroup[] = [
  {
    label: "Analytics",
    items: ["Data analysis", "Business analytics", "Product analytics", "Customer analytics", "A/B testing", "KPI dashboards"],
  },
  {
    label: "Statistics and models",
    items: [
      "Statistical analysis",
      "Predictive modeling",
      "Causal inference",
      "NLP",
      "Regression",
      "Clustering",
      "Time series",
      "Experimental design",
    ],
  },
  {
    label: "Languages and BI",
    items: ["Python", "SQL", "R", "Power BI", "JavaScript", "TypeScript", "Java"],
  },
  {
    label: "Libraries and charts",
    items: ["pandas", "NumPy", "statsmodels", "scikit-learn", "Transformers", "NLTK", "Matplotlib", "Plotly Dash", "D3.js"],
  },
  {
    label: "Apps and data",
    items: ["React", "Node.js", "SQLite", "MongoDB", "Git"],
  },
];

/* ==========================================================================
   Availability
   ========================================================================== */

export const AVAILABILITY = {
  status:
    "I'm looking for internships and co-ops while I finish my master's, and full-time roles after I " +
    "graduate in December 2027. Email is the fastest way to reach me.",
  interests: [
    "Data and business analytics",
    "Product analytics",
    "Applied data science and research",
    "BI and analytics consulting",
  ],
} as const;

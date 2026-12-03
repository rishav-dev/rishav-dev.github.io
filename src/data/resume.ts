/* The resume, as text. It mirrors public/resumes/Rishav_Chakravarty_Resume.docx
   line for line, so the page and the download never say different things.
   When the Word file changes, export the PDF from Word and update this too. */

export interface ResumeEntry {
  title: string;
  /** Second part of the heading line, after the bar. */
  role?: string;
  dates: string;
  bullets: string[];
}

export const RESUME = {
  updated: "December 2026",
  pdf: "/resumes/Rishav_Chakravarty_Resume.pdf",
  docx: "/resumes/Rishav_Chakravarty_Resume.docx",
  header: {
    name: "Rishav Chakravarty",
    contact: [
      "Amherst, MA",
      "443-214-4881",
      "rishavchakravarty18@gmail.com",
      "linkedin.com/in/rishav-dsc",
      "github.com/rishav-dev",
      "rishavchakravarty.com",
    ],
  },
  education: [
    {
      school: "University of Massachusetts Amherst",
      dates: "Sep 2025 - Dec 2027",
      degree: "M.S. Data Analytics & Computational Social Science",
      detail: "GPA: 4.00/4.00",
    },
    {
      school: "The University of Texas at Austin",
      dates: "Jan 2024 - Sep 2024",
      degree: "Postgraduate Diploma, Data Science & Business Analytics",
    },
    {
      school: "Virginia Tech",
      dates: "Aug 2021 - May 2024",
      degree: "B.S. Psychology",
      detail: "Minor in Computer Science",
    },
  ],
  coursework: [
    "Quantitative Analysis",
    "Text as Data",
    "Network Inference",
    "Research Design",
    "Data Structures & Algorithms",
    "Machine Learning",
    "Causal Inference",
  ],
  skills: [
    {
      label: "Languages & Tools",
      items: "Python, SQL, R, Power BI, Pandas, NumPy, scikit-learn, Plotly Dash, Git, JavaScript",
    },
    {
      label: "Analytics & Research",
      items: "Regression, Predictive Modeling, NLP, Data Visualization, Causal Inference",
    },
    {
      label: "Business & Product",
      items: "KPI Dashboards, Customer Analytics, A/B Testing, Requirements Analysis, Market Research",
    },
  ],
  experience: [
    {
      title: "ProDose",
      role: "Product Manager",
      dates: "Sep 2026 - Present",
      bullets: [
        "Lead smart dispenser development with five UMass engineers, translating product requirements into hardware priorities.",
        "Use CAD reviews and simulation evidence to guide mechanism selection, 3D-printed prototypes, and test plans.",
      ],
    },
    {
      title: "Steve Fisher Consulting",
      role: "Data Analytics & Strategy Consultant",
      dates: "May 2025 - Apr 2026",
      bullets: [
        "Analyzed client engagement, retention, and conversion to improve digital strategy and business decisions.",
        "Built KPI dashboards and predictive models for marketing performance, operations, and client workflows.",
      ],
    },
    {
      title: "Simple Coaching Inc.",
      role: "Digital Strategy & Analytics Consultant",
      dates: "Mar 2025 - Aug 2025",
      bullets: [
        "Used SEO, web analytics, and journey mapping to optimize service pages and customer engagement.",
        "Implemented digital strategy improvements through the LISC accelerator. Received its Action Taker Award.",
      ],
    },
    {
      title: "Zad Holding Company Q.P.S.C.",
      role: "Data Analytics Intern",
      dates: "Mar 2021 - Aug 2021",
      bullets: [
        "Built datasets and Power BI reports to streamline reporting and support operational cost-benefit analysis.",
        "Analyzed Ooredoo customer usage with statistical inference to recommend data plans matched to customer needs.",
      ],
    },
  ] as ResumeEntry[],
  projects: [
    {
      title: "2026 U.S. Senate Election Forecast",
      dates: "Sep - Oct 2026",
      bullets: [
        "Led a four-person team and built the Python forecasting model, weighting 576 polls and running 50,000 Monte Carlo simulations. Won the group challenge with 33/35 correct race calls (94.3%).",
      ],
    },
    {
      title: "ProDose",
      role: "Dispensing Mechanism Simulation",
      dates: "Aug 2026 - Present",
      bullets: [
        "Built a physics simulator and evaluated 8 dispensing concepts in 2,067 trials, identifying jam, double-dose, and damage risks before hardware prototyping.",
      ],
    },
    {
      title: "MIT I-Corps Spark",
      role: "Karnah Customer Discovery",
      dates: "Oct - Nov 2026",
      bullets: [
        "Interviewed nonprofit stakeholders, validated donation bottlenecks and adoption barriers, and refined Karnah's target market and product requirements.",
      ],
    },
    {
      title: "The Living Draft",
      role: "HackUMass XIV",
      dates: "Nov 2026",
      bullets: [
        "Designed the entire voice-first journal and memory-search UX, helping users retrieve memories by people, events, emotions, and life stages instead of exact dates.",
      ],
    },
    {
      title: "Mental Health Signal on Reddit",
      dates: "2026",
      bullets: [
        "Analyzed 10,360 mental-health Reddit posts and comments with NLP classifiers and topic modeling, then built an interactive Plotly Dash dashboard to make the patterns accessible.",
      ],
    },
  ] as ResumeEntry[],
  honors: [
    { lead: "ProDose (2026)", text: "Food Innovation Challenge, 2nd ($1,500) | Tech Challenge, 2nd ($1,500) | Minute Pitch, 3rd ($500)." },
    { lead: "Senate Forecast (2026)", text: "Winning team in UMass forecasting challenge | correctly predicted 33 of 35 race winners." },
    { lead: "Karnah & Trendify AI (2025-26)", text: "UPitch, 2nd ($750) | Future Founder Startup Award ($300)." },
    { lead: "Simple Coaching (2025)", text: "Action Taker Award, LISC Massachusetts & IXL Center, for digital strategy execution." },
    { lead: "CalendAI (2024)", text: "KickStart VT Seed Grant ($500), Apex Center for Entrepreneurs." },
  ],
};

/**
 * The site used to have twelve resumes, one per focus area, at /resume/<slug>/.
 * Those links are out in applications and messages, so each old address still
 * exists and sends the visitor to the one resume.
 */
export const RETIRED_RESUME_SLUGS = [
  "data-analyst-bi",
  "data-science-applied-ml",
  "analytics-data-engineering",
  "business-operations-analytics",
  "product-growth-customer-analytics",
  "research-computational-social-science",
  "behavioral-ux-consumer-insights",
  "analytics-consulting-digital-transformation",
  "product-program-management",
  "solutions-implementation-business-systems",
  "health-behavioral-analytics",
  "pricing-revenue-financial-analytics",
];

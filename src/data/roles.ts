/**
 * The "Hiring for" lens in Start here. Each role points at the work on this
 * site that best shows it, and names the skills from the Skills section that
 * matter for it. Only things that exist on the site are listed.
 */

export interface RoleLens {
  id: "analyst" | "product" | "science";
  label: string;
  line: string;
  evidence: { label: string; href: string; why: string }[];
  skills: string[];
}

export const ROLE_LENSES: RoleLens[] = [
  {
    id: "analyst",
    label: "Data analyst",
    line: "Cleaning messy data, querying it and turning it into dashboards people use.",
    evidence: [
      { label: "Campus safety dataset", href: "/projects/campus-safety-corpus/", why: "10 scrapers, one clean dataset, with the SQL and pandas behind every chart" },
      { label: "Steve Fisher Consulting", href: "/work/steve-fisher/", why: "KPI dashboards and predictive models for a consulting firm" },
      { label: "Reddit dashboard", href: "/projects/reddit-mental-health/", why: "An interactive explorer over 10,360 scored items" },
    ],
    skills: [
      "Data analysis",
      "Business analytics",
      "Customer analytics",
      "KPI dashboards",
      "Statistical analysis",
      "Regression",
      "Time series",
      "Python",
      "SQL",
      "R",
      "Power BI",
      "pandas",
      "NumPy",
      "Matplotlib",
      "Plotly Dash",
      "Microsoft SQL Server",
    ],
  },
  {
    id: "product",
    label: "Product analyst",
    line: "Using evidence to decide what to build, and testing whether it worked.",
    evidence: [
      { label: "ProDose", href: "/work/prodose/", why: "Product manager who used 2,067 simulated trials to pick what to prototype" },
      { label: "A/B test, live", href: "/#methods", why: "A working two-proportion test with intervals and sample size" },
      { label: "Simple Coaching", href: "/work/simple-coaching/", why: "Customer journey, traffic and conversion analysis" },
    ],
    skills: [
      "Product analytics",
      "Customer analytics",
      "A/B testing",
      "KPI dashboards",
      "Data analysis",
      "Experimental design",
      "Statistical analysis",
      "Python",
      "SQL",
      "Power BI",
      "React",
    ],
  },
  {
    id: "science",
    label: "Data scientist",
    line: "Modeling, simulation and NLP, checked against what actually happened.",
    evidence: [
      { label: "2026 Senate forecast", href: "/projects/senate-forecast-2026/", why: "50,000 simulations, 33 of 35 races called, the group challenge won" },
      { label: "Reddit NLP", href: "/projects/reddit-mental-health/", why: "Three sentiment methods, three classifiers and a topic model" },
      { label: "Monte Carlo, live", href: "/#methods", why: "Re-run the forecast in your browser and see why correlation matters" },
    ],
    skills: [
      "Predictive modeling",
      "Causal inference",
      "NLP",
      "Regression",
      "Clustering",
      "Time series",
      "Statistical analysis",
      "Experimental design",
      "Python",
      "R",
      "pandas",
      "NumPy",
      "scikit-learn",
      "TensorFlow",
      "Transformers",
      "NLTK",
    ],
  },
];

/** Which lenses list a skill, as a space-separated string for a data attribute. */
export const rolesFor = (skill: string) =>
  ROLE_LENSES.filter((r) => r.skills.includes(skill))
    .map((r) => r.id)
    .join(" ");

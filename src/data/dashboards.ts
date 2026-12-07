/**
 * The project dashboards: every number counted from the public files in each
 * project's repository, with the file named on the card that shows it.
 * Nothing is modeled or estimated here.
 */

import CAMPUS_MATRIX from "@/data/analytics/campus.json";

export interface Datum {
  label: string;
  value: number;
  note?: string;
}

/** The query behind a chart, as SQL and as pandas, run against the CSV. */
export interface Code {
  sql: string;
  py: string;
}

export type Card =
  | { kind: "kpis"; items: { value: string; label: string }[] }
  | { kind: "bars"; title: string; sub?: string; source: string; data: Datum[]; unit?: string; span?: 2; code?: Code }
  | { kind: "columns"; title: string; sub?: string; source: string; data: Datum[]; unit?: string; span?: 2; code?: Code }
  | { kind: "custom"; id: "reddit-lab"; title: string; sub?: string; span: 2 }
  | {
      kind: "heatmap";
      title: string;
      sub?: string;
      source: string;
      cols: string[];
      rows: { name: string; counts: number[]; undated: number }[];
      span: 2;
      code?: Code;
    }
  | {
      kind: "dots";
      title: string;
      sub?: string;
      source: string;
      series: [string, string];
      rows: { label: string; a: number; b: number }[];
      domain: [number, number];
      format: "pct";
      code?: Code;
    }
  | { kind: "split"; title: string; sub?: string; source: string; parts: [Datum, Datum]; span?: 2; code?: Code }
  | { kind: "meter"; title: string; sub?: string; source: string; value: number; max: number; unit: string; mark: string; span?: 2 };

export interface Dashboard {
  repo: string;
  cards: Card[];
}

const REDDIT = "https://github.com/rishav-dev/reddit-mental-health-analysis/blob/HEAD/";
const CAMPUS = "https://github.com/rishav-dev/campus-safety-alerts/blob/HEAD/";
const BILLBOARD = "https://github.com/rishav-dev/billboard-hot100-scrollytelling/blob/HEAD/";
const LIVING = "https://github.com/rishav-dev/HackUMass-Living-draft/blob/HEAD/";
const NIM = "https://github.com/rishav-dev/nim-agent/blob/HEAD/";

export const DASHBOARDS: Record<string, Dashboard> = {
  "reddit-mental-health": {
    repo: REDDIT,
    cards: [
      {
        kind: "kpis",
        items: [
          { value: "10,360", label: "items collected and scored" },
          { value: "8,890", label: "comments" },
          { value: "1,470", label: "posts" },
          { value: "91.25%", label: "best classifier accuracy" },
        ],
      },
      {
        kind: "custom",
        id: "reddit-lab",
        title: "Explore the scored data",
        sub: "Pick a subreddit and every chart updates",
        span: 2,
      },
      {
        kind: "bars",
        title: "From collection to topic model",
        sub: "Items at each step of the pipeline",
        source: "reddit_*.csv, topic_info_clean.csv",
        span: 2,
        data: [
          { label: "Collected", value: 10360, note: "posts and comments" },
          { label: "Scored", value: 10360, note: "VADER, TextBlob and a transformer" },
          { label: "Topic-modeled", value: 7469, note: "comments left after cleaning" },
        ],
      },
      {
        kind: "bars",
        title: "Comments by subreddit",
        sub: "From the main collection",
        source: "reddit_comments.csv",
        code: {
          sql: "SELECT subreddit, COUNT(*) AS comments\nFROM reddit_comments\nGROUP BY subreddit\nORDER BY comments DESC;",
          py: 'comments = pd.read_csv("reddit_comments.csv")\ncomments["subreddit"].value_counts()',
        },
        data: [
          { label: "r/Anxiety", value: 4058 },
          { label: "r/depression", value: 2508 },
          { label: "r/mentalhealth", value: 2324 },
        ],
      },
      {
        kind: "dots",
        title: "Three classifiers, same labels",
        sub: "TF-IDF features, 80/20 stratified split",
        source: "ml_model_results.csv",
        code: {
          sql: "SELECT model, accuracy, f1\nFROM ml_model_results\nORDER BY accuracy DESC;",
          py: 'res = pd.read_csv("ml_model_results.csv")\nres.sort_values("accuracy", ascending=False)[["model", "accuracy", "f1"]]',
        },
        series: ["Accuracy", "F1 (weighted)"],
        rows: [
          { label: "Logistic regression", a: 0.9125, b: 0.8708 },
          { label: "Random forest", a: 0.9125, b: 0.8708 },
          { label: "Linear SVM", a: 0.9063, b: 0.8676 },
        ],
        domain: [0.85, 0.93],
        format: "pct",
      },
      {
        kind: "bars",
        title: "What the comments were about",
        sub: "Largest topics after the two mental health clusters",
        source: "topic_info_clean.csv",
        code: {
          sql: "-- Topic -1 is BERTopic's outliers and 0 is the main mental health cluster\nSELECT Name, Count\nFROM topic_info_clean\nWHERE Topic > 0\nORDER BY Count DESC;",
          py: 'topics = pd.read_csv("topic_info_clean.csv")\ntopics[topics["Topic"] > 0].sort_values("Count", ascending=False)[["Name", "Count"]]',
        },
        span: 2,
        data: [
          { label: "News and politics", value: 228 },
          { label: "Social media", value: 201 },
          { label: "DMs and messaging", value: 74 },
          { label: "Money", value: 48 },
          { label: "Music and books", value: 39 },
          { label: "Housing", value: 30 },
          { label: "Dreams", value: 15 },
          { label: "Crashes", value: 14 },
        ],
      },
    ],
  },

  "campus-safety-corpus": {
    repo: CAMPUS,
    cards: [
      {
        kind: "kpis",
        items: [
          { value: "519", label: "documents" },
          { value: "10", label: "universities" },
          { value: "473", label: "individual alert notices" },
          { value: "100%", label: "rows with a source URL and content hash" },
        ],
      },
      {
        kind: "heatmap",
        title: "How far back each school's archive goes",
        sub: "Documents by university and year. Point at a cell for the count.",
        source: "university_incident_reports.csv",
        cols: CAMPUS_MATRIX.years.map(String),
        rows: CAMPUS_MATRIX.rows,
        span: 2,
        code: {
          sql: "SELECT university, substr(date, 1, 4) AS year, COUNT(*) AS documents\nFROM university_incident_reports\nWHERE date <> ''\nGROUP BY university, year;",
          py: 'pd.crosstab(df["university"], df["date"].str[:4])',
        },
      },
      {
        kind: "bars",
        title: "Documents by university",
        sub: "How much each school publishes in a form a scraper can reach",
        source: "university_incident_reports.csv",
        code: {
          sql: "SELECT university, COUNT(*) AS documents\nFROM university_incident_reports\nGROUP BY university\nORDER BY documents DESC;",
          py: 'df = pd.read_csv("university_incident_reports.csv")\ndf["university"].value_counts()',
        },
        span: 2,
        data: [
          { label: "UW Madison", value: 197 },
          { label: "UT Austin", value: 145 },
          { label: "Penn State", value: 77 },
          { label: "University of Florida", value: 38 },
          { label: "UNC Chapel Hill", value: 19 },
          { label: "Ohio State", value: 16 },
          { label: "Arizona State", value: 14 },
          { label: "University of Washington", value: 10 },
          { label: "UC Berkeley", value: 2 },
          { label: "UMass Amherst", value: 1 },
        ],
      },
      {
        kind: "columns",
        title: "Documents by year",
        sub: "37 documents have no date and are left out",
        source: "university_incident_reports.csv",
        code: {
          sql: "SELECT substr(date, 1, 4) AS year, COUNT(*) AS documents\nFROM university_incident_reports\nWHERE date <> ''\nGROUP BY year\nORDER BY year;",
          py: 'df["date"].str[:4].value_counts().sort_index()  # empty dates are NaN and drop out',
        },
        data: [
          { label: "2013", value: 11 },
          { label: "2014", value: 35 },
          { label: "2015", value: 24 },
          { label: "2016", value: 17 },
          { label: "2017", value: 13 },
          { label: "2018", value: 8 },
          { label: "2019", value: 30 },
          { label: "2020", value: 35 },
          { label: "2021", value: 35 },
          { label: "2022", value: 82 },
          { label: "2023", value: 50 },
          { label: "2024", value: 83 },
          { label: "2025", value: 33 },
          { label: "2026", value: 26 },
        ],
      },
      {
        kind: "bars",
        title: "Kinds of document",
        sub: "The record_family column",
        source: "university_incident_reports.csv",
        code: {
          sql: "SELECT record_family, COUNT(*) AS documents\nFROM university_incident_reports\nGROUP BY record_family\nORDER BY documents DESC;",
          py: 'df["record_family"].value_counts()',
        },
        data: [
          { label: "Alert notices", value: 473 },
          { label: "Alert feeds", value: 32 },
          { label: "Annual security reports", value: 11 },
          { label: "Crime logs", value: 3 },
        ],
      },
      {
        kind: "split",
        title: "Where the text came from",
        sub: "Web pages against PDFs",
        source: "university_incident_reports.csv",
        span: 2,
        code: {
          sql: "SELECT source_type, COUNT(*) AS documents\nFROM university_incident_reports\nGROUP BY source_type;",
          py: 'df["source_type"].value_counts()',
        },
        parts: [
          { label: "Web pages", value: 506 },
          { label: "PDFs", value: 13 },
        ],
      },
    ],
  },

  "billboard-hot-100": {
    repo: BILLBOARD,
    cards: [
      {
        kind: "kpis",
        items: [
          { value: "3,397", label: "chart entries" },
          { value: "24", label: "years, 2000 to 2023" },
          { value: "486", label: "entries with Spotify audio features" },
          { value: "70", label: "entries for Drake, the most of anyone" },
        ],
      },
      {
        kind: "columns",
        title: "Chart entries per year",
        sub: "Rows in the dataset for each year",
        source: "billboard_24years_lyrics_spotify.csv",
        code: {
          sql: "SELECT year, COUNT(*) AS entries\nFROM billboard\nGROUP BY year\nORDER BY year;",
          py: 'bb = pd.read_csv("billboard_24years_lyrics_spotify.csv")\nbb["year"].value_counts().sort_index()',
        },
        span: 2,
        data: [
          115, 125, 134, 142, 141, 140, 141, 142, 139, 130, 147, 148, 131, 141, 149, 152, 148, 157, 159, 146, 145, 150, 142, 133,
        ].map((value, i) => ({ label: String(2000 + i), value })),
      },
      {
        kind: "bars",
        title: "Most chart entries by artist",
        sub: "Across all 24 years",
        source: "billboard_24years_lyrics_spotify.csv",
        code: {
          sql: "SELECT band_singer AS artist, COUNT(*) AS entries\nFROM billboard\nGROUP BY band_singer\nORDER BY entries DESC\nLIMIT 8;",
          py: 'bb["band_singer"].value_counts().head(8)',
        },
        data: [
          { label: "Drake", value: 70 },
          { label: "Rihanna", value: 46 },
          { label: "Chris Brown", value: 36 },
          { label: "Lil Wayne", value: 35 },
          { label: "Taylor Swift", value: 34 },
          { label: "Nicki Minaj", value: 34 },
          { label: "Justin Bieber", value: 32 },
          { label: "Ludacris", value: 29 },
        ],
      },
      {
        kind: "split",
        title: "How much has audio features",
        sub: "Entries joined to Spotify data, the rest left out of feature charts",
        source: "billboard_24years_lyrics_spotify.csv",
        code: {
          sql: "SELECT COUNT(danceability) AS with_features,\n       COUNT(*) - COUNT(danceability) AS without\nFROM billboard;",
          py: 'bb["danceability"].notna().value_counts()',
        },
        parts: [
          { label: "With audio features", value: 486 },
          { label: "Without", value: 2911 },
        ],
      },
    ],
  },

  "living-draft": {
    repo: LIVING,
    cards: [
      {
        kind: "kpis",
        items: [
          { value: "48", label: "memories in the sample notebook" },
          { value: "17", label: "people" },
          { value: "13", label: "places" },
          { value: "11", label: "threads between memories" },
          { value: "28", label: "feelings the writing helper can pick from" },
        ],
      },
      {
        kind: "bars",
        title: "How the rule-based engine did",
        sub: "A small, made-up, hand-labeled test set. A sanity check, not a benchmark.",
        source: "docs/evaluation.md",
        unit: "%",
        span: 2,
        data: [
          { label: "Memories placed at the right age", value: 100, note: "17 of 17" },
          { label: "Separate events kept apart", value: 100, note: "14 of 14" },
          { label: "“Same memory” suggestions that were right", value: 100, note: "11 of 11" },
          { label: "Changes between tellings labeled right", value: 94, note: "15 of 16" },
          { label: "Real repeats it found", value: 69, note: "11 of 16" },
        ],
      },
    ],
  },

  "nim-agent": {
    repo: NIM,
    cards: [
      {
        kind: "kpis",
        items: [
          { value: "1.00 s", label: "allowed per move by the server" },
          { value: "0.82 s", label: "when the agent stops searching" },
          { value: "180 ms", label: "kept back for returning the move" },
        ],
      },
      {
        kind: "meter",
        title: "The time budget for one move",
        sub: "The search stops well short of the server's limit, with a safe move worked out before it starts",
        source: "custom_agent.py",
        span: 2,
        value: 0.82,
        max: 1,
        unit: "s",
        mark: "Server limit",
      },
    ],
  },
};

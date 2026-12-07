/**
 * Numbers behind the charts that aren't already in profile.ts.
 *
 * Every figure here was computed from a public file and the comment says
 * which. Nothing is estimated, and the charts that use these say what they
 * show.
 */

/** Trials per design in the ProDose test bench, all six tests. Counted from
 *  public/prodose-sim/data/bench.json (results[].d); they sum to 2,067. */
export const BENCH_TRIALS = [
  { key: "shuttle", name: "Shuttle slide", trials: 416 },
  { key: "wheel", name: "Sorting wheel", trials: 294 },
  { key: "vacdisc", name: "Vacuum disc", trials: 269 },
  { key: "lane", name: "Gravity lane", trials: 268 },
  { key: "arm", name: "Vacuum pick arm", trials: 224 },
  { key: "hold", name: "Vacuum-lip airlock", trials: 224 },
  { key: "cone", name: "Wire-cone gate", trials: 188 },
  { key: "belt", name: "Belts and optical count", trials: 184 },
] as const;

/** Dose-exact runs in the bench's standard test (P1: 8 real pills, 12 runs
 *  each, so 96 per design). Counted from bench.json where p is "P1" and
 *  doseOK is true. */
export const BENCH_DOSE_P1 = [
  { key: "arm", name: "Vacuum pick arm", ok: 96, n: 96 },
  { key: "hold", name: "Vacuum-lip airlock", ok: 94, n: 96 },
  { key: "belt", name: "Belts and optical count", ok: 82, n: 96 },
  { key: "cone", name: "Wire-cone gate", ok: 76, n: 96 },
  { key: "wheel", name: "Sorting wheel", ok: 75, n: 96 },
  { key: "shuttle", name: "Shuttle slide", ok: 74, n: 96 },
  { key: "vacdisc", name: "Vacuum disc", ok: 63, n: 96 },
  { key: "lane", name: "Gravity lane", ok: 48, n: 96 },
] as const;

/** The Reddit study from collection to topic model. Row counts from the
 *  CSVs in rishav-dev/reddit-mental-health-analysis, read with a CSV parser;
 *  7,469 is the topic total in topic_info_clean.csv. */
export const REDDIT_FLOW = {
  posts: 1470, // 670 in reddit_posts.csv + 800 timestamped posts
  comments: 8890,
  steps: [
    { label: "Collected", detail: "posts and comments from the Reddit API", value: 10360 },
    { label: "Scored", detail: "each one by VADER, TextBlob and a transformer", value: 10360 },
    { label: "Topic-modeled", detail: "comments left after cleaning", value: 7469 },
  ],
} as const;

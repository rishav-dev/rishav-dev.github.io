"use client";

import { useRef, useState } from "react";
import { PITCHES } from "@/data/profile";
import { FORECAST_RACES, outcomeOf } from "@/data/senateForecast";
import { BENCH_TRIALS, REDDIT_FLOW } from "@/data/viz";

export type SparkKind = "senate" | "bench" | "prizes" | "reddit";

interface Tip {
  x: number;
  y: number;
  value: string;
  label: string;
}

const W = 216;
const H = 34;

/* --- data ------------------------------------------------------------- */

/** All 35 races, least to most Democratic, and whether we called each one. */
const RACES = [...FORECAST_RACES]
  .sort((a, b) => a.demProb - b.demProb)
  .map((r) => {
    const won = outcomeOf(r) === "dem";
    return { name: r.state, p: r.demProb, right: r.demProb >= 0.5 === won };
  });

/** Prize money over time, one point per award date. */
const PRIZE_STEPS = (() => {
  const byDate = new Map<string, { amount: number; names: string[] }>();
  for (const p of [...PITCHES].sort((a, b) => a.date.localeCompare(b.date))) {
    const amount = Number(p.amount.replace(/[^0-9.]/g, ""));
    const cur = byDate.get(p.date) ?? { amount: 0, names: [] };
    cur.amount += amount;
    cur.names.push(`${p.venture} ${p.amount}`);
    byDate.set(p.date, cur);
  }
  let total = 0;
  return [...byDate.entries()].map(([date, v]) => {
    total += v.amount;
    return { t: Date.parse(date), date, add: v.amount, total, names: v.names };
  });
})();

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthOf = (iso: string) => {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTH[m - 1]} ${y}`;
};
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/**
 * The small chart under each number in the hero. Each one is the data behind
 * the number it sits under, so the figure has something to check it against:
 * every Senate race's forecast with the two misses, the bench's trials per
 * design, the prize money as it came in, and how the Reddit items split.
 *
 * Hover for the values. The charts are decorative for screen readers, which
 * get one sentence summing each up.
 */
export default function HeroSpark({ kind }: { kind: SparkKind }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  /* Pointer x as a share of the plot, 0 to 1. */
  const at = (e: React.PointerEvent) => {
    const r = (e.currentTarget as SVGElement).getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  };
  const place = (fx: number, fy: number, value: string, label: string) => setTip({ x: fx * 100, y: fy * 100, value, label });

  let chart: React.ReactNode = null;
  let summary = "";
  let legend: React.ReactNode = null;

  if (kind === "senate") {
    const bw = W / RACES.length;
    summary = "Our chance for each of the 35 races, lowest to highest. 33 were called right; South Carolina and Mississippi were missed.";
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const i = Math.min(RACES.length - 1, Math.floor(at(e) * RACES.length));
          const r = RACES[i];
          place((i + 0.5) / RACES.length, 1 - r.p, r.name, `${Math.round(r.p * 100)}% for the Democrat or independent · ${r.right ? "called right" : "missed"}`);
        }}
        onPointerLeave={() => setTip(null)}
      >
        <line className="hs-grid" x1="0" x2={W} y1={H / 2} y2={H / 2} />
        {RACES.map((r, i) => {
          const h = Math.max(2, r.p * H);
          return (
            <rect
              key={r.name}
              className={r.right ? "hs-bar hs-1" : "hs-bar hs-2"}
              x={i * bw + 0.5}
              y={H - h}
              width={bw - 1.5}
              height={h}
              rx="1"
              style={{ ["--i" as string]: i }}
            />
          );
        })}
      </svg>
    );
    legend = (
      <>
        <i className="hs-key hs-1" /> called right <i className="hs-key hs-2" /> missed
      </>
    );
  }

  if (kind === "bench") {
    const max = Math.max(...BENCH_TRIALS.map((b) => b.trials));
    const bw = W / BENCH_TRIALS.length;
    summary = "Trials per design in the test bench, from 416 for the shuttle slide down to 184 for the belts.";
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const i = Math.min(BENCH_TRIALS.length - 1, Math.floor(at(e) * BENCH_TRIALS.length));
          const b = BENCH_TRIALS[i];
          place((i + 0.5) / BENCH_TRIALS.length, 1 - b.trials / max, `${b.trials} trials`, b.name);
        }}
        onPointerLeave={() => setTip(null)}
      >
        {BENCH_TRIALS.map((b, i) => {
          const h = (b.trials / max) * H;
          const w = Math.min(18, bw - 2);
          return (
            <rect
              key={b.key}
              className="hs-bar hs-2"
              x={i * bw + (bw - w) / 2}
              y={H - h}
              width={w}
              height={h}
              rx="2"
              style={{ ["--i" as string]: i }}
            />
          );
        })}
      </svg>
    );
    legend = <>Trials per design</>;
  }

  if (kind === "prizes") {
    const t0 = Date.parse("2024-10-01");
    const t1 = Date.parse("2026-12-31");
    const max = PRIZE_STEPS[PRIZE_STEPS.length - 1].total;
    const X = (t: number) => ((t - t0) / (t1 - t0)) * W;
    const Y = (v: number) => H - 3 - (v / max) * (H - 7);
    let d = `M0 ${Y(0)}`;
    for (const s of PRIZE_STEPS) d += ` H${X(s.t).toFixed(1)} V${Y(s.total).toFixed(1)}`;
    d += ` H${W - 5}`;
    const last = PRIZE_STEPS[PRIZE_STEPS.length - 1];
    summary = "Prize money as it came in: $500 in November 2024, rising to $5,050 by November 2026.";
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const x = at(e) * W;
          const s = PRIZE_STEPS.reduce((a, b) => (Math.abs(X(b.t) - x) < Math.abs(X(a.t) - x) ? b : a));
          place(X(s.t) / W, Y(s.total) / H, usd(s.total), `${monthOf(s.date)} · +${usd(s.add)} (${s.names.join(", ")})`);
        }}
        onPointerLeave={() => setTip(null)}
      >
        <path className="hs-area" d={`${d} V${H} H0 Z`} />
        <path className="hs-line" d={d} pathLength={1} />
        {PRIZE_STEPS.map((s) => (
          <circle key={s.date} className="hs-dot" cx={X(s.t)} cy={Y(s.total)} r={s === last ? 4 : 2.5} />
        ))}
      </svg>
    );
    legend = <>Total prize money over time</>;
  }

  if (kind === "reddit") {
    const total = REDDIT_FLOW.posts + REDDIT_FLOW.comments;
    const gap = 2;
    const wc = (REDDIT_FLOW.comments / total) * (W - gap);
    summary = "Of the 10,360 items, 8,890 are comments and 1,470 are posts.";
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const x = at(e) * W;
          if (x <= wc) place(wc / 2 / W, 0.62, REDDIT_FLOW.comments.toLocaleString("en-US"), `comments · ${Math.round((REDDIT_FLOW.comments / total) * 100)}%`);
          else place((wc + gap + (W - wc - gap) / 2) / W, 0.62, REDDIT_FLOW.posts.toLocaleString("en-US"), `posts · ${Math.round((REDDIT_FLOW.posts / total) * 100)}%`);
        }}
        onPointerLeave={() => setTip(null)}
      >
        <rect className="hs-seg hs-1" x="0" y={H - 14} width={wc} height="8" rx="4" />
        <rect className="hs-seg hs-2" x={wc + gap} y={H - 14} width={W - wc - gap} height="8" rx="4" style={{ ["--i" as string]: 1 }} />
      </svg>
    );
    legend = (
      <>
        <i className="hs-key hs-1" /> comments <i className="hs-key hs-2" /> posts
      </>
    );
  }

  return (
    <div className="hs" ref={ref}>
      <span className="sr-only">{summary}</span>
      <div className="hs-plot" aria-hidden="true">
        {chart}
        {tip && (
          <span className="vz-tip" style={{ left: `${tip.x}%`, top: `${tip.y}%` }}>
            <b>{tip.value}</b>
            {tip.label}
          </span>
        )}
      </div>
      <p className="hs-legend" aria-hidden="true">
        {legend}
      </p>

      <style jsx global>{`
        .hs {
          margin-top: 0.85rem;
          max-width: 13.5rem;
        }
        .hs-plot {
          position: relative;
        }
        .hs-plot svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
          cursor: crosshair;
        }
        .hs-grid {
          stroke: var(--viz-grid);
          stroke-width: 1;
        }
        .hs-bar,
        .hs-seg {
          transform-box: fill-box;
          transition: opacity 0.15s ease-out;
        }
        .hs-bar {
          transform-origin: center bottom;
        }
        .hs-seg {
          transform-origin: left center;
        }
        .hs-1 {
          fill: rgb(var(--viz-1));
          background: rgb(var(--viz-1));
        }
        .hs-2 {
          fill: rgb(var(--viz-2));
          background: rgb(var(--viz-2));
        }
        .hs-plot svg:hover .hs-bar:not(:hover) {
          opacity: 0.55;
        }
        .hs-area {
          fill: rgb(var(--viz-1) / 0.1);
        }
        .hs-line {
          fill: none;
          stroke: rgb(var(--viz-1));
          stroke-width: 2;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .hs-dot {
          fill: rgb(var(--viz-1));
          stroke: var(--void);
          stroke-width: 2;
        }
        .hs-legend {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          margin-top: 0.45rem;
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .hs-key {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 2px;
        }
        .hs-key + .hs-key,
        .hs-legend .hs-key:not(:first-child) {
          margin-left: 0.4rem;
        }

        @media (prefers-reduced-motion: no-preference) {
          [data-reveal="in"] .hs-bar {
            animation: hs-grow 0.55s var(--ease) calc(0.95s + var(--i) * 14ms) both;
          }
          [data-reveal="in"] .hs-seg {
            animation: hs-wide 0.7s var(--ease) calc(1s + var(--i, 0) * 120ms) both;
          }
          [data-reveal="in"] .hs-line {
            stroke-dasharray: 1;
            animation: hs-draw 1.1s var(--ease) 1s both;
          }
          [data-reveal="in"] .hs-area,
          [data-reveal="in"] .hs-dot {
            animation: hs-fade 0.5s var(--ease) 1.6s both;
          }
        }
        @keyframes hs-grow {
          from {
            scale: 1 0;
          }
        }
        @keyframes hs-wide {
          from {
            scale: 0 1;
          }
        }
        @keyframes hs-draw {
          from {
            stroke-dashoffset: 1;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        @keyframes hs-fade {
          from {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

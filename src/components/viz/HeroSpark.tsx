"use client";

import { useState } from "react";
import { PITCHES, ROLES } from "@/data/profile";
import { FORECAST_OUTCOME, FORECAST_RACES, FORECAST_SUMMARY, outcomeOf } from "@/data/senateForecast";
import { BENCH_DOSE_P1 } from "@/data/viz";
import REDDIT from "@/data/analytics/reddit.json";

export type SparkKind = "senate" | "seats" | "bench" | "prizes" | "reddit" | "roles";

interface Tip {
  x: number;
  y: number;
  value: string;
  label: string;
}

const W = 260;
const H = 56;
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/* --- data ----------------------------------------------------------------- */

/** Every race, placed by our chance for the Democrat. Where races crowd (near
 *  0% and 100%), dots move up or down from the middle line so none hides
 *  another: a small beeswarm. */
const RACE_X = (p: number) => 5 + p * (W - 10);
const RACES = (() => {
  const placed: { x: number; y: number }[] = [];
  const offsets = [0, -9, 9, -18, 18, -27, 27];
  return [...FORECAST_RACES]
    .sort((a, b) => a.demProb - b.demProb)
    .map((r) => {
      const dem = outcomeOf(r) === "dem";
      const x = RACE_X(r.demProb);
      const dy = offsets.find((o) => placed.every((q) => Math.hypot(q.x - x, q.y - o) >= 8.6)) ?? offsets[offsets.length - 1];
      placed.push({ x, y: dy });
      return { name: r.state, p: r.demProb, dem, right: r.demProb >= 0.5 === dem, y: H / 2 + dy };
    });
})();

/** Prize money as it came in, one point per award date. */
const PRIZES = (() => {
  const by = new Map<string, { add: number; names: string[] }>();
  for (const p of [...PITCHES].sort((a, b) => a.date.localeCompare(b.date))) {
    const v = by.get(p.date) ?? { add: 0, names: [] };
    v.add += Number(p.amount.replace(/[^0-9.]/g, ""));
    v.names.push(p.venture);
    by.set(p.date, v);
  }
  let total = 0;
  return [...by.entries()].map(([date, v]) => {
    total += v.add;
    const [y, m] = date.split("-").map(Number);
    return { t: Date.parse(date), label: `${MONTH[m - 1]} ${y}`, add: v.add, total, names: v.names };
  });
})();

/** Each role as a span of years, newest at the bottom. */
const toYear = (s: string) => {
  if (s === "Present") return 2026 + 11 / 12;
  const [mon, y] = s.split(" ");
  return Number(y) + MONTH.indexOf(mon) / 12;
};
const SPANS = [...ROLES]
  .sort((a, b) => a.order - b.order)
  .map((r) => ({ org: r.org, title: r.title, from: toYear(r.start), to: toYear(r.end) + 1 / 12, dates: `${r.start} to ${r.end}`, talk: r.kind === "speaking" }));

const NEG = [
  { label: "Transformer", value: REDDIT.filters.All.negH },
  { label: "VADER", value: REDDIT.filters.All.negV },
  { label: "TextBlob", value: REDDIT.filters.All.negT },
];

/**
 * The chart under each number in the hero. Each shows the data behind its
 * number: every Senate race against who won, the seat forecast against the
 * result, how each dispenser design did, the prize money as it came in, how
 * differently three sentiment methods read the same text, and every role
 * since 2021. Point at a chart for its values; screen readers get one
 * sentence summing each one up.
 */
export default function HeroSpark({ kind }: { kind: SparkKind }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const share = (e: React.PointerEvent) => {
    const r = (e.currentTarget as Element).getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  };
  const show = (x: number, y: number, value: string, label: string) => setTip({ x: x * 100, y: y * 100, value, label });
  const off = () => setTip(null);

  let chart: React.ReactNode = null;
  let caption: React.ReactNode = null;
  let summary = "";

  if (kind === "senate") {
    const X = RACE_X;
    summary = "Each of the 35 races placed by our chance for the Democrat and colored by who won. The two misses, South Carolina and Mississippi, were Democratic upsets.";
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const x = share(e);
          const r = RACES.reduce((a, b) => (Math.abs(b.p - x) < Math.abs(a.p - x) ? b : a));
          show(X(r.p) / W, r.y / H, r.name, `${Math.round(r.p * 100)}% for the Democrat · ${r.dem ? "Democrat" : "Republican"} won · ${r.right ? "called" : "missed"}`);
        }}
        onPointerLeave={off}
      >
        <line className="hs-mid" x1={W / 2} x2={W / 2} y1="0" y2={H - 2} />
        <line className="hs-base" x1="0" x2={W} y1={H / 2} y2={H / 2} />
        {RACES.map((r, i) => (
          <circle
            key={r.name}
            className={`hs-dot ${r.dem ? "hs-1" : "hs-2"}${r.right ? "" : " hs-miss"}`}
            cx={X(r.p)}
            cy={r.y}
            r="4"
            style={{ ["--i" as string]: i }}
          />
        ))}
      </svg>
    );
    caption = (
      <>
        <i className="hs-key hs-key--1" /> Dem won <i className="hs-key hs-key--2" /> Rep won <i className="hs-key hs-key--miss" /> missed
      </>
    );
  }

  if (kind === "seats") {
    const lo = 44;
    const hi = 60;
    const X = (s: number) => 4 + ((s - lo) / (hi - lo)) * (W - 8);
    const [r0, r1] = FORECAST_SUMMARY.seatRange;
    const won = FORECAST_OUTCOME.demSeats;
    const med = FORECAST_SUMMARY.medianSeats;
    summary = `Our 80% range was ${r0} to ${r1} Democratic seats with ${med} the most likely. Democrats won ${won}.`;
    const parts = [
      { at: (r0 + r1) / 2, value: `${r0} to ${r1} seats`, label: "Our 80% range" },
      { at: med, value: `${med} seats`, label: "Our most likely outcome" },
      { at: won, value: `${won} seats`, label: "What Democrats won" },
      { at: FORECAST_SUMMARY.seatsNeeded, value: "51 seats", label: "Needed for control" },
    ];
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const s = lo + share(e) * (hi - lo);
          const p = parts.reduce((a, b) => (Math.abs(b.at - s) < Math.abs(a.at - s) ? b : a));
          show(X(p.at) / W, 0.3, p.value, p.label);
        }}
        onPointerLeave={off}
      >
        <line className="hs-base" x1="0" x2={W} y1="28" y2="28" />
        <rect className="hs-range" x={X(r0)} y="20" width={X(r1) - X(r0)} height="16" rx="4" />
        <line className="hs-ctrl" x1={X(51)} x2={X(51)} y1="10" y2="44" />
        <line className="hs-med" x1={X(med)} x2={X(med)} y1="17" y2="39" />
        <circle className="hs-dot hs-won" cx={X(won)} cy="28" r="5.5" />
        {[45, 50, 55, 60].map((s) => (
          <text key={s} className="hs-tick" x={X(s)} y={H - 1} textAnchor="middle">
            {s}
          </text>
        ))}
        <text className="hs-tick" x={X(51) + 3} y="9">
          51
        </text>
      </svg>
    );
    caption = (
      <>
        <i className="hs-key hs-key--range" /> 80% range <i className="hs-key hs-key--med" /> forecast <i className="hs-key hs-key--won" /> result
      </>
    );
  }

  if (kind === "bench") {
    const n = BENCH_DOSE_P1.length;
    const band = W / n;
    const bw = Math.min(22, band - 4);
    summary = "Dose-exact runs out of 96 in the bench's standard test, for each of the eight designs. The vacuum pick arm got all 96.";
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const i = Math.min(n - 1, Math.floor(share(e) * n));
          const d = BENCH_DOSE_P1[i];
          show((i + 0.5) / n, 1 - d.ok / d.n, `${d.ok} of ${d.n} dose-exact`, d.name);
        }}
        onPointerLeave={off}
      >
        <line className="hs-base" x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} />
        {BENCH_DOSE_P1.map((d, i) => {
          const h = (d.ok / d.n) * (H - 4);
          return (
            <path
              key={d.key}
              className={i === 0 ? "hs-bar hs-1" : "hs-bar hs-dim"}
              d={`M${i * band + (band - bw) / 2} ${H} v${-(h - 3)} q0 -3 3 -3 h${bw - 6} q3 0 3 3 v${h - 3} z`}
              style={{ ["--i" as string]: i }}
            />
          );
        })}
      </svg>
    );
    caption = <>Dose-exact runs of 96, by design. Best: the vacuum pick arm</>;
  }

  if (kind === "prizes") {
    const t0 = Date.parse("2024-09-01");
    const t1 = Date.parse("2027-01-01");
    const max = PRIZES[PRIZES.length - 1].total;
    const X = (t: number) => 3 + ((t - t0) / (t1 - t0)) * (W - 8);
    const Y = (v: number) => H - 4 - (v / max) * (H - 12);
    let d = `M3 ${Y(0)}`;
    for (const s of PRIZES) d += ` H${X(s.t).toFixed(1)} V${Y(s.total).toFixed(1)}`;
    d += ` H${W - 3}`;
    summary = "Prize money as it came in, from $500 in November 2024 to $5,050 in November 2026.";
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const x = 3 + share(e) * (W - 8);
          const s = PRIZES.reduce((a, b) => (Math.abs(X(b.t) - x) < Math.abs(X(a.t) - x) ? b : a));
          show(X(s.t) / W, Y(s.total) / H, `${usd(s.total)} total`, `${s.label}: +${usd(s.add)} (${s.names.join(", ")})`);
        }}
        onPointerLeave={off}
      >
        <line className="hs-base" x1="0" x2={W} y1={H - 3.5} y2={H - 3.5} />
        <path className="hs-area" d={`${d} V${H - 3.5} H3 Z`} />
        <path className="hs-line" d={d} pathLength={1} />
        {PRIZES.map((s) => (
          <circle key={s.t} className="hs-dot hs-1 hs-ring" cx={X(s.t)} cy={Y(s.total)} r="3.5" />
        ))}
      </svg>
    );
    caption = <>Running total, Nov 2024 to Nov 2026</>;
  }

  if (kind === "reddit") {
    summary = "Share of the same 10,360 items each method labels negative: transformer 69.8%, VADER 40.5%, TextBlob 21.5%.";
    chart = (
      <ol className="hs-rows">
        {NEG.map((m, i) => (
          <li key={m.label} style={{ ["--i" as string]: i }}>
            <span>{m.label}</span>
            <span className="hs-rows__track">
              <span className="hs-rows__bar" style={{ width: `${m.value}%` }} />
            </span>
            <b>{Math.round(m.value)}%</b>
          </li>
        ))}
      </ol>
    );
    caption = <>Share each method calls negative, same text</>;
  }

  if (kind === "roles") {
    const y0 = 2021;
    const y1 = 2027;
    const X = (t: number) => 2 + ((t - y0) / (y1 - y0)) * (W - 4);
    const row = (H - 10) / SPANS.length;
    summary = `${SPANS.length} roles since March 2021, from a data analytics internship in Doha to product manager for ProDose.`;
    chart = (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerMove={(e) => {
          const r = (e.currentTarget as Element).getBoundingClientRect();
          const i = Math.max(0, Math.min(SPANS.length - 1, Math.floor((((e.clientY - r.top) / r.height) * H) / row)));
          const s = SPANS[i];
          show(X((s.from + s.to) / 2) / W, (i * row) / H, s.org, `${s.title} · ${s.dates}`);
        }}
        onPointerLeave={off}
      >
        {SPANS.map((s, i) => (
          <rect
            key={s.org}
            className={s.talk ? "hs-span hs-2" : "hs-span hs-1"}
            x={X(s.from)}
            y={i * row + 1}
            width={Math.max(4, X(s.to) - X(s.from))}
            height={row - 2}
            rx="2"
            style={{ ["--i" as string]: i }}
          />
        ))}
        {[2021, 2023, 2025, 2027].map((y) => (
          <text key={y} className="hs-tick" x={X(y)} y={H - 1} textAnchor={y === 2021 ? "start" : y === 2027 ? "end" : "middle"}>
            {y}
          </text>
        ))}
      </svg>
    );
    caption = (
      <>
        <i className="hs-key hs-key--1" /> job <i className="hs-key hs-key--2" /> talk
      </>
    );
  }

  return (
    <div className="hs">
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
      <p className="hs-cap" aria-hidden="true">
        {caption}
      </p>

      <style jsx global>{`
        .hs {
          margin-top: auto;
          padding-top: 1rem;
        }
        /* Every chart keeps the same shape, so the ones in a row are the same
           height and fill their tile edge to edge. */
        .hs-plot {
          position: relative;
          aspect-ratio: 260 / 56;
        }
        .hs-plot svg {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
          cursor: crosshair;
        }
        .hs-base {
          stroke: var(--viz-grid);
          stroke-width: 1;
        }
        .hs-mid {
          stroke: rgb(255 255 255 / 0.2);
          stroke-width: 1;
        }
        .hs-tick {
          font-size: 9px;
          fill: var(--text-faint);
          font-family: var(--ui);
        }
        .hs-1 {
          fill: rgb(var(--viz-1));
        }
        .hs-2 {
          fill: rgb(var(--viz-2));
        }
        .hs-dim {
          fill: rgb(255 255 255 / 0.24);
        }
        .hs-dot {
          stroke: var(--void);
          stroke-width: 1.5;
          transform-box: fill-box;
          transform-origin: center;
        }
        .hs-miss {
          stroke: var(--text);
          stroke-width: 1.6;
        }
        .hs-ring {
          stroke-width: 2;
        }
        .hs-range {
          fill: rgb(var(--viz-2) / 0.35);
        }
        .hs-ctrl {
          stroke: rgb(255 255 255 / 0.3);
          stroke-width: 1;
        }
        .hs-med {
          stroke: rgb(var(--viz-2));
          stroke-width: 3;
          stroke-linecap: round;
        }
        .hs-won {
          fill: rgb(var(--viz-1));
          stroke-width: 2;
        }
        .hs-bar,
        .hs-span {
          transform-box: fill-box;
        }
        .hs-bar {
          transform-origin: center bottom;
        }
        .hs-span {
          transform-origin: left center;
        }
        .hs-area {
          fill: rgb(var(--viz-1) / 0.12);
        }
        .hs-line {
          fill: none;
          stroke: rgb(var(--viz-1));
          stroke-width: 2;
          stroke-linejoin: round;
        }
        .hs-rows {
          list-style: none;
          margin: 0;
          padding: 0;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .hs-rows li {
          display: grid;
          grid-template-columns: 5.6rem minmax(0, 1fr) 2.4rem;
          gap: 0.5rem;
          align-items: center;
          font-size: 0.75rem;
          color: var(--text-dim);
        }
        .hs-rows b {
          font-weight: 600;
          text-align: right;
          color: var(--text);
        }
        .hs-rows__track {
          height: 8px;
          border-radius: 0 4px 4px 0;
          background: rgb(255 255 255 / 0.05);
        }
        .hs-rows__bar {
          display: block;
          height: 100%;
          border-radius: 0 4px 4px 0;
          background: rgb(var(--viz-1));
          transform-origin: left center;
        }
        .hs-cap {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.3rem;
          min-height: 1.1rem;
          margin-top: 0.55rem;
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .hs-key {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .hs-key:not(:first-child) {
          margin-left: 0.4rem;
        }
        .hs-key--1 {
          background: rgb(var(--viz-1));
        }
        .hs-key--2 {
          background: rgb(var(--viz-2));
        }
        .hs-key--miss {
          box-shadow: inset 0 0 0 1.5px var(--text);
        }
        .hs-key--range {
          width: 14px;
          border-radius: 3px;
          background: rgb(var(--viz-2) / 0.45);
        }
        .hs-key--med {
          width: 3px;
          height: 10px;
          border-radius: 2px;
          background: rgb(var(--viz-2));
        }
        .hs-key--won {
          background: rgb(var(--viz-1));
        }

        @media (prefers-reduced-motion: no-preference) {
          [data-reveal="in"] .hs-dot {
            animation: hs-pop 0.45s var(--ease-spring) calc(0.95s + var(--i, 0) * 18ms) both;
          }
          [data-reveal="in"] .hs-bar {
            animation: hs-grow-y 0.6s var(--ease) calc(0.95s + var(--i) * 50ms) both;
          }
          [data-reveal="in"] .hs-span,
          [data-reveal="in"] .hs-rows__bar,
          [data-reveal="in"] .hs-range {
            animation: hs-grow-x 0.7s var(--ease) calc(1s + var(--i, 0) * 70ms) both;
          }
          [data-reveal="in"] .hs-line {
            stroke-dasharray: 1;
            animation: hs-draw 1.1s var(--ease) 1s both;
          }
          [data-reveal="in"] .hs-area {
            animation: hs-fade 0.5s var(--ease) 1.6s both;
          }
        }
        @keyframes hs-pop {
          from {
            scale: 0;
          }
        }
        @keyframes hs-grow-y {
          from {
            scale: 1 0;
          }
        }
        @keyframes hs-grow-x {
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

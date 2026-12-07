"use client";

import { PROJECTS } from "@/data/profile";
import { BENCH_DOSE_P1, REDDIT_FLOW } from "@/data/viz";

/* The classifier results, straight from the Reddit project's table. */
const CLASSIFIERS = (PROJECTS.find((p) => p.slug === "reddit-mental-health")?.table?.rows ?? []).map((r) => ({
  label: String(r[0]),
  acc: Number(r[1]),
  f1: Number(r[4]),
}));

/* One made-up session record for the Behavior stage, clearly labeled as an
   illustration: client data stays private. 1 = independent, 2 = prompted,
   0 = no response. */
const SESSIONS = [
  [2, 2, 0, 2, 1, 2, 2, 1, 0, 2],
  [2, 1, 2, 1, 1, 2, 1, 1, 2, 1],
  [1, 1, 2, 1, 1, 1, 1, 2, 1, 1],
];

/**
 * The chart beside each stage of the Behavior, Data, Model, Decision
 * pipeline. Three use real numbers from the projects on this site; the first
 * is a labeled illustration of how a therapy session gets recorded, because
 * the real records are private. Each one plays once when its stage comes up.
 */
export default function StageViz({ stage }: { stage: string }) {
  return (
    <>
      {chart(stage)}
      <style jsx global>{`
        .sv {
          margin: 0;
          padding: 1.25rem 1.3rem 1rem;
          border-radius: var(--radius);
          border: 1px solid var(--line);
          background: rgb(9 9 14 / 0.82);
          box-shadow: 0 30px 80px -40px rgb(var(--viz-2) / 0.6);
          backdrop-filter: blur(6px);
        }
        .sv figcaption b {
          display: block;
          font-size: 0.9375rem;
          font-weight: 600;
          color: var(--text);
        }
        .sv figcaption span {
          display: block;
          margin-top: 0.15rem;
          font-size: 0.8125rem;
          color: var(--text-faint);
        }
        .sv-src {
          margin-top: 0.9rem;
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .sv-legend {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem;
          margin-top: 0.8rem;
          font-size: 0.75rem;
          color: var(--text-dim);
        }
        .sv-key {
          display: inline-block;
          width: 9px;
          height: 9px;
          border-radius: 50%;
        }
        .sv-key:not(:first-child) {
          margin-left: 0.45rem;
        }
        .sv-key--1 {
          background: rgb(var(--viz-1));
        }
        .sv-key--2 {
          background: rgb(var(--viz-2));
        }
        .sv-key--0 {
          box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.4);
        }

        .sv-grid {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 1rem;
        }
        .sv-grid__row {
          display: grid;
          grid-template-columns: 4.6rem repeat(10, 1fr);
          gap: 4px;
          align-items: center;
        }
        .sv-grid__name {
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .sv-cell {
          aspect-ratio: 1;
          border-radius: 4px;
        }
        .sv-cell--1 {
          background: rgb(var(--viz-1));
        }
        .sv-cell--2 {
          background: rgb(var(--viz-2));
        }
        .sv-cell--0 {
          box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.3);
        }

        .sv-bars,
        .sv-dots {
          list-style: none;
          margin: 1rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .sv-bars--tight {
          gap: 0.35rem;
        }
        .sv-bars li,
        .sv-dots li {
          display: grid;
          grid-template-columns: minmax(6rem, 9rem) minmax(0, 1fr) 3.2rem;
          gap: 0.6rem;
          align-items: center;
        }
        .sv-bars__label {
          font-size: 0.75rem;
          line-height: 1.3;
          color: var(--text-dim);
        }
        .sv-bars__label em {
          display: block;
          font-style: normal;
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .sv-bars__track {
          height: 10px;
        }
        .sv-bars__bar {
          display: block;
          height: 100%;
          border-radius: 0 4px 4px 0;
          background: rgb(var(--viz-1));
          transform-origin: left center;
        }
        /* The decision chart: the design that came out on top keeps the
           color, the rest step back. */
        .sv-bars--tight li:not([data-best]) .sv-bars__bar {
          background: rgb(255 255 255 / 0.28);
        }
        .sv-bars--tight li[data-best] .sv-bars__label {
          color: var(--text);
        }
        .sv-bars__value {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text);
          text-align: right;
          font-variant-numeric: tabular-nums;
        }
        .sv-dots__track {
          position: relative;
          height: 16px;
          border-bottom: 1px solid var(--viz-grid);
        }
        .sv-dots__link {
          position: absolute;
          top: 50%;
          height: 2px;
          translate: 0 -50%;
          background: rgb(255 255 255 / 0.2);
        }
        .sv-dot {
          position: absolute;
          top: 50%;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          translate: -50% -50%;
          box-shadow: 0 0 0 2px rgb(9 9 14);
        }
        .sv-dot--1 {
          background: rgb(var(--viz-1));
        }
        .sv-dot--2 {
          background: rgb(var(--viz-2));
        }

        @media (prefers-reduced-motion: no-preference) {
          .sv {
            animation: sv-in 0.5s var(--ease) both;
          }
          .sv-cell {
            animation: sv-pop 0.35s var(--ease-spring) calc(0.15s + var(--i) * 22ms) both;
          }
          .sv-bars__bar {
            animation: sv-grow 0.8s var(--ease) calc(0.2s + var(--i) * 70ms) both;
          }
          .sv-dot {
            animation: sv-pop 0.45s var(--ease-spring) calc(0.25s + var(--i) * 110ms) both;
          }
        }
        @keyframes sv-in {
          from {
            opacity: 0;
            translate: 12px 0;
          }
        }
        @keyframes sv-pop {
          from {
            scale: 0;
          }
        }
        @keyframes sv-grow {
          from {
            scale: 0 1;
          }
        }
      `}</style>
    </>
  );
}

function chart(stage: string) {
  if (stage === "behavior") {
    return (
      <figure className="sv">
        <figcaption>
          <b>How a session gets recorded</b>
          <span>Illustration, not client data</span>
        </figcaption>
        <div className="sv-grid" role="img" aria-label="Three sessions of ten trials each, with more independent responses in each session.">
          {SESSIONS.map((row, s) => (
            <div key={s} className="sv-grid__row">
              <span className="sv-grid__name">Session {s + 1}</span>
              {row.map((v, t) => (
                <span key={t} className={`sv-cell sv-cell--${v}`} style={{ ["--i" as string]: s * 10 + t }} />
              ))}
            </div>
          ))}
        </div>
        <p className="sv-legend" aria-hidden="true">
          <i className="sv-key sv-key--1" /> independent <i className="sv-key sv-key--2" /> prompted <i className="sv-key sv-key--0" /> no response
        </p>
      </figure>
    );
  }

  if (stage === "data") {
    const max = REDDIT_FLOW.steps[0].value;
    return (
      <figure className="sv">
        <figcaption>
          <b>The Reddit study, step by step</b>
          <span>Rows at each stage of the pipeline</span>
        </figcaption>
        <ol className="sv-bars">
          {REDDIT_FLOW.steps.map((s, i) => (
            <li key={s.label} style={{ ["--i" as string]: i }}>
              <span className="sv-bars__label">
                {s.label}
                <em>{s.detail}</em>
              </span>
              <span className="sv-bars__track">
                <span className="sv-bars__bar" style={{ width: `${(s.value / max) * 100}%` }} />
              </span>
              <span className="sv-bars__value">{s.value.toLocaleString("en-US")}</span>
            </li>
          ))}
        </ol>
        <p className="sv-src">From the CSVs in reddit-mental-health-analysis</p>
      </figure>
    );
  }

  if (stage === "model") {
    const lo = 0.85;
    const hi = 0.93;
    const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
    return (
      <figure className="sv">
        <figcaption>
          <b>Three classifiers, same labels</b>
          <span>Where they agree tells you how much to trust them</span>
        </figcaption>
        <p className="sv-legend" aria-hidden="true">
          <i className="sv-key sv-key--1" /> accuracy <i className="sv-key sv-key--2" /> F1
        </p>
        <ol className="sv-dots">
          {CLASSIFIERS.map((c, i) => (
            <li key={c.label} style={{ ["--i" as string]: i }}>
              <span className="sv-bars__label">{c.label}</span>
              <span className="sv-dots__track" aria-label={`accuracy ${(c.acc * 100).toFixed(2)}%, F1 ${(c.f1 * 100).toFixed(2)}%`}>
                <span className="sv-dots__link" style={{ left: `${x(c.f1)}%`, width: `${x(c.acc) - x(c.f1)}%` }} />
                <span className="sv-dot sv-dot--2" style={{ left: `${x(c.f1)}%` }} />
                <span className="sv-dot sv-dot--1" style={{ left: `${x(c.acc)}%` }} />
              </span>
              <span className="sv-bars__value">{(c.acc * 100).toFixed(2)}%</span>
            </li>
          ))}
        </ol>
        <p className="sv-src">ml_model_results.csv · axis from 85% to 93%</p>
      </figure>
    );
  }

  /* decision */
  const best = BENCH_DOSE_P1[0];
  return (
    <figure className="sv">
      <figcaption>
        <b>How the eight designs did on the bench</b>
        <span>Dose-exact runs out of 96 in the bench&rsquo;s standard test</span>
      </figcaption>
      <ol className="sv-bars sv-bars--tight">
        {BENCH_DOSE_P1.map((d, i) => (
          <li key={d.key} data-best={d.key === best.key ? "" : undefined} style={{ ["--i" as string]: i }}>
            <span className="sv-bars__label">{d.name}</span>
            <span className="sv-bars__track">
              <span className="sv-bars__bar" style={{ width: `${(d.ok / d.n) * 100}%` }} />
            </span>
            <span className="sv-bars__value">{d.ok}</span>
          </li>
        ))}
      </ol>
      <p className="sv-src">The ProDose test bench, bench.json</p>

    </figure>
  );
}

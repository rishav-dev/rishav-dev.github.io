"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DATA from "@/data/analytics/reddit.json";

type Filter = keyof typeof DATA.filters;
const FILTERS = Object.keys(DATA.filters) as Filter[];
const B = DATA.bins;
const LABELS = ["negative", "neutral", "positive"] as const;

/** Bin edges as text: bin 12 of 20 on [-1, 1] is "0.2 to 0.3". */
const edge = (i: number) => (-1 + (2 * i) / B).toFixed(1).replace("-0.0", "0.0");
const pct = (n: number) => `${n.toFixed(1)}%`;

/** Animates a number to its new value, so filtering reads as a change. */
function useTween(value: number, ms = 450) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      setShown(value);
      from.current = value;
      return;
    }
    const a = from.current;
    let raf = 0;
    let t0 = 0;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / ms);
      const e = 1 - (1 - p) ** 3;
      setShown(a + (value - a) * e);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value, ms]);
  return shown;
}

/** A one-hue ramp from the surface up to the chart cyan, by share of the max. */
const ramp = (share: number) =>
  share <= 0 ? "transparent" : `color-mix(in oklab, rgb(var(--viz-1)) ${Math.round(14 + share * 86)}%, rgb(12 12 18))`;

interface Tip {
  x: number;
  y: number;
  value: string;
  label: string;
}

/**
 * An interactive look at the 10,360 scored items from the Reddit study.
 *
 * Pick a subreddit and every chart updates: how negative each sentiment
 * method thinks the text is, a joint density of VADER against TextBlob with
 * the two distributions on its edges, how often VADER and the transformer
 * agree, and the shape of each method's scores. All counted from the scored
 * CSVs in the repository.
 */
export default function RedditLab() {
  const [filter, setFilter] = useState<Filter>("All");
  const [tip, setTip] = useState<Tip | null>(null);
  const [cell, setCell] = useState<[number, number] | null>(null);
  const d = DATA.filters[filter];

  const n = useTween(d.n);
  const meanV = useTween(d.meanV);
  const meanT = useTween(d.meanT);

  const maxCell = useMemo(() => Math.max(...d.density.flat()), [d]);
  const maxV = Math.max(...d.histV);
  const maxT = Math.max(...d.histT);

  /* Log scale for the density, so the sparse corners still show. */
  const share = (c: number) => (c ? Math.log1p(c) / Math.log1p(maxCell) : 0);

  const neg = [
    { label: "Transformer", value: d.negH, note: "HuggingFace model" },
    { label: "VADER", value: d.negV, note: "rule-based lexicon" },
    { label: "TextBlob", value: d.negT, note: "pattern lexicon" },
  ];

  const agreeRows = LABELS.map((l) => {
    const r = d.vaderVsHf[l];
    return { label: l, neg: r.negative, pos: r.positive, total: r.negative + r.positive };
  });
  const agreeMax = Math.max(...agreeRows.flatMap((r) => [r.neg, r.pos]));
  const agreed = d.vaderVsHf.negative.negative + d.vaderVsHf.positive.positive;
  const compared = agreeRows.filter((r) => r.label !== "neutral").reduce((s, r) => s + r.total, 0);

  /* --- joint plot geometry (SVG units) --------------------------------- */
  const S = 300; // the square plot
  const M = 54; // marginal band
  const cs = S / B;

  const focusCell = (ty: number, vx: number) => {
    const c = d.density[ty][vx];
    setCell([ty, vx]);
    setTip({
      x: ((vx + 0.5) * cs) / (S + M + 8),
      y: (M + 8 + (B - ty - 0.5) * cs) / (S + M + 8 + 22),
      value: `${c.toLocaleString("en-US")} items`,
      label: `VADER ${edge(vx)} to ${edge(vx + 1)} · TextBlob ${edge(ty)} to ${edge(ty + 1)}`,
    });
  };

  return (
    <div className="rl">
      {/* --- controls + headline ------------------------------------------ */}
      <div className="rl-top">
        <div className="rl-filter" role="radiogroup" aria-label="Subreddit">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={filter === f}
              onClick={() => {
                setFilter(f);
                setTip(null);
                setCell(null);
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <dl className="rl-kpis">
          <div>
            <dt>Items</dt>
            <dd>{Math.round(n).toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt>Mean VADER</dt>
            <dd>{meanV.toFixed(3)}</dd>
          </div>
          <div>
            <dt>Mean TextBlob</dt>
            <dd>{meanT.toFixed(3)}</dd>
          </div>
          <div>
            <dt>VADER and transformer agree</dt>
            <dd>{pct((agreed / compared) * 100)}</dd>
          </div>
        </dl>
      </div>

      <div className="rl-grid">
        {/* --- joint density ------------------------------------------------ */}
        <figure className="rl-card rl-joint">
          <figcaption>
            <h4>VADER against TextBlob</h4>
            <p>Each cell counts items with that pair of scores. Along the edges, each method&rsquo;s own distribution. Darker cells hold fewer items (log scale).</p>
          </figcaption>
          <div
            className="rl-plot"
            tabIndex={0}
            role="group"
            aria-label="Joint density of VADER and TextBlob scores. Use the arrow keys to move between cells."
            onKeyDown={(e) => {
              const [ty, vx] = cell ?? [Math.floor(B / 2), Math.floor(B / 2)];
              const mv: Record<string, [number, number]> = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
              const m = mv[e.key];
              if (!m) return;
              e.preventDefault();
              focusCell(Math.max(0, Math.min(B - 1, ty + m[0])), Math.max(0, Math.min(B - 1, vx + m[1])));
            }}
            onBlur={() => {
              setTip(null);
              setCell(null);
            }}
          >
            <svg viewBox={`0 0 ${S + M + 8} ${S + M + 8 + 22}`} onPointerLeave={() => (setTip(null), setCell(null))}>
              {/* top marginal: VADER */}
              {d.histV.map((c, i) => {
                const h = (c / maxV) * (M - 6);
                return <rect key={`v${i}`} className="rl-marg" x={i * cs + 1} y={M - h} width={cs - 2} height={h} rx="1.5" />;
              })}
              {/* right marginal: TextBlob */}
              {d.histT.map((c, i) => {
                const w = (c / maxT) * (M - 6);
                return <rect key={`t${i}`} className="rl-marg rl-marg--2" x={S + 8} y={M + 8 + (B - 1 - i) * cs + 1} width={w} height={cs - 2} rx="1.5" />;
              })}
              <g transform={`translate(0 ${M + 8})`}>
                <rect className="rl-bg" x="0" y="0" width={S} height={S} />
                {d.density.map((row, ty) =>
                  row.map((c, vx) => (
                    <rect
                      key={`${ty}-${vx}`}
                      className="rl-cell"
                      data-on={cell && cell[0] === ty && cell[1] === vx ? "" : undefined}
                      x={vx * cs + 0.5}
                      y={(B - 1 - ty) * cs + 0.5}
                      width={cs - 1}
                      height={cs - 1}
                      rx="1.5"
                      style={{ fill: ramp(share(c)) }}
                      onPointerEnter={() => focusCell(ty, vx)}
                    />
                  )),
                )}
                <line className="rl-zero" x1={S / 2} x2={S / 2} y1="0" y2={S} />
                <line className="rl-zero" x1="0" x2={S} y1={S / 2} y2={S / 2} />
                <text className="rl-ax" x="0" y={S + 15}>
                  −1
                </text>
                <text className="rl-ax" x={S / 2} y={S + 15} textAnchor="middle">
                  VADER compound
                </text>
                <text className="rl-ax" x={S} y={S + 15} textAnchor="end">
                  +1
                </text>
              </g>
              <text className="rl-ax" transform={`translate(${S + M + 4} ${M + 8 + S / 2}) rotate(90)`} textAnchor="middle">
                TextBlob polarity
              </text>
            </svg>
            {tip && (
              <span className="vz-tip" style={{ left: `${tip.x * 100}%`, top: `${tip.y * 100}%` }}>
                <b>{tip.value}</b>
                {tip.label}
              </span>
            )}
          </div>
          <div className="rl-scale" aria-hidden="true">
            <span>1 item</span>
            <i />
            <span>{maxCell.toLocaleString("en-US")} items</span>
          </div>
        </figure>

        <div className="rl-side">
          {/* --- how negative ----------------------------------------------- */}
          <figure className="rl-card">
            <figcaption>
              <h4>How negative is it? Depends who you ask</h4>
              <p>Share of the same items each method labels negative</p>
            </figcaption>
            <ol className="rl-bars">
              {neg.map((b) => (
                <li key={b.label}>
                  <span className="rl-bars__label">
                    {b.label}
                    <em>{b.note}</em>
                  </span>
                  <span className="rl-bars__track">
                    <span className="rl-bars__bar" style={{ width: `${b.value}%` }} />
                  </span>
                  <span className="rl-bars__value">{pct(b.value)}</span>
                </li>
              ))}
            </ol>
          </figure>

          {/* --- agreement matrix ------------------------------------------- */}
          <figure className="rl-card">
            <figcaption>
              <h4>VADER against the transformer</h4>
              <p>Rows are VADER&rsquo;s label, columns the transformer&rsquo;s. The off-diagonal is where they disagree.</p>
            </figcaption>
            <table className="rl-matrix">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">VADER label</span>
                  </th>
                  <th scope="col">Transformer: negative</th>
                  <th scope="col">Transformer: positive</th>
                </tr>
              </thead>
              <tbody>
                {agreeRows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">VADER {r.label}</th>
                    {[
                      { v: r.neg, agree: r.label === "negative" },
                      { v: r.pos, agree: r.label === "positive" },
                    ].map((c, i) => (
                      <td
                        key={i}
                        data-agree={r.label === "neutral" ? undefined : c.agree ? "yes" : "no"}
                        style={{ background: ramp(c.v / agreeMax) }}
                      >
                        <b>{c.v.toLocaleString("en-US")}</b>
                        <span>{pct((c.v / Math.max(1, r.total)) * 100)} of row</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        </div>

        {/* --- distributions, small multiples -------------------------------- */}
        <figure className="rl-card rl-multi">
          <figcaption>
            <h4>The shape of each method&rsquo;s scores</h4>
            <p>Same items, same axis from −1 to +1. The transformer is confident and splits in two; the lexicons pile up near zero.</p>
          </figcaption>
          <div className="rl-multi__row">
            {[
              { label: "VADER compound", hist: d.histV },
              { label: "TextBlob polarity", hist: d.histT },
              { label: "Transformer, signed confidence", hist: d.histH },
            ].map((h) => {
              const max = Math.max(...h.hist);
              return (
                <div key={h.label} className="rl-mini">
                  <p>{h.label}</p>
                  <svg viewBox="0 0 200 70" role="img" aria-label={`${h.label} distribution`}>
                    <line className="rl-zero" x1="100" x2="100" y1="0" y2="62" />
                    {h.hist.map((c, i) => {
                      const hh = (c / max) * 58;
                      return (
                        <rect key={i} className="rl-hist" x={i * 10 + 1} y={62 - hh} width="8" height={hh} rx="1.5">
                          <title>{`${edge(i)} to ${edge(i + 1)}: ${c.toLocaleString("en-US")}`}</title>
                        </rect>
                      );
                    })}
                    <line className="rl-base" x1="0" x2="200" y1="62.5" y2="62.5" />
                    <text className="rl-ax" x="0" y="70">
                      −1
                    </text>
                    <text className="rl-ax" x="100" y="70" textAnchor="middle">
                      0
                    </text>
                    <text className="rl-ax" x="200" y="70" textAnchor="end">
                      +1
                    </text>
                  </svg>
                </div>
              );
            })}
          </div>
        </figure>
      </div>

      <p className="rl-src">
        Source:{" "}
        <a href="https://github.com/rishav-dev/reddit-mental-health-analysis" target="_blank" rel="noreferrer">
          reddit_*_with_sentiment.csv<span aria-hidden="true"> ↗</span>
        </a>{" "}
        · {DATA.filters.All.n.toLocaleString("en-US")} items: {DATA.filters.All.kinds.comment.toLocaleString("en-US")} comments,{" "}
        {DATA.filters.All.kinds.post} posts and {DATA.filters.All.kinds.timestamped} timestamped posts
      </p>

      <style jsx global>{`
        .rl {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-top: 1rem;
        }
        .rl-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem 1.5rem;
        }
        .rl-filter {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
          padding: 0.3rem;
          border-radius: 0.8rem;
          border: 1px solid var(--line);
          background: rgb(255 255 255 / 0.03);
        }
        .rl-filter button {
          padding: 0.4rem 0.75rem;
          border-radius: 0.55rem;
          font-size: 0.8125rem;
          color: var(--text-dim);
          transition:
            background-color 0.2s var(--ease),
            color 0.2s var(--ease),
            box-shadow 0.2s var(--ease);
        }
        .rl-filter button:hover {
          color: var(--text);
        }
        .rl-filter button[aria-checked="true"] {
          color: var(--text);
          background: rgb(var(--viz-1) / 0.2);
          box-shadow: inset 0 0 0 1px rgb(var(--viz-1) / 0.7);
        }
        .rl-filter button:focus-visible,
        .rl-plot:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 2px;
        }
        .rl-kpis {
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem;
          margin: 0;
        }
        .rl-kpis dt {
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .rl-kpis dd {
          margin: 0.1rem 0 0;
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.375rem;
          letter-spacing: -0.015em;
          color: var(--text);
        }

        .rl-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
          gap: 0.75rem;
        }
        .rl-card {
          margin: 0;
          padding: 1.1rem 1.2rem;
          border-radius: 0.8rem;
          border: 1px solid var(--line);
          background: rgb(255 255 255 / 0.02);
        }
        .rl-card h4 {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text);
        }
        .rl-card figcaption p {
          margin-top: 0.2rem;
          font-size: 0.75rem;
          line-height: 1.45;
          color: var(--text-faint);
        }
        .rl-side {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .rl-multi {
          grid-column: 1 / -1;
        }

        .rl-plot {
          position: relative;
          margin-top: 0.8rem;
          border-radius: 0.4rem;
        }
        .rl-plot svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
        }
        .rl-bg {
          fill: rgb(255 255 255 / 0.015);
        }
        .rl-cell {
          transition:
            fill 0.45s var(--ease),
            stroke 0.1s;
          stroke: transparent;
          stroke-width: 1.5;
        }
        .rl-cell[data-on] {
          stroke: var(--text);
        }
        .rl-marg {
          fill: rgb(var(--viz-1));
          transition:
            height 0.45s var(--ease),
            y 0.45s var(--ease),
            width 0.45s var(--ease);
        }
        .rl-marg--2 {
          fill: rgb(var(--viz-2));
        }
        .rl-zero {
          stroke: rgb(255 255 255 / 0.22);
          stroke-width: 1;
        }
        .rl-base {
          stroke: var(--viz-grid);
        }
        .rl-ax {
          font-size: 9.5px;
          fill: var(--text-faint);
          font-family: var(--ui);
        }
        .rl-scale {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.6rem;
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .rl-scale i {
          flex: 1;
          max-width: 10rem;
          height: 6px;
          border-radius: 3px;
          background: linear-gradient(90deg, color-mix(in oklab, rgb(var(--viz-1)) 14%, rgb(12 12 18)), rgb(var(--viz-1)));
        }

        .rl-bars {
          list-style: none;
          margin: 0.9rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }
        .rl-bars li {
          display: grid;
          grid-template-columns: 7.5rem minmax(0, 1fr) 3.4rem;
          gap: 0.6rem;
          align-items: center;
        }
        .rl-bars__label {
          font-size: 0.8125rem;
          line-height: 1.25;
          color: var(--text-dim);
        }
        .rl-bars__label em {
          display: block;
          font-style: normal;
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .rl-bars__track {
          height: 12px;
          border-radius: 0 4px 4px 0;
          background: rgb(255 255 255 / 0.04);
        }
        .rl-bars__bar {
          display: block;
          height: 100%;
          border-radius: 0 4px 4px 0;
          background: rgb(var(--viz-1));
          transition: width 0.55s var(--ease);
        }
        .rl-bars__value {
          font-size: 0.8125rem;
          font-weight: 600;
          text-align: right;
          color: var(--text);
          font-variant-numeric: tabular-nums;
        }

        .rl-matrix {
          width: 100%;
          margin-top: 0.9rem;
          border-collapse: separate;
          border-spacing: 3px;
          font-size: 0.75rem;
        }
        .rl-matrix th {
          font-weight: 500;
          color: var(--text-faint);
          text-align: left;
          padding: 0 0.3rem;
        }
        .rl-matrix thead th {
          padding-bottom: 0.2rem;
        }
        .rl-matrix td {
          padding: 0.55rem 0.6rem;
          border-radius: 6px;
          transition: background-color 0.45s var(--ease);
        }
        .rl-matrix td b {
          display: block;
          font-size: 0.9375rem;
          color: var(--text);
          text-shadow: 0 1px 2px rgb(0 0 0 / 0.5);
        }
        .rl-matrix td span {
          color: var(--text);
          opacity: 0.75;
        }
        .rl-matrix td[data-agree="no"] {
          box-shadow: inset 0 0 0 1.5px rgb(var(--viz-2));
        }

        .rl-multi__row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.25rem;
          margin-top: 0.8rem;
        }
        .rl-mini p {
          font-size: 0.75rem;
          color: var(--text-dim);
          margin-bottom: 0.3rem;
        }
        .rl-mini svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
        }
        .rl-hist {
          fill: rgb(var(--viz-1));
          transition:
            height 0.45s var(--ease),
            y 0.45s var(--ease);
        }
        .rl-hist:hover {
          fill: rgb(var(--cyan));
        }

        .rl-src {
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .rl-src a {
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: var(--text-dim);
          border-bottom: 1px solid var(--line-strong);
        }

        @media (max-width: 900px) {
          .rl-grid,
          .rl-multi__row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FORECAST_RACES, FORECAST_SUMMARY } from "@/data/senateForecast";

/* --- math ----------------------------------------------------------------- */

/** A seeded generator, so the same setting always draws the same runs. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r: () => number) {
  const u = Math.max(1e-12, r());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}
const logit = (p: number) => Math.log(p / (1 - p));
const expit = (x: number) => 1 / (1 + Math.exp(-x));
/** Standard normal CDF (Abramowitz and Stegun 7.1.26). */
function phi(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

/* --- 1. Monte Carlo --------------------------------------------------------- */

const RUNS = 20000;
const PROBS = FORECAST_RACES.map((r) => Math.min(0.9999, Math.max(0.0001, r.demProb)));

function simulate(sigma: number) {
  const r = rng(2026);
  const counts = new Map<number, number>();
  let control = 0;
  const seats: number[] = [];
  for (let i = 0; i < RUNS; i++) {
    const shock = sigma * gauss(r);
    let s = FORECAST_SUMMARY.demHoldovers;
    for (const p of PROBS) if (r() < expit(logit(p) + shock)) s++;
    counts.set(s, (counts.get(s) ?? 0) + 1);
    if (s >= FORECAST_SUMMARY.seatsNeeded) control++;
    seats.push(s);
  }
  seats.sort((a, b) => a - b);
  return {
    counts,
    control: control / RUNS,
    median: seats[RUNS / 2],
    lo: seats[Math.floor(RUNS * 0.1)],
    hi: seats[Math.floor(RUNS * 0.9)],
  };
}

function MonteCarlo() {
  const [sigma, setSigma] = useState(0.5);
  /* Run in the browser only: floating-point results can differ by a hair
     between the server and the browser, and the chart must match exactly. */
  const [sim, setSim] = useState<ReturnType<typeof simulate> | null>(null);
  useEffect(() => setSim(simulate(sigma)), [sigma]);
  const xs = Array.from({ length: 27 }, (_, i) => 40 + i); // 40 to 66 seats
  const max = sim ? Math.max(...xs.map((x) => sim.counts.get(x) ?? 0)) : 0;
  /* Drawn at its real width, so the axis text stays 11px however wide the
     card gets. */
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(520);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 190;
  const bw = W / xs.length;
  const [on, setOn] = useState<number | null>(null);

  return (
    <article className="me-card me-card--wide">
      <header>
        <p className="me-tags">
          <span>Monte Carlo simulation</span>
          <span>Probability</span>
          <span>Uncertainty</span>
        </p>
        <h3>Run the Senate election 20,000 times</h3>
        <p>
          Each run draws every race from the forecast&rsquo;s published chance. The slider adds a shared national swing, so states
          move together the way real elections do. With no swing the outcomes cancel out and the result looks far too certain.
        </p>
      </header>

      <div className="me-mc">
        <div className="me-controls">
          <label htmlFor="me-sigma">
            How much states move together <b>{sigma.toFixed(2)}</b>
          </label>
          <input
            id="me-sigma"
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={sigma}
            aria-valuetext={`${sigma.toFixed(2)} on the log-odds scale`}
            onChange={(e) => setSigma(Number(e.target.value))}
            style={{ ["--p" as string]: `${(sigma / 1.5) * 100}%` }}
          />
          <div className="me-ticks" aria-hidden="true">
            <span>Independent</span>
            <span>Strongly linked</span>
          </div>
          <dl className="me-stats" aria-live="polite">
            <div>
              <dt>Democrats win control</dt>
              <dd>{sim ? `${(sim.control * 100).toFixed(1)}%` : "…"}</dd>
            </div>
            <div>
              <dt>Most likely seats</dt>
              <dd>{sim ? sim.median : "…"}</dd>
            </div>
            <div>
              <dt>80% of runs</dt>
              <dd>{sim ? `${sim.lo} to ${sim.hi}` : "…"}</dd>
            </div>
          </dl>
          <p className="me-note">
            The team&rsquo;s full model, which also links states by region: {(FORECAST_SUMMARY.demControl * 100).toFixed(1)}%,{" "}
            {FORECAST_SUMMARY.medianSeats} seats, {FORECAST_SUMMARY.seatRange[0]} to {FORECAST_SUMMARY.seatRange[1]}. This is a
            simplified re-run, and it counts independents with Democrats.
          </p>
        </div>

        <div className="me-plot" ref={box} onPointerLeave={() => setOn(null)}>
          <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={`Distribution of Democratic seats across ${RUNS.toLocaleString("en-US")} runs`}>
            <rect className="me-zone" x={(FORECAST_SUMMARY.seatsNeeded - 40) * bw} y="0" width={W - (FORECAST_SUMMARY.seatsNeeded - 40) * bw} height={H} />
            {xs.map((x, i) => {
              const c = sim?.counts.get(x) ?? 0;
              const h = max ? (c / max) * (H - 8) : 0;
              return (
                <rect
                  key={x}
                  className={x >= FORECAST_SUMMARY.seatsNeeded ? "me-bar me-bar--d" : "me-bar"}
                  data-on={on === x ? "" : undefined}
                  x={i * bw + 1}
                  y={H - h}
                  width={bw - 2}
                  height={h}
                  rx="2"
                  onPointerEnter={() => setOn(x)}
                />
              );
            })}
            <line className="me-line" x1={(FORECAST_SUMMARY.seatsNeeded - 40) * bw} x2={(FORECAST_SUMMARY.seatsNeeded - 40) * bw} y1="0" y2={H} />
            <text className="me-ax" x={(FORECAST_SUMMARY.seatsNeeded - 40) * bw + 5} y="11">
              51 for control
            </text>
            {xs.filter((x) => x % 5 === 0).map((x) => (
              <text key={x} className="me-ax" x={(x - 40) * bw + bw / 2} y={H + 16} textAnchor="middle">
                {x}
              </text>
            ))}
          </svg>
          {sim && on !== null && (
            <span className="vz-tip" style={{ left: `${(((on - 40) * bw + bw / 2) / W) * 100}%`, top: "8%" }}>
              <b>{(((sim.counts.get(on) ?? 0) / RUNS) * 100).toFixed(1)}% of runs</b>
              {on} Democratic seats
            </span>
          )}
          <p className="me-axis-label">Democratic seats after the election</p>
        </div>
      </div>
    </article>
  );
}

/* --- 2. Regression ----------------------------------------------------------- */

const POINTS = FORECAST_RACES.map((r) => ({ name: r.state, polls: r.polls, width: r.high - r.low }));

function fit(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b) / n;
  const my = ys.reduce((a, b) => a + b) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  const b = sxy / sxx;
  const a = my - b * mx;
  const sse = ys.reduce((s, y, i) => s + (y - (a + b * xs[i])) ** 2, 0);
  const se = Math.sqrt(sse / (n - 2) / sxx);
  return { a, b, r2: 1 - sse / syy, se };
}

function Regression() {
  const [log, setLog] = useState(true);
  const [on, setOn] = useState<number | null>(null);
  const tx = (p: number) => (log ? Math.log1p(p) : p);
  const m = useMemo(() => fit(POINTS.map((p) => tx(p.polls)), POINTS.map((p) => p.width)), [log]);
  const W = 520;
  const H = 220;
  const xMax = tx(90);
  const yMax = 45;
  const X = (v: number) => 30 + (v / xMax) * (W - 40);
  const Y = (v: number) => H - (v / yMax) * (H - 10);
  const line = Array.from({ length: 40 }, (_, i) => (i / 39) * xMax).map((v, i) => `${i ? "L" : "M"}${X(v).toFixed(1)} ${Y(m.a + m.b * v).toFixed(1)}`).join(" ");
  const p = on === null ? null : POINTS[on];

  return (
    <article className="me-card">
      <header>
        <p className="me-tags">
          <span>Regression</span>
          <span>Statistical inference</span>
        </p>
        <h3>More polls, less uncertainty. By how much?</h3>
        <p>
          A least-squares fit, computed as you watch, of how wide the forecast&rsquo;s 80% range was in each state against how many
          polls it had. Switch the scale and the fit is recomputed.
        </p>
      </header>
      <div className="me-switch" role="radiogroup" aria-label="Scale for the number of polls">
        <button type="button" role="radio" aria-checked={!log} onClick={() => setLog(false)}>
          Polls
        </button>
        <button type="button" role="radio" aria-checked={log} onClick={() => setLog(true)}>
          log(1 + polls)
        </button>
      </div>
      <div className="me-plot" onPointerLeave={() => setOn(null)}>
        <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={`Scatter of range width against polls, fitted slope ${m.b.toFixed(2)}, R squared ${m.r2.toFixed(2)}`}>
          {[0, 15, 30, 45].map((t) => (
            <g key={t}>
              <line className="me-grid" x1="30" x2={W - 10} y1={Y(t)} y2={Y(t)} />
              <text className="me-ax" x="24" y={Y(t) + 4} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          <path className="me-fit" d={line} />
          {POINTS.map((pt, i) => (
            <circle
              key={pt.name}
              className="me-pt"
              data-on={on === i ? "" : undefined}
              cx={Number(X(tx(pt.polls)).toFixed(2))}
              cy={Number(Y(pt.width).toFixed(2))}
              r="5"
              onPointerEnter={() => setOn(i)}
            />
          ))}
          {(log ? [0, 1, 5, 20, 80] : [0, 20, 40, 60, 80]).map((t) => (
            <text key={t} className="me-ax" x={X(tx(t))} y={H + 16} textAnchor="middle">
              {t}
            </text>
          ))}
        </svg>
        {p && on !== null && (
          <span className="vz-tip" style={{ left: `${(X(tx(p.polls)) / W) * 100}%`, top: `${(Y(p.width) / (H + 24)) * 100}%` }}>
            <b>{p.width.toFixed(1)} points wide</b>
            {p.name}, {p.polls} polls
          </span>
        )}
        <p className="me-axis-label">Polls in the state{log ? " (log scale)" : ""} · width of the 80% range in points</p>
      </div>
      <dl className="me-stats" aria-live="polite">
        <div>
          <dt>Slope</dt>
          <dd>
            {m.b.toFixed(2)} <small>± {(1.96 * m.se).toFixed(2)}</small>
          </dd>
        </div>
        <div>
          <dt>R²</dt>
          <dd>{m.r2.toFixed(2)}</dd>
        </div>
        <div>
          <dt>States</dt>
          <dd>{POINTS.length}</dd>
        </div>
      </dl>
    </article>
  );
}

/* --- 3. A/B test -------------------------------------------------------------- */

function abTest(nA: number, cA: number, nB: number, cB: number) {
  const pA = cA / nA;
  const pB = cB / nB;
  const pool = (cA + cB) / (nA + nB);
  const z = (pB - pA) / Math.sqrt(pool * (1 - pool) * (1 / nA + 1 / nB));
  const p = 2 * (1 - phi(Math.abs(z)));
  const se = Math.sqrt((pA * (1 - pA)) / nA + (pB * (1 - pB)) / nB);
  const diff = pB - pA;
  /* Visitors per arm to detect this lift with 80% power at 5%. */
  const need = diff ? Math.ceil(((1.959964 + 0.841621) ** 2 * (pA * (1 - pA) + pB * (1 - pB))) / diff ** 2) : Infinity;
  return { pA, pB, z, p, diff, lo: diff - 1.959964 * se, hi: diff + 1.959964 * se, need, sA: Math.sqrt((pA * (1 - pA)) / nA), sB: Math.sqrt((pB * (1 - pB)) / nB) };
}

function ABTest() {
  const [v, setV] = useState({ nA: 4800, cA: 288, nB: 4750, cB: 342 });
  const ok = v.nA > 0 && v.nB > 0 && v.cA >= 0 && v.cB >= 0 && v.cA <= v.nA && v.cB <= v.nB && v.cA + v.cB > 0;
  const r = ok ? abTest(v.nA, v.cA, v.nB, v.cB) : null;
  const field = (k: keyof typeof v, label: string) => (
    <label className="me-field">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={v[k]}
        onChange={(e) => setV({ ...v, [k]: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
      />
    </label>
  );

  /* The two sampling distributions, drawn on a shared rate axis. */
  const curve = (mu: number, s: number, lo: number, hi: number) => {
    const W = 520;
    const H = 110;
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = lo + ((hi - lo) * i) / 80;
      const y = Math.exp(-0.5 * ((x - mu) / s) ** 2);
      pts.push(`${i ? "L" : "M"}${((i / 80) * W).toFixed(1)} ${(H - y * (H - 8)).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const lo = r ? Math.max(0, Math.min(r.pA - 4 * r.sA, r.pB - 4 * r.sB)) : 0;
  const hi = r ? Math.min(1, Math.max(r.pA + 4 * r.sA, r.pB + 4 * r.sB)) : 1;
  const sig = r && r.p < 0.05;

  return (
    <article className="me-card">
      <header>
        <p className="me-tags">
          <span>A/B testing</span>
          <span>Hypothesis testing</span>
          <span>Customer analytics</span>
        </p>
        <h3>Did the change actually work?</h3>
        <p>A two-proportion test with a 95% confidence interval and the sample size you&rsquo;d need. The numbers are an example; type your own.</p>
      </header>
      <div className="me-ab">
        <fieldset>
          <legend>A, the control</legend>
          {field("nA", "Visitors")}
          {field("cA", "Conversions")}
        </fieldset>
        <fieldset>
          <legend>B, the change</legend>
          {field("nB", "Visitors")}
          {field("cB", "Conversions")}
        </fieldset>
      </div>
      {r ? (
        <>
          <div className="me-plot">
            <svg viewBox="0 0 520 124" role="img" aria-label={`Conversion rate ${(r.pA * 100).toFixed(2)}% for A and ${(r.pB * 100).toFixed(2)}% for B`}>
              <path className="me-curve me-curve--a" d={curve(r.pA, r.sA, lo, hi)} />
              <path className="me-curve me-curve--b" d={curve(r.pB, r.sB, lo, hi)} />
              <text className="me-ax" x="0" y="122">
                {(lo * 100).toFixed(1)}%
              </text>
              <text className="me-ax" x="520" y="122" textAnchor="end">
                {(hi * 100).toFixed(1)}%
              </text>
            </svg>
            <p className="me-legend" aria-hidden="true">
              <i className="me-key me-key--a" /> A {(r.pA * 100).toFixed(2)}% <i className="me-key me-key--b" /> B {(r.pB * 100).toFixed(2)}%
            </p>
          </div>
          <dl className="me-stats" aria-live="polite">
            <div>
              <dt>Lift</dt>
              <dd>
                {r.diff >= 0 ? "+" : ""}
                {(r.diff * 100).toFixed(2)} pts <small>({r.pA ? ((r.diff / r.pA) * 100).toFixed(1) : "n/a"}%)</small>
              </dd>
            </div>
            <div>
              <dt>95% interval</dt>
              <dd>
                {(r.lo * 100).toFixed(2)} to {(r.hi * 100).toFixed(2)} pts
              </dd>
            </div>
            <div>
              <dt>p-value</dt>
              <dd>{r.p < 0.0001 ? "< 0.0001" : r.p.toFixed(4)}</dd>
            </div>
          </dl>
          <p className={sig ? "me-verdict me-verdict--yes" : "me-verdict"}>
            {sig
              ? `Significant at 5%. The interval doesn't include zero.`
              : `Not significant at 5%. You'd need about ${Number.isFinite(r.need) ? r.need.toLocaleString("en-US") : "infinitely many"} visitors per arm to detect a lift this size 80% of the time.`}
          </p>
        </>
      ) : (
        <p className="me-verdict">Conversions can&rsquo;t be more than visitors, and there needs to be at least one.</p>
      )}
    </article>
  );
}

/**
 * Methods, live.
 *
 * The methods on the resume, running in the browser instead of being listed:
 * a Monte Carlo re-run and a regression on the published Senate forecast, and
 * a working A/B test. Each card is tagged with the skills it shows.
 */
export default function Methods() {
  return (
    <section className="me" id="methods" aria-labelledby="me-title">
      <div className="shell">
        <header className="me__head" data-reveal>
          <p className="t-label">Methods, live</p>
          <h2 className="t-section" id="me-title">
            Don&rsquo;t take the skills list on faith.
          </h2>
          <p className="t-body">
            The methods from my resume, running in your browser. The first two use the published numbers from our Senate forecast,
            and the third is a calculator you can try with your own data.
          </p>
        </header>

        <div className="me__grid" data-reveal>
          <MonteCarlo />
          <Regression />
          <ABTest />
        </div>
      </div>

      <style jsx global>{`
        .me {
          padding-block: clamp(5rem, 12vh, 8rem) clamp(2rem, 6vh, 4rem);
          border-top: 1px solid var(--line);
        }
        .me__head {
          max-width: 46rem;
        }
        .me__head .t-section {
          margin-top: 1.25rem;
        }
        .me__head .t-body {
          margin-top: 1.25rem;
        }
        .me__grid {
          margin-top: clamp(2rem, 5vh, 3rem);
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
        }
        .me-card {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 1.5rem;
          border-radius: var(--radius);
          border: 1px solid var(--line);
          background:
            radial-gradient(90% 70% at 100% 0%, rgb(var(--viz-2) / 0.1), transparent 60%),
            linear-gradient(180deg, rgb(255 255 255 / 0.035), rgb(255 255 255 / 0.01));
        }
        .me-card--wide {
          grid-column: 1 / -1;
        }
        .me-card h3 {
          margin-top: 0.6rem;
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.375rem;
          letter-spacing: -0.015em;
        }
        .me-card header > p:last-child {
          margin-top: 0.4rem;
          font-size: 0.9rem;
          line-height: 1.6;
          color: var(--text-dim);
          max-width: 46rem;
        }
        .me-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
        }
        .me-tags span {
          padding: 0.15rem 0.55rem;
          border-radius: 99px;
          border: 1px solid rgb(var(--cyan) / 0.45);
          font-size: 0.6875rem;
          font-weight: 500;
          color: rgb(var(--cyan));
        }

        .me-mc {
          display: grid;
          grid-template-columns: minmax(15rem, 22rem) minmax(0, 1fr);
          gap: 2rem;
          align-items: start;
        }
        .me-controls label {
          display: flex;
          justify-content: space-between;
          font-size: 0.8125rem;
          color: var(--text-dim);
        }
        .me-controls label b {
          font-family: var(--mono);
          font-weight: 500;
          color: var(--text);
        }
        .me-controls input[type="range"] {
          appearance: none;
          width: 100%;
          height: 2.25rem;
          margin: 0.25rem 0 0;
          background: transparent;
          cursor: pointer;
        }
        .me-controls input[type="range"]::-webkit-slider-runnable-track {
          height: 6px;
          border-radius: 99px;
          background:
            linear-gradient(90deg, rgb(var(--indigo)), rgb(var(--cyan))) 0 0 / var(--p) 100% no-repeat,
            rgb(255 255 255 / 0.14);
        }
        .me-controls input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          margin-top: -7px;
          border-radius: 50%;
          border: 3px solid #050509;
          background: rgb(var(--cyan));
          box-shadow: 0 0 0 1px rgb(var(--cyan)), 0 0 16px rgb(var(--cyan) / 0.6);
        }
        .me-controls input[type="range"]::-moz-range-track {
          height: 6px;
          border-radius: 99px;
          background: rgb(255 255 255 / 0.14);
        }
        .me-controls input[type="range"]::-moz-range-progress {
          height: 6px;
          border-radius: 99px;
          background: linear-gradient(90deg, rgb(var(--indigo)), rgb(var(--cyan)));
        }
        .me-controls input[type="range"]::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 3px solid #050509;
          background: rgb(var(--cyan));
        }
        .me-controls input[type="range"]:focus-visible,
        .me-switch button:focus-visible,
        .me-field input:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 3px;
        }
        .me-ticks {
          display: flex;
          justify-content: space-between;
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .me-stats {
          display: flex;
          flex-wrap: wrap;
          gap: 1.25rem 2rem;
          margin: 1rem 0 0;
        }
        .me-stats dt {
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .me-stats dd {
          margin: 0.15rem 0 0;
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.5rem;
          letter-spacing: -0.015em;
          color: var(--text);
        }
        .me-stats small {
          font-family: var(--ui);
          font-size: 0.75rem;
          font-weight: 400;
          color: var(--text-faint);
        }
        .me-note {
          margin-top: 1rem;
          font-size: 0.8125rem;
          line-height: 1.55;
          color: var(--text-faint);
        }

        .me-plot {
          position: relative;
        }
        .me-plot svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
        }
        .me-axis-label {
          margin-top: 0.3rem;
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .me-zone {
          fill: rgb(var(--viz-1) / 0.06);
        }
        .me-bar {
          fill: rgb(var(--viz-2));
          transition:
            y 0.35s var(--ease),
            height 0.35s var(--ease),
            opacity 0.15s;
        }
        .me-bar--d {
          fill: rgb(var(--viz-1));
        }
        .me-plot svg:hover .me-bar:not([data-on]) {
          opacity: 0.6;
        }
        .me-line {
          stroke: var(--text);
          stroke-width: 1.5;
        }
        .me-ax {
          font-size: 11px;
          fill: var(--text-faint);
          font-family: var(--ui);
          font-variant-numeric: tabular-nums;
        }
        .me-grid {
          stroke: var(--viz-grid);
        }
        .me-fit {
          fill: none;
          stroke: rgb(var(--viz-2));
          stroke-width: 2.5;
          stroke-linecap: round;
          transition: d 0.4s var(--ease);
        }
        .me-pt {
          fill: rgb(var(--viz-1));
          stroke: rgb(12 12 18);
          stroke-width: 2;
          transition:
            cx 0.5s var(--ease),
            r 0.15s;
        }
        .me-pt[data-on] {
          r: 7;
        }

        .me-switch {
          display: inline-flex;
          align-self: flex-start;
          gap: 0.25rem;
          padding: 0.25rem;
          border-radius: 0.6rem;
          border: 1px solid var(--line);
        }
        .me-switch button {
          padding: 0.3rem 0.7rem;
          border-radius: 0.45rem;
          font-size: 0.75rem;
          font-family: var(--mono);
          color: var(--text-faint);
        }
        .me-switch button[aria-checked="true"] {
          color: var(--text);
          background: rgb(var(--viz-1) / 0.2);
          box-shadow: inset 0 0 0 1px rgb(var(--viz-1) / 0.7);
        }

        .me-ab {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .me-ab fieldset {
          margin: 0;
          padding: 0.75rem;
          border-radius: 0.7rem;
          border: 1px solid var(--line);
        }
        .me-ab legend {
          padding: 0 0.3rem;
          font-size: 0.75rem;
          color: var(--text-dim);
        }
        .me-field {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          color: var(--text-faint);
        }
        .me-field + .me-field {
          margin-top: 0.4rem;
        }
        .me-field input {
          width: 6.5rem;
          padding: 0.35rem 0.5rem;
          border-radius: 0.45rem;
          border: 1px solid var(--line-strong);
          background: rgb(0 0 0 / 0.3);
          color: var(--text);
          font: inherit;
          font-variant-numeric: tabular-nums;
          text-align: right;
        }
        .me-curve {
          stroke-width: 2;
          transition: d 0.4s var(--ease);
        }
        .me-curve--a {
          stroke: rgb(var(--viz-2));
          fill: rgb(var(--viz-2) / 0.1);
        }
        .me-curve--b {
          stroke: rgb(var(--viz-1));
          fill: rgb(var(--viz-1) / 0.1);
        }
        .me-legend {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 0.4rem;
          font-size: 0.75rem;
          color: var(--text-dim);
        }
        .me-key {
          display: inline-block;
          width: 14px;
          height: 2px;
        }
        .me-key + .me-key,
        .me-legend .me-key:not(:first-child) {
          margin-left: 0.5rem;
        }
        .me-key--a {
          background: rgb(var(--viz-2));
        }
        .me-key--b {
          background: rgb(var(--viz-1));
        }
        .me-verdict {
          padding: 0.7rem 0.85rem;
          border-radius: 0.6rem;
          border: 1px solid var(--line);
          font-size: 0.8125rem;
          line-height: 1.5;
          color: var(--text-dim);
        }
        .me-verdict--yes {
          border-color: rgb(var(--viz-1) / 0.5);
          color: var(--text);
        }

        @media (max-width: 960px) {
          .me__grid,
          .me-mc {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 520px) {
          .me-ab {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}

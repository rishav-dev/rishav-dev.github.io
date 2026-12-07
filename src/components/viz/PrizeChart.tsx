"use client";

import { useEffect, useRef, useState } from "react";
import { PITCHES } from "@/data/profile";

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** One point per award date, with the running total. */
const STEPS = (() => {
  const byDate = new Map<string, { add: number; names: string[] }>();
  for (const p of [...PITCHES].sort((a, b) => a.date.localeCompare(b.date))) {
    const v = byDate.get(p.date) ?? { add: 0, names: [] };
    v.add += Number(p.amount.replace(/[^0-9.]/g, ""));
    v.names.push(`${p.venture}, ${p.competition ?? "award"} (${p.amount})`);
    byDate.set(p.date, v);
  }
  let total = 0;
  return [...byDate.entries()].map(([date, v]) => {
    total += v.add;
    const [y, m] = date.split("-").map(Number);
    return { t: Date.parse(date), label: `${MONTH[m - 1]} ${y}`, add: v.add, total, names: v.names };
  });
})();

/**
 * Prize money as it came in: a step line of the running total, one marker per
 * award date. Point at it, or focus it and use the arrow keys, to read each
 * step. Every prize is also listed in full just below the chart.
 */
export default function PrizeChart() {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(560);
  const [on, setOn] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = 190;
  const L = 46;
  const t0 = Date.parse("2024-09-01");
  const t1 = Date.parse("2027-01-01");
  const top = 6000;
  const X = (t: number) => L + ((t - t0) / (t1 - t0)) * (W - L - 12);
  const Y = (v: number) => H - (v / top) * (H - 12);
  let d = `M${L} ${Y(0)}`;
  for (const s of STEPS) d += ` H${X(s.t).toFixed(1)} V${Y(s.total).toFixed(1)}`;
  d += ` H${(W - 12).toFixed(1)}`;
  const last = STEPS[STEPS.length - 1];
  const s = on === null ? null : STEPS[on];

  return (
    <figure className="pc">
      <figcaption>
        <b>Prize money over time</b>
        <span>Running total, one step per award date</span>
      </figcaption>
      <div
        ref={box}
        className="pc__plot"
        tabIndex={0}
        role="group"
        aria-label="Prize money over time. Use the arrow keys to step through each award date."
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const next = on === null ? 0 : on + (e.key === "ArrowRight" ? 1 : -1);
          setOn(Math.max(0, Math.min(STEPS.length - 1, next)));
        }}
        onBlur={() => setOn(null)}
        onPointerLeave={() => setOn(null)}
      >
        <svg
          viewBox={`0 0 ${W} ${H + 24}`}
          aria-hidden="true"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * W;
            let best = 0;
            STEPS.forEach((st, i) => {
              if (Math.abs(X(st.t) - x) < Math.abs(X(STEPS[best].t) - x)) best = i;
            });
            setOn(best);
          }}
        >
          {[0, 2000, 4000, 6000].map((v) => (
            <g key={v}>
              <line className="pc__grid" x1={L} x2={W - 12} y1={Y(v)} y2={Y(v)} />
              <text className="pc__tick" x={L - 8} y={Y(v) + 4} textAnchor="end">
                {v ? `$${v / 1000}K` : "$0"}
              </text>
            </g>
          ))}
          {["2025-01-01", "2026-01-01", "2027-01-01"].map((y) => (
            <text key={y} className="pc__tick" x={X(Date.parse(y))} y={H + 18} textAnchor="middle">
              {y.slice(0, 4)}
            </text>
          ))}
          <path className="pc__area" d={`${d} V${H} H${L} Z`} />
          <path className="pc__line" d={d} pathLength={1} />
          {s && <line className="pc__cross" x1={X(s.t)} x2={X(s.t)} y1="0" y2={H} />}
          {STEPS.map((st, i) => (
            <circle key={st.t} className="pc__dot" data-on={on === i ? "" : undefined} cx={X(st.t)} cy={Y(st.total)} r={on === i ? 6 : 4.5} />
          ))}
          <text className="pc__end" x={X(last.t) - 10} y={Y(last.total) - 4} textAnchor="end">
            {usd(last.total)}
          </text>
        </svg>
        {s && (
          <span className="vz-tip" style={{ left: `${(X(s.t) / W) * 100}%`, top: `${(Y(s.total) / (H + 24)) * 100}%` }}>
            <b>{usd(s.total)} total</b>
            {s.label}: +{usd(s.add)}
            {s.names.map((n) => (
              <span key={n} className="pc__name">
                {n}
              </span>
            ))}
          </span>
        )}
      </div>

      <style jsx>{`
        .pc {
          margin: 0;
          padding: 1.2rem 1.25rem 0.8rem;
          border-radius: var(--radius);
          border: 1px solid var(--line);
          background:
            radial-gradient(90% 80% at 100% 0%, rgb(var(--viz-1) / 0.08), transparent 60%),
            rgb(255 255 255 / 0.02);
        }
        figcaption b {
          display: block;
          font-size: 0.9375rem;
          font-weight: 600;
          color: var(--text);
        }
        figcaption span {
          font-size: 0.8125rem;
          color: var(--text-faint);
        }
        .pc__plot {
          position: relative;
          margin-top: 0.75rem;
          border-radius: 0.5rem;
        }
        .pc__plot:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 4px;
        }
        svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
        }
        .pc__grid {
          stroke: var(--viz-grid);
        }
        .pc__tick {
          font-size: 11px;
          fill: var(--text-faint);
          font-family: var(--ui);
          font-variant-numeric: tabular-nums;
        }
        .pc__area {
          fill: rgb(var(--viz-1) / 0.1);
        }
        .pc__line {
          fill: none;
          stroke: rgb(var(--viz-1));
          stroke-width: 2;
          stroke-linejoin: round;
        }
        .pc__cross {
          stroke: rgb(255 255 255 / 0.35);
          stroke-width: 1;
        }
        .pc__dot {
          fill: rgb(var(--viz-1));
          stroke: rgb(9 9 13);
          stroke-width: 2;
          transition: r 0.15s ease-out;
        }
        .pc__end {
          font-size: 13px;
          font-weight: 600;
          fill: var(--text);
          font-family: var(--ui);
        }
        .pc__name {
          display: block;
          color: var(--text-faint);
        }
        @media (prefers-reduced-motion: no-preference) {
          :global([data-reveal="in"]) .pc__line {
            stroke-dasharray: 1;
            animation: pc-draw 1.4s var(--ease) 0.2s both;
          }
          :global([data-reveal="in"]) .pc__area,
          :global([data-reveal="in"]) .pc__dot {
            animation: pc-fade 0.6s var(--ease) 1.2s both;
          }
        }
        @keyframes pc-draw {
          from {
            stroke-dashoffset: 1;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        @keyframes pc-fade {
          from {
            opacity: 0;
          }
        }
      `}</style>
    </figure>
  );
}

"use client";

import Scramble from "@/components/fx/Scramble";

export interface PlanStep {
  id: string;
  label: string;
  /** Reading time in minutes. */
  min: number;
  href: string;
}

export interface Plan {
  steps: PlanStep[];
  used: number;
  /** Minutes left over for the things you can try, or 0. */
  play: number;
}

/** The stops on the dial, in minutes. */
export const STOPS = [0.5, 2, 5, 10, 15, 30];

/** "0.5" reads as "30 sec", "4.5" as "4 min 30 sec". */
export function fmt(min: number) {
  const whole = Math.floor(min);
  const sec = Math.round((min - whole) * 60);
  if (!whole) return `${sec} sec`;
  return sec ? `${whole} min ${sec} sec` : `${whole} min`;
}

/**
 * How much time do you have?
 *
 * A native range input, so it works with a keyboard, a screen reader and a
 * thumb. Moving it re-plans what to read, in order, from the real reading
 * times, and the matching items below light up with their number.
 */
export default function TimeDial({
  index,
  onIndex,
  plan,
}: {
  index: number;
  onIndex: (i: number) => void;
  plan: Plan;
}) {
  const budget = STOPS[index];
  const pct = (index / (STOPS.length - 1)) * 100;
  const [num, unit] = budget < 1 ? [String(budget * 60), "sec"] : [String(budget), "min"];

  return (
    <div className="td sh-spot" data-reveal>
      <div className="td__control">
        <div className="td__top">
          <label htmlFor="td-range" className="td__q">
            <Scramble text="How long do you have?" />
          </label>
          <p className="td__readout" aria-hidden="true">
            <b key={budget}>{num}</b>
            <span>{unit}</span>
          </p>
        </div>

        <input
          id="td-range"
          className="td__range"
          type="range"
          min={0}
          max={STOPS.length - 1}
          step={1}
          value={index}
          aria-valuetext={fmt(budget)}
          onChange={(e) => onIndex(Number(e.target.value))}
          style={{ ["--p" as string]: `${pct}%` }}
        />

        <div className="td__ticks" aria-hidden="true">
          {STOPS.map((s, n) => (
            <button
              key={s}
              type="button"
              tabIndex={-1}
              data-on={n <= index ? "" : undefined}
              style={{ left: `${(n / (STOPS.length - 1)) * 100}%` }}
              onClick={() => onIndex(n)}
            >
              {s < 1 ? "30s" : `${s}m`}
            </button>
          ))}
        </div>
      </div>

      <div className="td__plan">
        <p className="td__kicker" aria-live="polite">
          <span className="sr-only">
            In {fmt(budget)}: {plan.steps.map((s) => s.label).join(", ")}
            {plan.play ? `, then about ${Math.floor(plan.play)} minutes to try things.` : "."}
          </span>
          <span aria-hidden="true">
            The plan <b>{fmt(plan.used)}</b> of {fmt(budget)}
          </span>
        </p>

        <ol className="td__steps">
          {plan.steps.map((s, n) => (
            <li key={s.id} style={{ ["--i" as string]: n }}>
              <a href={s.href}>
                <i aria-hidden="true">{n + 1}</i>
                <span>{s.label}</span>
                <em>{fmt(s.min)}</em>
              </a>
            </li>
          ))}
          {plan.play > 0 && (
            <li key="play" className="td__play" style={{ ["--i" as string]: plan.steps.length }}>
              <a href="#sh-try">
                <i aria-hidden="true">▶</i>
                <span>Try something</span>
                <em>{Math.floor(plan.play)} min</em>
              </a>
            </li>
          )}
        </ol>
      </div>

      <style jsx>{`
        .td {
          position: relative;
          margin-top: clamp(2.5rem, 6vh, 3.5rem);
          display: grid;
          grid-template-columns: minmax(16rem, 24rem) minmax(0, 1fr);
          gap: clamp(1.5rem, 4vw, 3.5rem);
          align-items: center;
          padding: 1.5rem 1.75rem;
          border-radius: var(--radius);
          border: 1px solid var(--line);
          background:
            radial-gradient(120% 140% at 0% 0%, rgb(var(--indigo) / 0.14), transparent 55%),
            linear-gradient(180deg, rgb(255 255 255 / 0.035), rgb(255 255 255 / 0.01));
        }

        .td__top {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1rem;
        }
        .td__q {
          font-family: var(--mono);
          font-size: 0.75rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgb(var(--cyan));
        }
        .td__readout {
          display: flex;
          align-items: baseline;
          gap: 0.3rem;
          overflow: hidden;
          line-height: 1;
        }
        .td__readout b {
          display: inline-block;
          font-family: var(--display);
          font-weight: 600;
          font-size: 2.75rem;
          letter-spacing: -0.03em;
          font-variant-numeric: tabular-nums;
          background: linear-gradient(120deg, rgb(var(--cyan)), rgb(var(--indigo-soft)));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .td__readout span {
          font-family: var(--mono);
          font-size: 0.8125rem;
          color: var(--text-dim);
        }
        @media (prefers-reduced-motion: no-preference) {
          .td__readout b {
            animation: td-roll 0.32s var(--ease) both;
          }
        }

        /* The native slider, restyled. Thumb and track per engine, never in
           one shared selector list. */
        .td__range {
          appearance: none;
          display: block;
          width: 100%;
          height: 2.5rem;
          margin: 0.5rem 0 0;
          padding: 0;
          border: 0;
          background: transparent;
          cursor: pointer;
        }
        .td__range::-webkit-slider-runnable-track {
          height: 6px;
          border-radius: 99px;
          background:
            linear-gradient(90deg, rgb(var(--indigo)), rgb(var(--cyan))) 0 0 / var(--p) 100% no-repeat,
            rgb(255 255 255 / 0.14);
        }
        .td__range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 22px;
          height: 22px;
          margin-top: -8px;
          border-radius: 50%;
          border: 3px solid #050509;
          background: rgb(var(--cyan));
          box-shadow:
            0 0 0 1px rgb(var(--cyan)),
            0 0 18px rgb(var(--cyan) / 0.7);
          transition: scale 0.15s ease-out;
        }
        .td__range:active::-webkit-slider-thumb {
          scale: 1.15;
        }
        .td__range::-moz-range-track {
          height: 6px;
          border-radius: 99px;
          background: rgb(255 255 255 / 0.14);
        }
        .td__range::-moz-range-progress {
          height: 6px;
          border-radius: 99px;
          background: linear-gradient(90deg, rgb(var(--indigo)), rgb(var(--cyan)));
        }
        .td__range::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 3px solid #050509;
          background: rgb(var(--cyan));
          box-shadow:
            0 0 0 1px rgb(var(--cyan)),
            0 0 18px rgb(var(--cyan) / 0.7);
        }
        .td__range:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 4px;
          border-radius: 8px;
        }

        .td__ticks {
          position: relative;
          height: 1.25rem;
          margin: 0 11px;
        }
        .td__ticks button {
          position: absolute;
          top: 0;
          translate: -50% 0;
          padding: 0.1rem 0.25rem;
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: var(--text-faint);
          transition: color 0.2s var(--ease);
        }
        .td__ticks button[data-on] {
          color: var(--text-dim);
        }
        .td__ticks button:hover {
          color: rgb(var(--cyan));
        }

        .td__kicker {
          font-family: var(--mono);
          font-size: 0.75rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-faint);
        }
        .td__kicker b {
          font-weight: 500;
          color: var(--text);
        }

        /* The plan, as a path of numbered stops. */
        .td__steps {
          list-style: none;
          margin: 0.9rem 0 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.6rem 0;
        }
        .td__steps li {
          display: flex;
          align-items: center;
        }
        .td__steps li + li::before {
          content: "";
          width: 1.4rem;
          height: 1px;
          margin-inline: 0.3rem;
          background: linear-gradient(90deg, rgb(var(--indigo) / 0.2), rgb(var(--cyan) / 0.8));
        }
        .td__steps a {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.45rem 0.8rem 0.45rem 0.45rem;
          border-radius: 99px;
          border: 1px solid rgb(var(--cyan) / 0.35);
          background: rgb(var(--cyan) / 0.06);
          font-size: 0.875rem;
          color: var(--text);
          white-space: nowrap;
          transition:
            background-color 0.2s var(--ease),
            border-color 0.2s var(--ease),
            scale 0.12s ease-out;
        }
        .td__steps a:hover {
          background: rgb(var(--cyan) / 0.14);
          border-color: rgb(var(--cyan) / 0.7);
        }
        .td__steps a:active {
          scale: 0.97;
        }
        .td__steps a:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 2px;
        }
        .td__steps i {
          display: grid;
          place-items: center;
          width: 1.5rem;
          height: 1.5rem;
          border-radius: 50%;
          font-style: normal;
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: #050509;
          background: rgb(var(--cyan));
        }
        .td__steps em {
          font-style: normal;
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .td__play a {
          border-style: dashed;
          border-color: rgb(var(--indigo-soft) / 0.6);
          background: rgb(var(--indigo) / 0.1);
        }
        .td__play i {
          background: rgb(var(--indigo-soft));
          font-size: 0.5rem;
        }
        @media (prefers-reduced-motion: no-preference) {
          /* The keyword curve first: browsers without linear() drop the
             second declaration and keep this one. */
          .td__steps li {
            animation: td-step 0.4s ease-out calc(var(--i) * 45ms) both;
            animation: td-step 0.4s linear(0, 0.5 20%, 1.04 45%, 0.99 70%, 1) calc(var(--i) * 45ms) both;
          }
        }

        @media (max-width: 860px) {
          .td {
            grid-template-columns: 1fr;
            padding: 1.25rem;
          }
        }
        /* On a phone the plan runs down the card, joined by short vertical
           lines lined up with the step numbers. */
        @media (max-width: 560px) {
          .td__steps,
          .td__steps li {
            flex-direction: column;
            align-items: flex-start;
          }
          .td__steps {
            gap: 0;
          }
          .td__steps li + li::before {
            width: 1px;
            height: 0.7rem;
            margin: 0 0 0 1.2rem;
            background: linear-gradient(180deg, rgb(var(--indigo) / 0.3), rgb(var(--cyan) / 0.8));
          }
        }

        @keyframes td-roll {
          from {
            translate: 0 55%;
            opacity: 0;
          }
        }
        @keyframes td-step {
          from {
            opacity: 0;
            translate: -6px 0;
            scale: 0.92;
          }
        }
      `}</style>
    </div>
  );
}

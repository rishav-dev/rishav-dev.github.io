"use client";

import { useMemo, useRef, useState } from "react";
import { useChrome } from "@/components/chrome/SiteChrome";
import Scramble from "@/components/fx/Scramble";
import PathLine from "@/components/sections/PathLine";
import CommandBar from "@/components/sections/start/CommandBar";
import RoleLens from "@/components/sections/start/RoleLens";
import Glyph, { type GlyphKind } from "@/components/sections/start/Glyph";
import TimeDial, { fmt, type Plan, type PlanStep, STOPS } from "@/components/sections/start/TimeDial";
import { DEGREES, PERSON } from "@/data/profile";
import { SITE_INDEX } from "@/data/siteIndex";
import { useAskKey } from "@/lib/keys";
import { useSpotlight } from "@/lib/spotlight";

interface Read {
  id: string;
  href: string;
  title: string;
  text: string;
  /** Reading time in minutes, from the word count. */
  min: number;
  after?: string;
  glyph: GlyphKind;
}

const READS: Read[] = [
  {
    id: "senate",
    href: "/projects/senate-forecast-2026/",
    title: "The 2026 Senate forecast",
    text: "How four of us forecast all 35 races. We got 33 right and won the group’s challenge.",
    min: 8,
    glyph: "senate",
  },
  {
    id: "prodose",
    href: "/work/prodose/",
    title: "ProDose",
    text: "The medication dispenser I’m product manager for, and the simulator we used to pick its design.",
    min: 1,
    after: "then try the simulator",
    glyph: "pill",
  },
  {
    id: "living",
    href: "/projects/living-draft/",
    title: "The Living Draft",
    text: "A life journal you can talk to, built at HackUMass XIV, with screenshots and a live demo.",
    min: 3,
    glyph: "threads",
  },
  {
    id: "reddit",
    href: "/projects/reddit-mental-health/",
    title: "Mental health on Reddit",
    text: "More than 10,000 posts and comments. After mental health itself, the biggest topics were politics and social media.",
    min: 1,
    glyph: "curves",
  },
];

/* What to read first when time is short: the short version, then the
   forecast, then the rest in order of how much they show. */
const PRIORITY: PlanStep[] = [
  { id: "short", label: "The short version", min: 0.5, href: "#sh-short" },
  ...["senate", "living", "prodose", "reddit"].map((id) => {
    const r = READS.find((x) => x.id === id) as Read;
    return { id, label: r.title.replace(/^The 2026 /, ""), min: r.min, href: r.href };
  }),
];

/** Fill the time in priority order, skipping anything that doesn't fit. */
function makePlan(budget: number): Plan {
  let left = budget;
  const steps: PlanStep[] = [];
  for (const s of PRIORITY) {
    if (s.min <= left + 1e-9) {
      steps.push(s);
      left -= s.min;
    }
  }
  return { steps, used: budget - left, play: left >= 3 ? left : 0 };
}

const TRY = SITE_INDEX.filter((i) => i.group === "Try something");
const TRY_GLYPH: Record<string, GlyphKind> = {
  "try-simulator": "wheel",
  "try-living-draft": "wave",
  "try-forecast": "sort",
  "try-bench": "bench",
};

/**
 * Start here.
 *
 * The site has a lot on it, and most of the best parts are a click or two
 * deep. This section is the way in: one box that searches or asks, a dial
 * that turns the time you have into a reading order, the short version, the
 * write-ups and the things you can run, and a timeline of everything that
 * doubles as a map.
 */
export default function StartHere() {
  const { ask } = useChrome();
  const askKey = useAskKey();
  const umass = DEGREES[0];
  const root = useRef<HTMLElement>(null);
  const [stop, setStop] = useState(2);
  const plan = useMemo(() => makePlan(STOPS[stop]), [stop]);
  const order = useMemo(() => new Map(plan.steps.map((s, n) => [s.id, n + 1])), [plan]);
  useSpotlight(root);

  const badge = (n: number | undefined) => (
    <span className="sh-n" data-on={n ? "" : undefined} aria-hidden="true">
      {n ?? ""}
    </span>
  );

  return (
    <section className="sh" id="start" aria-labelledby="sh-title" ref={root}>
      <div className="shell">
        <div className="sh__top">
          <header className="sh__head" data-reveal>
            <p className="t-label">
              <Scramble text="Start here" />
            </p>
            <h2 className="t-section" id="sh-title">
              There&rsquo;s a lot here.
              <br />
              <span className="sh__grad">Here&rsquo;s where to look.</span>
            </h2>
            <p className="t-body sh__intro">
              Set how much time you have and it&rsquo;ll line up what to read
              first. Or search for something specific.
            </p>
          </header>

          <div data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
            <CommandBar />
          </div>
        </div>

        <RoleLens />

        <TimeDial index={stop} onIndex={setStop} plan={plan} />

        <div className="sh__grid">
          {/* --- 30 seconds --------------------------------------------- */}
          <article className="sh__col sh-spot" id="sh-short" data-reveal data-lit={order.has("short") ? "" : undefined}>
            {badge(order.get("short"))}
            <p className="sh__time">
              <Scramble text="30 seconds" />
              The short version
            </p>
            <dl className="sh__facts">
              <div>
                <dt>
                  <Scramble text="Studying" delay={80} />
                </dt>
                <dd>
                  <a className="sh-fact" href="#education">
                    {umass.credential} {umass.field}, UMass Amherst
                  </a>
                  . Graduating Fall 2027{umass.grade ? `, ${umass.grade}` : ""}.
                </dd>
              </div>
              <div>
                <dt>
                  <Scramble text="Doing now" delay={160} />
                </dt>
                <dd>
                  Product manager for{" "}
                  <a className="sh-fact" href="/work/prodose/">
                    ProDose
                  </a>
                  , a smart medication dispenser built with a UMass engineering capstone team.
                </dd>
              </div>
              <div>
                <dt>
                  <Scramble text="Lately" delay={240} />
                </dt>
                <dd>
                  My team&rsquo;s{" "}
                  <a className="sh-fact sh-fact--inline" href="/projects/senate-forecast-2026/">
                    Senate forecast
                  </a>{" "}
                  won the UMass forecasting group&rsquo;s challenge, and ProDose won{" "}
                  <a className="sh-fact sh-fact--inline" href="#awards">
                    $3,500 in three competitions
                  </a>
                  .
                </dd>
              </div>
              <div>
                <dt>
                  <Scramble text="Looking for" delay={320} />
                </dt>
                <dd>
                  <a className="sh-fact" href="#contact">
                    Internships and co-ops
                  </a>{" "}
                  in data, business and product analytics, applied data science and research.
                </dd>
              </div>
            </dl>
            <div className="sh__actions">
              <a className="btn btn--primary" href="/resume/">
                <span>Resume</span>
              </a>
              <a className="btn" href={`mailto:${PERSON.email}`}>
                Email me
              </a>
            </div>
          </article>

          {/* --- a few minutes ----------------------------------------- */}
          <article className="sh__col sh-spot" data-reveal style={{ ["--reveal-delay" as string]: "90ms" }}>
            <p className="sh__time">
              <Scramble text="A few minutes" />
              Read one write-up
            </p>
            <ul className="sh__list">
              {READS.map((r) => {
                const n = order.get(r.id);
                return (
                  <li key={r.id} data-lit={n ? "" : undefined}>
                    <a className="sh-row gl-host" href={r.href}>
                      <Glyph kind={r.glyph} />
                      <span className="sh-row__body">
                        <strong>{r.title}</strong>
                        <span className="sh-row__text">{r.text}</span>
                        <em>{`${fmt(r.min)} read${r.after ? `, ${r.after}` : ""} →`}</em>
                      </span>
                      {badge(n)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </article>

          {/* --- try something ------------------------------------------ */}
          <article
            className="sh__col sh-spot"
            id="sh-try"
            data-reveal
            data-lit={plan.play ? "" : undefined}
            style={{ ["--reveal-delay" as string]: "180ms" }}
          >
            <p className="sh__time">
              <Scramble text="Got longer?" />
              Try something
            </p>
            <ul className="sh__list">
              {TRY.map((t) => (
                <li key={t.id} data-lit={plan.play ? "" : undefined}>
                  <a
                    className="sh-row gl-host"
                    href={t.href}
                    target={t.external ? "_blank" : undefined}
                    rel={t.external ? "noreferrer" : undefined}
                  >
                    <Glyph kind={TRY_GLYPH[t.id] ?? "bench"} />
                    <span className="sh-row__body">
                      <span className="sh__tag">{t.tag}</span>
                      <strong>{t.title}</strong>
                      <span className="sh-row__text">{t.text}</span>
                    </span>
                  </a>
                </li>
              ))}
              <li data-lit={plan.play ? "" : undefined}>
                <button type="button" className="sh-row gl-host" onClick={() => ask()}>
                  <Glyph kind="ask" />
                  <span className="sh-row__body">
                    <span className="sh__tag">{askKey}</span>
                    <strong>Ask the assistant anything</strong>
                    <span className="sh-row__text">It answers from what&rsquo;s on this site and says when it doesn&rsquo;t know.</span>
                  </span>
                </button>
              </li>
            </ul>
          </article>
        </div>

        <div data-reveal>
          <PathLine />
        </div>
      </div>

      <style jsx global>{`
        .sh {
          padding-block: clamp(5rem, 12vh, 9rem) clamp(4rem, 10vh, 7rem);
          border-top: 1px solid var(--line);
        }

        .sh__top {
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
          gap: clamp(2rem, 5vw, 5rem);
          align-items: end;
        }
        .sh__head .t-section {
          margin-top: 1.25rem;
        }
        .sh__grad {
          background: linear-gradient(100deg, rgb(var(--text-rgb, 243 243 247)) 0%, rgb(var(--cyan)) 55%, rgb(var(--indigo-soft)) 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .sh__intro {
          margin-top: 1.5rem;
          max-width: 34rem;
        }
        @media (max-width: 960px) {
          .sh__top {
            grid-template-columns: 1fr;
            align-items: start;
          }
        }

        /* --- the pointer light ------------------------------------------- */
        /* A soft glow inside the card and a brighter rim on its border, both
           centred on the pointer. Hover only, and purely decoration. */
        .sh-spot {
          position: relative;
          isolation: isolate;
        }
        .sh-spot::before,
        .sh-spot::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.35s var(--ease);
        }
        .sh-spot::before {
          z-index: -1;
          background: radial-gradient(26rem circle at var(--mx, 50%) var(--my, 0%), rgb(var(--cyan) / 0.09), transparent 60%);
        }
        .sh-spot::after {
          padding: 1px;
          background: radial-gradient(14rem circle at var(--mx, 50%) var(--my, 0%), rgb(var(--cyan) / 0.85), transparent 65%);
          -webkit-mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
          mask-composite: exclude;
        }
        @media (hover: hover) and (pointer: fine) {
          .sh-spot:hover::before,
          .sh-spot:hover::after {
            opacity: 1;
          }
        }

        /* --- cards ------------------------------------------------------- */
        .sh__grid {
          margin-top: 1rem;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
        }
        .sh__col {
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          border: 1px solid var(--line);
          border-radius: var(--radius);
          background: linear-gradient(180deg, rgb(255 255 255 / 0.035), rgb(255 255 255 / 0.01));
          transition: border-color 0.3s var(--ease);
        }
        .sh__col:first-child {
          grid-column: 1 / -1;
        }
        .sh__col[data-lit] {
          border-color: rgb(var(--cyan) / 0.28);
        }
        .sh__time {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.25rem;
          letter-spacing: -0.015em;
        }
        .sh__time > span {
          font-family: var(--mono);
          font-weight: 500;
          font-size: 0.6875rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgb(var(--cyan));
        }

        /* The step number from the plan, in the corner of what it points at. */
        .sh-n {
          position: absolute;
          top: 0.9rem;
          right: 0.9rem;
          z-index: 2;
          display: grid;
          place-items: center;
          width: 1.6rem;
          height: 1.6rem;
          border-radius: 50%;
          font-family: var(--mono);
          font-size: 0.75rem;
          font-weight: 500;
          color: #050509;
          background: rgb(var(--cyan));
          box-shadow: 0 0 16px rgb(var(--cyan) / 0.55);
          opacity: 0;
          scale: 0.4;
          transition:
            opacity 0.2s var(--ease),
            scale 0.2s var(--ease);
        }
        .sh-n[data-on] {
          opacity: 1;
          scale: 1;
          transition:
            opacity 0.2s var(--ease),
            scale 0.35s var(--ease-spring);
        }

        .sh__facts {
          margin: 1.25rem 0 0;
          display: flex;
          flex-direction: column;
          gap: 0.95rem;
        }
        .sh__facts dt {
          font-family: var(--mono);
          font-size: 0.6875rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-faint);
        }
        .sh__facts dd {
          margin: 0.25rem 0 0;
          font-size: 0.9375rem;
          line-height: 1.55;
          color: var(--text);
        }
        .sh-fact {
          color: var(--text);
          text-decoration: underline;
          text-decoration-color: rgb(var(--cyan) / 0.45);
          text-decoration-thickness: 1px;
          text-underline-offset: 0.22em;
          transition:
            color 0.2s var(--ease),
            text-decoration-color 0.2s var(--ease);
        }
        .sh-fact:hover,
        .sh-fact:focus-visible {
          color: rgb(var(--cyan));
          text-decoration-color: currentColor;
        }
        .sh__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
          margin-top: auto;
          padding-top: 1.5rem;
        }

        /* --- rows -------------------------------------------------------- */
        .sh__list {
          list-style: none;
          margin: 1rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
        }
        .sh__list li + li {
          border-top: 1px solid var(--line);
        }
        .sh__list li {
          transition: opacity 0.3s var(--ease);
        }
        /* Rows outside the plan step back a little, and come forward again
           when you point at them. */
        .sh__col:not(:first-child) .sh__list li:not([data-lit]) {
          opacity: 0.62;
        }
        .sh__col .sh__list li:not([data-lit]):is(:hover, :focus-within) {
          opacity: 1;
        }
        .sh-row {
          position: relative;
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          gap: 0.95rem;
          align-items: start;
          width: 100%;
          padding: 0.85rem 2.4rem 0.85rem 0.6rem;
          margin-inline: -0.6rem;
          box-sizing: content-box;
          border-radius: 0.8rem;
          text-align: left;
          transition:
            background-color 0.25s var(--ease),
            translate 0.25s var(--ease);
        }
        .sh-row:hover {
          background: rgb(var(--indigo) / 0.12);
        }
        .sh-row:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: no-preference) {
          .sh-row:hover {
            translate: 4px 0;
          }
        }
        /* On the short version the number sits on the card's top edge, so
           it never lands on the text in the columns. */
        .sh__col > .sh-n {
          top: -0.8rem;
          right: auto;
          left: 1.25rem;
        }
        .sh-row .sh-n {
          top: 0.85rem;
          right: 0.5rem;
          width: 1.4rem;
          height: 1.4rem;
          font-size: 0.6875rem;
        }
        .sh-row__body {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          min-width: 0;
        }
        .sh-row strong {
          font-weight: 600;
          font-size: 0.9875rem;
          color: var(--text);
        }
        .sh-row__text {
          font-size: 0.875rem;
          line-height: 1.5;
          color: var(--text-dim);
        }
        .sh-row em {
          font-style: normal;
          font-size: 0.8125rem;
          font-weight: 500;
          color: rgb(var(--cyan));
        }
        .sh__tag {
          align-self: flex-start;
          font-size: 0.6875rem;
          font-weight: 500;
          padding: 0.15rem 0.5rem;
          border-radius: 99px;
          border: 1px solid rgb(var(--cyan) / 0.5);
          color: rgb(var(--cyan));
        }

        @media (min-width: 701px) {
          .sh__col:first-child .sh__facts {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.25rem 2rem;
          }
        }
        @media (min-width: 1081px) {
          .sh__col:first-child {
            display: grid;
            grid-template-columns: 12rem minmax(0, 1fr);
            column-gap: 2.5rem;
          }
          .sh__col:first-child .sh__time {
            grid-row: 1 / span 2;
          }
          .sh__col:first-child .sh__facts {
            margin-top: 0;
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
          .sh__col:first-child .sh__actions {
            grid-column: 2;
            margin-top: 0;
          }
        }
        @media (max-width: 700px) {
          .sh__grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}

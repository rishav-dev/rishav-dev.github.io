"use client";

import { useChrome } from "@/components/chrome/SiteChrome";
import PathLine from "@/components/sections/PathLine";
import { DEGREES, PERSON } from "@/data/profile";
import { RESUME } from "@/data/resume";
import { SITE_INDEX } from "@/data/siteIndex";
import { useAskKey } from "@/lib/keys";

const READS = [
  {
    href: "/projects/senate-forecast-2026/",
    title: "The 2026 Senate forecast",
    text: "How four of us forecast all 35 races. We got 33 right and won the group’s challenge.",
    time: "8 min read",
  },
  {
    href: "/work/prodose/",
    title: "ProDose",
    text: "The medication dispenser I’m product manager for, and the simulator we used to pick its design.",
    time: "1 min read, then try the simulator",
  },
  {
    href: "/projects/living-draft/",
    title: "The Living Draft",
    text: "A life journal you can talk to, built at HackUMass XIV, with screenshots and a live demo.",
    time: "3 min read",
  },
  {
    href: "/projects/reddit-mental-health/",
    title: "Mental health on Reddit",
    text: "More than 10,000 posts and comments. After mental health itself, the biggest topics were politics and social media.",
    time: "1 min read",
  },
];

const TRY = SITE_INDEX.filter((i) => i.group === "Try something");

/**
 * Start here.
 *
 * The site has a lot on it, and most of the best parts are a click or two
 * deep. This section is the way in: the short version for someone with thirty
 * seconds, four write-ups for someone with a few minutes, the things you can
 * actually run, and a timeline of everything that doubles as a map.
 */
export default function StartHere() {
  const { ask, find } = useChrome();
  const askKey = useAskKey();
  const umass = DEGREES[0];

  return (
    <section className="sh" id="start" aria-labelledby="sh-title">
      <div className="shell">
        <header className="sh__head" data-reveal>
          <p className="t-label">Start here</p>
          <h2 className="t-section" id="sh-title">
            There&rsquo;s a lot here.
            <br />
            Here&rsquo;s where to look.
          </h2>
          <p className="t-body sh__intro">
            Pick whatever fits the time you have. You can also press{" "}
            <button type="button" className="sh__kbd" onClick={() => find()} aria-label="Open the site search">
              /
            </button>{" "}
            anywhere to search everything on the site, or{" "}
            <button type="button" className="sh__inline" onClick={() => ask()}>
              ask the assistant
            </button>{" "}
            a question.
          </p>
        </header>

        <div className="sh__grid">
          {/* --- 30 seconds --------------------------------------------- */}
          <article className="sh__col" data-reveal>
            <p className="sh__time">
              <span>30 seconds</span>{" "}The short version
            </p>
            <dl className="sh__facts">
              <div>
                <dt>Studying</dt>
                <dd>
                  {umass.credential} {umass.field}, UMass Amherst. Graduating Fall 2027{umass.grade ? `, ${umass.grade}` : ""}.
                </dd>
              </div>
              <div>
                <dt>Doing now</dt>
                <dd>Product manager for ProDose, a smart medication dispenser built with a UMass engineering capstone team.</dd>
              </div>
              <div>
                <dt>Lately</dt>
                <dd>My team&rsquo;s Senate forecast won the UMass forecasting group&rsquo;s challenge, and ProDose won $3,500 in three competitions.</dd>
              </div>
              <div>
                <dt>Looking for</dt>
                <dd>Internships and co-ops in data, business and product analytics, applied data science and research.</dd>
              </div>
            </dl>
            <div className="sh__actions">
              <a className="btn btn--primary" href={RESUME.pdf} download>
                <span>Resume (PDF)</span>
              </a>
              <a className="btn" href={`mailto:${PERSON.email}`}>
                Email me
              </a>
            </div>
          </article>

          {/* --- a few minutes ----------------------------------------- */}
          <article className="sh__col" data-reveal style={{ ["--reveal-delay" as string]: "90ms" }}>
            <p className="sh__time">
              <span>A few minutes</span>{" "}Read one write-up
            </p>
            <ul className="sh__reads">
              {READS.map((r) => (
                <li key={r.href}>
                  <a href={r.href}>
                    <strong>{r.title}</strong>
                    <span className="sh__readText">{r.text}</span>
                    <em>{r.time} &rarr;</em>
                  </a>
                </li>
              ))}
            </ul>
          </article>

          {/* --- try something ------------------------------------------ */}
          <article className="sh__col" data-reveal style={{ ["--reveal-delay" as string]: "180ms" }}>
            <p className="sh__time">
              <span>Got longer?</span>{" "}Try something
            </p>
            <ul className="sh__try">
              {TRY.map((t) => (
                <li key={t.id}>
                  <a
                    href={t.href}
                    target={t.external ? "_blank" : undefined}
                    rel={t.external ? "noreferrer" : undefined}
                  >
                    <span className="sh__tag">{t.tag}</span>
                    <strong>{t.title}</strong>
                    <span className="sh__readText">{t.text}</span>
                  </a>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => ask()}>
                  <span className="sh__tag">{askKey}</span>
                  <strong>Ask the assistant anything</strong>
                  <span className="sh__readText">It answers from what&rsquo;s on this site and says when it doesn&rsquo;t know.</span>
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
        .sh__head {
          max-width: 46rem;
        }
        .sh__head .t-section {
          margin-top: 1.25rem;
        }
        .sh__intro {
          margin-top: 1.5rem;
        }
        .sh__kbd {
          display: inline-grid;
          place-items: center;
          min-width: 1.6em;
          padding: 0 0.35em;
          border-radius: 6px;
          border: 1px solid var(--line-strong);
          background: rgb(255 255 255 / 0.05);
          font-family: var(--mono);
          font-size: 0.875em;
          color: var(--text);
          vertical-align: 0.05em;
          transition: border-color 0.3s var(--ease);
        }
        .sh__kbd:hover {
          border-color: rgb(var(--cyan) / 0.6);
        }
        .sh__inline {
          color: var(--text);
          border-bottom: 1px solid rgb(var(--cyan) / 0.6);
          transition: color 0.3s var(--ease);
        }
        .sh__inline:hover {
          color: rgb(var(--cyan));
        }

        /* The short version runs the full width on top, the two lists sit
           side by side under it. Three equal columns left a tall empty gap
           in the short version, which has less in it than the lists. */
        .sh__grid {
          margin-top: clamp(2.5rem, 6vh, 4rem);
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
        }
        .sh__col:first-child {
          grid-column: 1 / -1;
        }
        .sh__col {
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          border: 1px solid var(--line);
          border-radius: var(--radius);
          background: linear-gradient(180deg, rgb(255 255 255 / 0.035), rgb(255 255 255 / 0.01));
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
        .sh__time span {
          font-family: var(--mono);
          font-weight: 500;
          font-size: 0.6875rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgb(var(--cyan));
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
        .sh__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
          margin-top: auto;
          padding-top: 1.5rem;
        }

        .sh__reads,
        .sh__try {
          list-style: none;
          margin: 1rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
        }
        .sh__reads li + li,
        .sh__try li + li {
          border-top: 1px solid var(--line);
        }
        .sh__reads a,
        .sh__try a,
        .sh__try button {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          width: 100%;
          padding: 0.85rem 0.6rem;
          margin-inline: -0.6rem;
          box-sizing: content-box;
          border-radius: 0.7rem;
          text-align: left;
          transition: background 0.25s var(--ease);
        }
        .sh__reads a:hover,
        .sh__try a:hover,
        .sh__try button:hover {
          background: rgb(var(--indigo) / 0.12);
        }
        .sh__reads strong,
        .sh__try strong {
          font-weight: 600;
          font-size: 0.9875rem;
          color: var(--text);
        }
        .sh__readText {
          font-size: 0.875rem;
          line-height: 1.5;
          color: var(--text-dim);
        }
        .sh__reads em {
          font-style: normal;
          font-weight: 500;
          font-size: 0.8125rem;
          color: rgb(var(--cyan));
        }
        .sh__tag {
          align-self: flex-start;
          font-weight: 500;
          font-size: 0.6875rem;
          padding: 0.15rem 0.45rem;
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

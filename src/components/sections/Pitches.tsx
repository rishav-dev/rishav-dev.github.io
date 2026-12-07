"use client";

import CountUp from "@/components/fx/CountUp";
import PrizeChart from "@/components/viz/PrizeChart";
import { PITCHES, PITCH_TOTAL } from "@/data/profile";

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/**
 * The pitch record.
 *
 * Every prize Kinjal and I have won pitching a venture. This sits inside the
 * Kinnovation block rather than in the awards list because a prize is only
 * interesting next to the thing that won it.
 *
 * The three ProDose wins come with the photo of the check, which is the
 * record: amount, date and competition are all readable on it. Every row
 * opens its public record: the ceremony on YouTube, a news story or the
 * event page.
 */

const KIND_LABEL = { video: "Video", article: "Story", page: "Page" } as const;
export default function Pitches() {
  const photos = PITCHES.filter((p) => p.photo);
  const prodose = PITCHES.filter((p) => p.ventureSlug === "prodose").reduce(
    (n, p) => n + Number(p.amount.replace(/[^0-9.]/g, "")),
    0,
  );

  return (
    <section className="pitch" id="awards" aria-labelledby="pitch-heading">
      <div className="pitch__top">
        <header className="pitch__head" data-reveal>
          <p className="t-label">Awards</p>
          <h3 className="pitch__title" id="pitch-heading">
            {WORDS[PITCHES.length] ?? PITCHES.length} pitch prizes.
          </h3>
          <p className="pitch__total">
            <b>
              <CountUp value={PITCH_TOTAL} duration={1800} />
            </b>
            <span>
              in prize money at UMass Amherst and Virginia Tech, all of it won
              with Kinjal. ProDose won ${prodose.toLocaleString("en-US")} of that
              in Fall 2026. Each prize links to the video or story that records it.
            </span>
          </p>
        </header>
        <div data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
          <PrizeChart />
        </div>
      </div>

      {photos.length > 0 && (
        <ul className="pitch__photos" aria-label="Photos of the ProDose award checks">
          {photos.map((p, i) => (
            <li
              key={p.id}
              data-reveal
              style={{
                ["--hue" as string]: `var(${p.hue})`,
                ["--reveal-delay" as string]: `${i * 90}ms`,
              }}
            >
              <a
                href={p.photo?.src}
                target="_blank"
                rel="noreferrer"
                className="pitch__shot"
                aria-label={`Open the photo full size: ${p.photo?.alt}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.photo?.src}
                  alt={p.photo?.alt}
                  width={p.photo?.width}
                  height={p.photo?.height}
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <p>
                {p.competition}
                <span>The check, {new Date(`${p.date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              </p>
            </li>
          ))}
        </ul>
      )}

      <ol className="pitch__list">
        {PITCHES.map((p, i) => (
          <li
            key={p.id}
            id={`award-${p.id}`}
            data-reveal
            style={{
              ["--hue" as string]: `var(${p.hue})`,
              ["--reveal-delay" as string]: `${i * 70}ms`,
            }}
          >
            <article className="win">
              <div className="win__amount">
                <b>{p.amount}</b>
                {p.placing && <em>{p.placing}</em>}
              </div>

              <div className="win__body">
                <h4>
                  <a className="win__main" href={p.evidence[0].href} target="_blank" rel="noreferrer">
                    {p.venture}
                    {p.competition && <span> · {p.competition}</span>}
                  </a>
                </h4>
                <p className="win__where">
                  {p.center}
                  <br />
                  {p.school}
                </p>
                <ul className="win__proof" aria-label="Public record">
                  {p.evidence.map((e) => (
                    <li key={e.href}>
                      <a href={e.href} target="_blank" rel="noreferrer">
                        <em>{KIND_LABEL[e.kind]}</em>
                        {e.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="win__when">
                <time dateTime={p.date}>{p.dateLabel}</time>
                <span>{p.institution}</span>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <style jsx>{`
        .pitch {
          margin-top: clamp(3rem, 7vh, 5rem);
          padding-top: clamp(2.5rem, 6vh, 4rem);
          border-top: 1px solid var(--line);
        }

        /* The headline on the left, the money over time on the right. */
        .pitch__top {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
          gap: clamp(1.5rem, 4vw, 3rem);
          align-items: end;
          margin-bottom: 2.5rem;
        }
        @media (max-width: 900px) {
          .pitch__top {
            grid-template-columns: 1fr;
          }
        }
        .pitch__head {
          max-width: 46rem;
        }

        .pitch__head .t-label {
          margin-bottom: 1rem;
        }

        .pitch__title {
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(1.5rem, 3.4vw, 2.5rem);
          letter-spacing: -0.021em;
          line-height: 1.05;
        }

        .pitch__total {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.6rem 1.25rem;
          margin-top: 1.35rem;
        }
        .pitch__total b {
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(2.25rem, 5vw, 3.5rem);
          line-height: 1;
          letter-spacing: -0.027em;
          color: rgb(var(--cyan));
        }
        .pitch__total span {
          font-size: 1rem;
          line-height: 1.6;
          color: var(--text-dim);
          max-width: 40ch;
        }

        /* --- the photos -------------------------------------------------- */

        .pitch__photos {
          list-style: none;
          margin: 0 0 2.5rem;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }
        .pitch__shot {
          display: block;
          aspect-ratio: 16 / 9;
          border-radius: 0.9rem;
          overflow: hidden;
          border: 1px solid var(--line);
          background: var(--lift);
          transition: border-color 0.3s var(--ease);
        }
        .pitch__shot:hover {
          border-color: rgb(var(--hue) / 0.6);
        }
        .pitch__shot img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s var(--ease);
        }
        .pitch__shot:hover img {
          transform: scale(1.03);
        }
        .pitch__photos p {
          margin-top: 0.7rem;
          font-size: 0.9375rem;
          line-height: 1.45;
          color: var(--text);
        }
        .pitch__photos p b {
          color: rgb(var(--hue));
          font-weight: 600;
        }
        .pitch__photos p span {
          display: block;
          margin-top: 0.2rem;
          font-size: 0.8125rem;
          color: var(--text-faint);
        }
        @media (max-width: 760px) {
          .pitch__photos {
            grid-template-columns: 1fr;
          }
        }

        /* --- the wins ---------------------------------------------------- */

        .pitch__list {
          list-style: none;
          margin: 0;
          padding: 0;
          border-top: 1px solid var(--line);
        }
        .pitch__list li {
          border-bottom: 1px solid var(--line);
        }

        .win {
          display: grid;
          grid-template-columns: 8.5rem 1fr auto;
          gap: clamp(1rem, 3vw, 2.5rem);
          align-items: center;
          padding: 1.5rem 0;
          position: relative;
        }

        /* A hue bar that grows from the left edge on hover, the row is
           otherwise undecorated, and the bar ties each win to its venture's
           colour in the cards above. */
        .win::before {
          content: "";
          position: absolute;
          left: -1.25rem;
          top: 0.75rem;
          bottom: 0.75rem;
          width: 2px;
          border-radius: 2px;
          background: rgb(var(--hue));
          transform: scaleY(0);
          transform-origin: 50% 50%;
          transition: transform 0.45s var(--ease);
        }
        .win:hover::before {
          transform: scaleY(1);
        }

        .win__amount b {
          display: block;
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(1.75rem, 3.4vw, 2.5rem);
          line-height: 1;
          letter-spacing: -0.024em;
          color: rgb(var(--hue));
        }
        .win__amount em {
          display: block;
          margin-top: 0.35rem;
          font-style: normal;
          font-family: var(--mono);
          font-size: 0.6875rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-faint);
        }

        .win__body h4 {
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.125rem;
          letter-spacing: -0.015em;
        }
        .win__body h4 span {
          color: rgb(var(--hue));
        }

        /* The whole row opens the first piece of evidence; the list under it
           sits above that layer so each item is its own link. */
        .win__main::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
        }
        .win__main:focus-visible {
          outline: none;
        }
        .win:has(.win__main:focus-visible) {
          outline: 2px solid rgb(var(--hue));
          outline-offset: 2px;
          border-radius: 0.5rem;
        }
        .win {
          cursor: pointer;
        }
        .win:hover .win__body h4 {
          text-decoration: underline;
          text-decoration-color: rgb(var(--hue) / 0.5);
          text-underline-offset: 0.2em;
        }

        .win__proof {
          list-style: none;
          margin: 0.7rem 0 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        .win__proof a {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.25rem 0.6rem 0.25rem 0.3rem;
          border-radius: 99px;
          border: 1px solid var(--line-strong);
          font-size: 0.75rem;
          color: var(--text-dim);
          transition:
            color 0.2s var(--ease),
            border-color 0.2s var(--ease),
            background-color 0.2s var(--ease);
        }
        .win__proof a:hover,
        .win__proof a:focus-visible {
          color: var(--text);
          border-color: rgb(var(--hue) / 0.6);
          background: rgb(var(--hue) / 0.08);
        }
        .win__proof em {
          font-style: normal;
          font-family: var(--mono);
          font-size: 0.625rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 0.1rem 0.4rem;
          border-radius: 99px;
          color: #050509;
          background: rgb(var(--hue));
        }

        .win__where {
          margin-top: 0.45rem;
          font-size: 0.875rem;
          line-height: 1.55;
          color: var(--text-dim);
        }

        .win__when {
          text-align: right;
          font-size: 0.8125rem;
          white-space: nowrap;
        }
        .win__when time {
          display: block;
          color: var(--text);
        }
        .win__when span {
          display: block;
          margin-top: 0.3rem;
          color: var(--text-faint);
        }

        @media (max-width: 760px) {
          .win {
            grid-template-columns: 1fr auto;
            gap: 0.75rem 1.25rem;
          }
          .win__amount {
            grid-column: 1;
          }
          .win__when {
            grid-column: 2;
            grid-row: 1;
            align-self: start;
          }
          .win__body {
            grid-column: 1 / -1;
          }
          .win::before {
            left: -0.75rem;
          }
        }
      `}</style>
    </section>
  );
}

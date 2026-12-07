"use client";

import { HONORS, MENTIONS } from "@/data/profile";

const KIND = { story: "News story", post: "LinkedIn post", email: "Email" } as const;

/**
 * Recognition that isn't a pitch prize, and what people said about the work.
 * The pitch prizes sit with the ventures that won them, just above this.
 *
 * Public posts and stories link to the original. Emails can't be linked, so
 * they show the sender's role and organization only, nothing that identifies
 * the person.
 */
export default function Recognition() {
  return (
    <section className="rec" id="recognition">
      <div className="shell rec__inner">
        <div className="rec__col">
          <p className="t-label" data-reveal>
            Recognition &amp; programs
          </p>
          <ol className="rec__list">
            {HONORS.map((h, i) => (
              <li key={h.name} data-reveal style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
                <div className="rec__item">
                  <div className="rec__row">
                    <h3>
                      {h.byHref ? (
                        <a className="rec__main" href={h.byHref} target="_blank" rel="noreferrer">
                          {h.name}
                        </a>
                      ) : (
                        h.name
                      )}
                    </h3>
                    {h.prize && <span className="rec__prize">{h.prize}</span>}
                  </div>
                  <p className="rec__by">
                    {h.by} · {h.year}
                  </p>
                  <p className="rec__body">{h.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <aside className="rec__said" aria-labelledby="said-title">
          <p className="t-label" id="said-title" data-reveal>
            In their words
          </p>
          <ul className="said">
            {MENTIONS.map((m, i) => (
              <li key={m.quote} data-reveal style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
                <figure className="said__card" data-kind={m.kind}>
                  <p className="said__kind">
                    <span>{KIND[m.kind]}</span>
                    <time>{m.date}</time>
                  </p>
                  <blockquote>
                    <p>&ldquo;{m.quote}&rdquo;</p>
                  </blockquote>
                  <figcaption>
                    {m.href ? (
                      <a className="said__main" href={m.href} target="_blank" rel="noreferrer">
                        {m.who}
                      </a>
                    ) : (
                      <span className="said__who">{m.who}</span>
                    )}
                    <span className="said__about">
                      {m.where} ·{" "}
                      {!m.href && m.related ? (
                        <a className="said__main said__rel" href={m.related}>
                          {m.about}
                        </a>
                      ) : (
                        m.about
                      )}
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className="said__note" data-reveal>
            Emails are quoted with the sender&rsquo;s role only.
          </p>
        </aside>
      </div>

      <style jsx>{`
        .rec {
          padding-block: clamp(4rem, 10vh, 7rem) clamp(3rem, 8vh, 5rem);
          border-top: 1px solid var(--line);
        }

        .rec__inner {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 3rem;
        }
        @media (min-width: 1000px) {
          .rec__inner {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: clamp(3rem, 6vw, 6rem);
            align-items: start;
          }
        }

        /* --- honors ------------------------------------------------------ */

        .rec__list {
          list-style: none;
          margin: 1.75rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
        }
        .rec__list li {
          border-top: 1px solid var(--line);
        }
        .rec__list li:first-child {
          border-top: 0;
        }

        .rec__item {
          position: relative;
          padding-block: 1.5rem;
        }
        .rec__list li:first-child .rec__item {
          padding-top: 0;
        }

        .rec__row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
        }
        .rec__row h3 {
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.0625rem;
          letter-spacing: -0.012em;
          text-wrap: balance;
        }

        /* The whole entry opens the source. */
        .rec__main {
          border-bottom: 1px solid rgb(255 255 255 / 0.18);
          padding-bottom: 1px;
          transition: border-color 0.3s var(--ease);
        }
        .rec__main::after {
          content: "";
          position: absolute;
          inset: 0;
        }
        .rec__item:hover .rec__main,
        .rec__main:focus-visible {
          border-bottom-color: currentColor;
        }
        .rec__item:has(.rec__main) {
          cursor: pointer;
        }

        .rec__prize {
          font-family: var(--mono);
          font-size: 0.75rem;
          padding: 0.2rem 0.5rem;
          border-radius: 5px;
          color: rgb(var(--lime));
          background: rgb(var(--lime) / 0.12);
          white-space: nowrap;
        }
        .rec__by {
          margin-top: 0.4rem;
          font-size: 0.8125rem;
          color: rgb(var(--cyan) / 0.85);
        }
        .rec__body {
          margin-top: 0.6rem;
          font-size: 0.9375rem;
          line-height: 1.65;
          color: var(--text-dim);
          text-wrap: pretty;
        }

        /* --- in their words ---------------------------------------------- */

        .said {
          list-style: none;
          margin: 1.75rem 0 0;
          padding: 0;
          display: grid;
          gap: 0.75rem;
        }
        .said__card {
          position: relative;
          margin: 0;
          padding: 1.1rem 1.25rem 1.15rem;
          border-radius: 0.9rem;
          border: 1px solid var(--line);
          background: rgb(255 255 255 / 0.02);
          transition:
            border-color 0.25s var(--ease),
            background-color 0.25s var(--ease);
        }
        .said__card:has(.said__main) {
          cursor: pointer;
        }
        .said__card:has(.said__main):hover,
        .said__card:has(.said__main:focus-visible) {
          border-color: rgb(var(--cyan) / 0.5);
          background: rgb(var(--cyan) / 0.04);
        }
        .said__kind {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          font-family: var(--mono);
          font-size: 0.625rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--text-faint);
        }
        .said__card[data-kind="story"] .said__kind span,
        .said__card[data-kind="post"] .said__kind span {
          color: rgb(var(--cyan));
        }
        .said__card blockquote {
          margin: 0.6rem 0 0;
        }
        .said__card blockquote p {
          font-family: var(--display);
          font-weight: 500;
          font-size: 1.0625rem;
          line-height: 1.4;
          letter-spacing: -0.01em;
          color: var(--text);
          text-wrap: pretty;
        }
        .said__card figcaption {
          margin-top: 0.7rem;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          font-size: 0.8125rem;
        }
        .said__main,
        .said__who {
          font-weight: 500;
          color: var(--text);
        }
        .said__main::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
        }
        .said__main:focus-visible {
          outline: none;
        }
        .said__rel {
          font-weight: 400;
          color: var(--text-dim);
          text-decoration: underline;
          text-decoration-color: rgb(255 255 255 / 0.2);
          text-underline-offset: 0.2em;
        }
        .said__card:hover .said__rel {
          text-decoration-color: currentColor;
        }
        .said__about {
          color: var(--text-faint);
        }
        .said__note {
          margin-top: 0.9rem;
          font-size: 0.75rem;
          color: var(--text-faint);
        }
      `}</style>
    </section>
  );
}

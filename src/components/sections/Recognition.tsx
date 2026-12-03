"use client";

import { CERTIFICATIONS, HONORS } from "@/data/profile";

/**
 * Recognition that isn't a pitch prize, and the certification. The pitch
 * prizes sit with the ventures that won them, just above this.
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
                <div className="rec__row">
                  <h3>{h.name}</h3>
                  {h.prize && <span className="rec__prize">{h.prize}</span>}
                </div>
                <p className="rec__by">
                  {h.byHref ? (
                    <a href={h.byHref} target="_blank" rel="noreferrer">
                      {h.by}
                    </a>
                  ) : (
                    h.by
                  )}{" "}
                  · {h.year}
                </p>
                <p className="rec__body">{h.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="rec__certs" data-reveal>
          <p className="t-label">Certification</p>
          {CERTIFICATIONS.map((c) => (
            <p className="rec__cert" key={c.name}>
              <a href={c.href} target="_blank" rel="noreferrer">
                {c.name}
              </a>{" "}
              <span>{c.by}</span>
            </p>
          ))}
        </div>
      </div>

      <style jsx>{`
        .rec {
          padding-block: clamp(4rem, 10vh, 7rem) clamp(3rem, 8vh, 5rem);
          border-top: 1px solid var(--line);
        }
        .rec__col {
          max-width: 52rem;
        }

        /* --- lists ------------------------------------------------------- */

        .rec__inner {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 2.5rem;
        }
        @media (min-width: 1000px) {
          .rec__inner {
            grid-template-columns: minmax(0, 52rem) minmax(14rem, 1fr);
            gap: clamp(3rem, 6vw, 6rem);
          }
          .rec__inner .rec__certs {
            border-top: 0;
            padding-top: 0;
          }
        }

        .rec__list {
          list-style: none;
          margin: 1.75rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
        }

        .rec__list li {
          padding-block: 1.5rem;
          border-top: 1px solid var(--line);
        }
        .rec__list li:first-child {
          border-top: 0;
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

        .rec__prize {
          font-family: var(--mono);
          font-size: 0.75rem;
          padding: 0.2rem 0.5rem;
          border-radius: 5px;
          color: rgb(var(--lime));
          background: rgb(var(--lime) / 0.12);
          white-space: nowrap;
        }

        .rec__years {
          font-family: var(--mono);
          font-size: 0.75rem;
          color: var(--text-faint);
          white-space: nowrap;
        }

        .rec__by {
          margin-top: 0.4rem;
          font-size: 0.8125rem;
          color: rgb(var(--cyan) / 0.85);
        }

        /* Underline only on the linked ones, so the difference between a name
           that goes somewhere and one that does not is visible before you
           hover it. */
        .rec__by a,
        .rec__row h3 a,
        .rec__cert a {
          border-bottom: 1px solid currentColor;
          border-color: rgb(255 255 255 / 0.18);
          padding-bottom: 1px;
          transition: border-color 0.3s var(--ease);
        }
        .rec__by a:hover,
        .rec__row h3 a:hover,
        .rec__cert a:hover {
          border-bottom-color: currentColor;
        }

        .rec__body {
          margin-top: 0.6rem;
          font-size: 0.9375rem;
          line-height: 1.65;
          color: var(--text-dim);
          text-wrap: pretty;
        }

        .rec__certs {
          padding-top: 1.75rem;
          border-top: 1px solid var(--line);
        }
        .rec__certs .t-label + .rec__cert {
          margin-top: 1.75rem;
        }

        .rec__cert {
          margin-top: 0.9rem;
          font-size: 0.9375rem;
        }
        .rec__cert span {
          font-family: var(--mono);
          font-size: 0.75rem;
          color: var(--text-faint);
          margin-left: 0.5rem;
        }
      `}</style>
    </section>
  );
}

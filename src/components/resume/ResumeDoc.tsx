"use client";

import Link from "next/link";
import ResumeFrame from "@/components/resume/ResumeFrame";
import { RESUME, type ResumeEntry } from "@/data/resume";

/** Turns a contact item from the resume header into a link where it can be one. */
function contactHref(item: string): string | null {
  if (item.includes("@")) return `mailto:${item}`;
  if (/^[\d\s().+-]{7,}$/.test(item)) return `tel:${item.replace(/[^\d+]/g, "")}`;
  if (/^(linkedin|github)\.com/.test(item) || item.includes(".com")) return `https://${item}`;
  return null;
}

function Entry({ e }: { e: ResumeEntry }) {
  return (
    <div className="doc__entry">
      <div className="doc__row">
        <h4>
          {e.title}
          {e.role && <span className="doc__role"> | {e.role}</span>}
        </h4>
        <span>{e.dates}</span>
      </div>
      <ul className="doc__bullets">
        {e.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </div>
  );
}

/** The resume, as a page, with the downloads at the top. */
export default function ResumeDoc() {
  return (
    <ResumeFrame>
      <div className="shell rd">
        <Link className="rd__back" href="/">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M13 8H3M7 3L2 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to the site
        </Link>

        <header className="rd__head">
          <div className="rd__headText">
            <p className="t-label">Resume · updated {RESUME.updated}</p>
            <h1 className="t-display rd__title">My resume.</h1>
            <p className="rd__sub">
              One page. It&rsquo;s the same thing as the PDF, so you can read it here or download it. Every project and
              job on it has a longer write-up somewhere on this site.
            </p>
          </div>

          <div className="rd__tools">
            <div className="rd__downloads">
              <a className="btn btn--primary" href={RESUME.pdf} download>
                <span>Download PDF</span>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2v9m0 0L4.5 7.5M8 11l3.5-3.5M2.5 13.5h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a className="btn" href={RESUME.docx} download>
                Word
              </a>
              <a className="btn" href={RESUME.pdf} target="_blank" rel="noreferrer">
                Open PDF
              </a>
            </div>
          </div>
        </header>

        <article className="doc" aria-label="Resume">
          <header className="doc__head">
            <h2>{RESUME.header.name}</h2>
            <ul className="doc__contact">
              {RESUME.header.contact.map((c) => {
                const href = contactHref(c);
                return (
                  <li key={c}>
                    {href ? (
                      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                        {c}
                      </a>
                    ) : (
                      c
                    )}
                  </li>
                );
              })}
            </ul>
          </header>

          <section>
            <h3>Education</h3>
            {RESUME.education.map((e) => (
              <div className="doc__entry" key={e.school}>
                <div className="doc__row">
                  <h4>{e.school}</h4>
                  <span>{e.dates}</span>
                </div>
                <p className="doc__sub">
                  {e.degree}
                  {e.detail && <> | {e.detail}</>}
                </p>
              </div>
            ))}
            <p className="doc__course">
              <b>Relevant coursework:</b> {RESUME.coursework.join(", ")}
            </p>
          </section>

          <section>
            <h3>Technical skills</h3>
            <dl className="doc__skills">
              {RESUME.skills.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.items}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h3>Professional experience</h3>
            {RESUME.experience.map((e) => (
              <Entry key={`${e.title}-${e.dates}`} e={e} />
            ))}
          </section>

          <section>
            <h3>Selected projects</h3>
            {RESUME.projects.map((e) => (
              <Entry key={`${e.title}-${e.dates}`} e={e} />
            ))}
          </section>

          <section>
            <h3>Honors and awards</h3>
            {RESUME.honors.map((h) => (
              <p className="doc__honor" key={h.lead}>
                <b>{h.lead}:</b> {h.text}
              </p>
            ))}
          </section>
        </article>
      </div>

      <style jsx>{`
        .rd :global(a.rd__back) {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-family: var(--mono);
          font-size: 0.75rem;
          color: var(--text-faint);
          transition: color 0.3s var(--ease);
        }
        .rd :global(a.rd__back):hover {
          color: rgb(var(--cyan));
        }

        .rd__head {
          margin-top: 3rem;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 2rem;
        }
        .rd__headText {
          max-width: 40rem;
        }
        .rd__title {
          margin-top: 1.1rem;
          font-size: clamp(2.25rem, 6vw, 4.25rem);
        }
        .rd__sub {
          margin-top: 1.25rem;
          font-size: 1.0625rem;
          line-height: 1.6;
          color: var(--text-dim);
          max-width: 44ch;
          text-wrap: pretty;
        }

        .rd__tools {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1.1rem;
        }

        .rd__downloads {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
        }

        /* --- the document ------------------------------------------------ */

        .doc {
          margin-top: clamp(2.5rem, 6vh, 4rem);
          max-width: 52rem;
          padding: clamp(1.5rem, 4vw, 3rem);
          border: 1px solid var(--line);
          border-radius: 1.25rem;
          background: rgb(255 255 255 / 0.018);
        }

        .doc__head {
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--line);
        }
        .doc__head h2 {
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(1.75rem, 4vw, 2.5rem);
          letter-spacing: -0.021em;
        }
        .doc__head p {
          margin-top: 0.4rem;
          color: var(--text-dim);
        }
        .doc__contact {
          list-style: none;
          margin: 0.9rem 0 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.3rem 1.25rem;
          font-family: var(--mono);
          font-size: 0.75rem;
          color: var(--text-dim);
        }
        .doc__contact a {
          border-bottom: 1px solid rgb(255 255 255 / 0.18);
          transition: color 0.3s var(--ease);
        }
        .doc__contact a:hover {
          color: rgb(var(--cyan));
        }

        .doc section {
          padding-top: 2rem;
        }
        .doc h3 {
          font-family: var(--mono);
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgb(var(--cyan) / 0.9);
          padding-bottom: 0.6rem;
          border-bottom: 1px solid var(--line);
        }

        .doc__entry {
          margin-top: 1.25rem;
        }
        .doc__row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.2rem 1rem;
        }
        .doc__row h4 {
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.0625rem;
          letter-spacing: -0.012em;
        }
        .doc__row h4 .doc__role {
          font-family: var(--ui);
          font-weight: 400;
          font-size: 0.9375rem;
          letter-spacing: 0;
          color: var(--text-dim);
          white-space: normal;
        }
        .doc__row > span {
          font-family: var(--mono);
          font-size: 0.75rem;
          color: var(--text-faint);
          white-space: nowrap;
        }
        .doc__course {
          margin-top: 1.1rem;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: var(--text-dim);
        }
        .doc__course b {
          font-weight: 500;
          color: var(--text);
        }
        .doc__sub {
          margin-top: 0.25rem;
          font-size: 0.9rem;
          color: var(--text-dim);
        }

        .doc__bullets {
          list-style: none;
          margin: 0.7rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }
        .doc__bullets li {
          position: relative;
          padding-left: 1.1rem;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: var(--text-dim);
          text-wrap: pretty;
        }
        .doc__bullets li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.62em;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgb(var(--cyan));
        }

        .doc__chips {
          list-style: none;
          margin: 1rem 0 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .doc__chips li {
          font-size: 0.8125rem;
          padding: 0.3rem 0.7rem;
          border-radius: 99px;
          border: 1px solid var(--line-strong);
          color: var(--text-dim);
        }

        .doc__skills {
          margin: 1rem 0 0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .doc__skills dt {
          font-family: var(--mono);
          font-size: 0.6875rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-faint);
        }
        .doc__skills dd {
          margin: 0.2rem 0 0;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: var(--text-dim);
        }

        .doc__honor {
          margin-top: 0.9rem;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: var(--text-dim);
          text-wrap: pretty;
        }
        .doc__honor b {
          font-weight: 500;
          color: var(--text);
        }
      `}</style>
    </ResumeFrame>
  );
}

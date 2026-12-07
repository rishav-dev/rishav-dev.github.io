"use client";

import { chipLink } from "@/data/links";
import { STACK } from "@/data/profile";
import { rolesFor } from "@/data/roles";

/**
 * Skills, grouped the way a recruiter searches: the analytics methods first,
 * then the languages and tools they run on. Every chip opens the project, job
 * or course where I used it.
 */
export default function Skills() {
  return (
    <section className="skills" id="skills">
      <div className="shell">
        <header className="skills__head" data-reveal>
          <p className="t-label">Skills</p>
          <h2 className="t-section">What I work with.</h2>
          <p className="t-body skills__intro">Click any skill to see where I used it.</p>
        </header>

        <div className="skills__grid">
          {STACK.map((g, i) => (
            <div
              className="skills__group"
              key={g.label}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
            >
              <h3>{g.label}</h3>
              <ul>
                {g.items.map((item) => {
                  const l = chipLink(item, "/");
                  return (
                    <li key={item} data-roles={rolesFor(item) || undefined}>
                      {l ? (
                        <a
                          href={l.href}
                          target={l.external ? "_blank" : undefined}
                          rel={l.external ? "noreferrer" : undefined}
                        >
                          {item}
                        </a>
                      ) : (
                        <span>{item}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .skills {
          padding-block: clamp(5rem, 12vh, 9rem) clamp(2rem, 5vh, 4rem);
        }

        .skills__head .t-section {
          margin-top: 1.25rem;
        }
        .skills__intro {
          margin-top: 1rem;
        }

        /* Flex instead of grid so a short last row stretches to fill the
           width rather than leaving one card alone with empty space beside
           it: five across on wide screens, three and two below that. */
        .skills__grid {
          margin-top: clamp(2.5rem, 6vh, 4rem);
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .skills__group {
          flex: 1 1 100%;
          min-width: 0;
          padding: 1.5rem 1.5rem 1.6rem;
          border: 1px solid var(--line);
          border-radius: 1rem;
          background: rgb(255 255 255 / 0.018);
        }

        .skills__group h3 {
          font-family: var(--mono);
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--text-faint);
        }

        .skills__group ul {
          list-style: none;
          margin: 1.1rem 0 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        /* With a role picked in Start here, its skills light up and the
           rest step back. */
        :global(:root[data-role="analyst"]) .skills__group li[data-roles~="analyst"] > *,
        :global(:root[data-role="product"]) .skills__group li[data-roles~="product"] > *,
        :global(:root[data-role="science"]) .skills__group li[data-roles~="science"] > * {
          color: #050509;
          background: rgb(var(--cyan));
          border-color: transparent;
        }
        :global(:root[data-role="analyst"]) .skills__group li:not([data-roles~="analyst"]),
        :global(:root[data-role="product"]) .skills__group li:not([data-roles~="product"]),
        :global(:root[data-role="science"]) .skills__group li:not([data-roles~="science"]) {
          opacity: 0.4;
        }
        .skills__group li > * {
          display: inline-block;
          transition:
            color 0.3s var(--ease),
            background-color 0.3s var(--ease),
            border-color 0.3s var(--ease),
            opacity 0.3s var(--ease);
          font-size: 0.875rem;
          padding: 0.35rem 0.75rem;
          border-radius: 99px;
          border: 1px solid var(--line-strong);
          color: var(--text-dim);
        }
        .skills__group li a:hover,
        .skills__group li a:focus-visible {
          color: var(--text);
          border-color: rgb(var(--cyan) / 0.6);
          background: rgb(var(--cyan) / 0.08);
        }
        .skills__group li {
          transition: opacity 0.3s var(--ease);
        }

        @media (min-width: 640px) {
          .skills__group {
            flex-basis: calc(50% - 0.5rem);
          }
        }
        @media (min-width: 960px) {
          .skills__group {
            flex-basis: calc(33.333% - 0.667rem);
          }
        }
        @media (min-width: 1360px) {
          .skills__group {
            flex-basis: 0;
          }
        }
      `}</style>
    </section>
  );
}
